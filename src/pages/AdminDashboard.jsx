import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { LayoutDashboard, Calendar, Users, Utensils, Power, Gamepad2, Ticket, Package, X, RefreshCw, Download, Trash2, User, LogOut, Search, Menu, Home } from 'lucide-react';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { formatTime12h } from '../utils/timeUtils';
import autoTable from 'jspdf-autotable';
import { API_URL } from '../config/api';
import { fetchWithAuth as fetch } from '../utils/apiFetch';
import { compressImage } from '../utils/imageUtils';

const AnimatedNumber = ({ value }) => {
    const springValue = useSpring(0, { stiffness: 100, damping: 30 });
    const displayValue = useTransform(springValue, (current) => Math.round(current).toLocaleString('en-IN'));

    useEffect(() => {
        springValue.set(value);
    }, [value, springValue]);

    return <motion.span>{displayValue}</motion.span>;
};

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('analytics');
    const [searchTerm, setSearchTerm] = useState('');
    const [bookings, setBookings] = useState([]);

    // Access global store
    const { setUser, user, dineItems, rideItems, setDineItems, setRideItems, isDomeBookingEnabled, setDomeBookingEnabled, domeCapacity, setDomeCapacity } = useStore();

    // Derived products from global store - single source of truth
    const products = useMemo(() => {
        const rides = (rideItems || []).map(r => ({ ...r, category: 'play' }));
        const dine = (dineItems || []).map(d => ({ ...d, category: 'dine' }));
        const combined = [...rides, ...dine];

        // Deduplicate using composite key to avoid ID collisions between categories
        const unique = new Map();
        combined.forEach(p => {
            const id = p._id || p.id;
            if (id) {
                const compositeKey = `${p.category}-${id}`;
                unique.set(compositeKey, p);
            }
        });
        return Array.from(unique.values());
    }, [rideItems, dineItems]);

    // E4 state


    const [sponsors, setSponsors] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({ name: '', category: 'dine', price: '', description: '', image: '', menuImages: [], status: 'open' });
    const [transactions, setTransactions] = useState([]);
    const [platformStats, setPlatformStats] = useState({ web: 0, mobile: 0 });
    const [dashboardStats, setDashboardStats] = useState(null);
    const [dailySales, setDailySales] = useState({ today: { total: 0, count: 0, allOrdersCount: 0, orders: [] }, history: [] });
    const [visibleCount, setVisibleCount] = useState(7);
    const [todayVisibleCount, setTodayVisibleCount] = useState(7);
    const [bookingsVisibleCount, setBookingsVisibleCount] = useState(7);
    // const [filterType, setFilterType] = useState('all'); // 'all', 'rides', 'events', 'other'
    const [filterType, setFilterType] = useState('all'); // 'all', 'rides', 'events'
    const [isLoadingDaily, setIsLoadingDaily] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);

    // Auto-close sidebar on window resize if needed
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 1024) setIsSidebarOpen(true);
            else setIsSidebarOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Add cuisine to initial state if editing doesn't provide it
    const defaultForm = { name: '', category: 'dine', price: '', description: '', image: '', images: [], menuImages: [], status: 'open', cuisine: '', ageGroup: 'Adults', stall: '', isCombo: false, rideCount: '', contactNumber: '' };
    const navigate = useNavigate();

    // Protection: Redirect if user is not an admin
    useEffect(() => {
        if (user && user.role !== 'admin') {
            navigate(user.role === 'employee' ? '/scanner' : '/');
        } else if (!user) {
            // Wait a tiny bit for session restoration if necessary, but usually Zustand handles it
            const localUser = localStorage.getItem('user');
            if (!localUser) {
                navigate('/login');
            }
        }
    }, [user, navigate]);

    // Clear search on tab change
    useEffect(() => {
        setSearchTerm('');
    }, [activeTab]);


    const fetchData = async () => {
        setIsLoading(true);
        setFetchError(null);
        const token = localStorage.getItem('token');
        const headers = { 'x-auth-token': token };

        try {
            console.log("Fetching admin data...");

            // 1. Fetch Products
            try {
                const [e3RidesRes, e3DineRes] = await Promise.all([
                    fetch(`${API_URL}/e3/rides?all=true`),
                    fetch(`${API_URL}/e3/dine?all=true`)
                ]);

                if (e3RidesRes.ok) {
                    const data = await e3RidesRes.json();
                    const rides = (Array.isArray(data) ? data : (data.rides || data.data || [])).map(r => ({ ...r, category: 'play' }));
                    setRideItems(rides);
                }

                if (e3DineRes.ok) {
                    const data = await e3DineRes.json();
                    const dine = (Array.isArray(data) ? data : (data.dine || data.data || [])).map(d => ({ ...d, category: 'dine' }));
                    setDineItems(dine);
                }
            } catch (err) { console.error("Products fetch error:", err); }

            // 2. Bookings
            try {
                const bookingsRes = await fetch(`${API_URL}/bookings`, { headers });
                if (bookingsRes.ok) setBookings(await bookingsRes.json());
            } catch (err) { console.error("Bookings fetch error:", err); }

            // 3. Transactions
            try {
                const transactionsRes = await fetch(`${API_URL}/orders/all`, { headers });
                if (transactionsRes.ok) setTransactions(await transactionsRes.json());
            } catch (err) { console.error("Transactions fetch error:", err); }

            // 4. Daily Sales
            try {
                setIsLoadingDaily(true);
                const dailyRes = await fetch(`${API_URL}/orders/daily`, { headers });
                if (dailyRes.ok) setDailySales(await dailyRes.json());
            } catch (err) { console.error("Daily Sales fetch error:", err); } finally { setIsLoadingDaily(false); }

            // 5. Sponsors
            try {
                const sponsorsRes = await fetch(`${API_URL}/sponsors`);
                if (sponsorsRes.ok) setSponsors(await sponsorsRes.json());
            } catch (err) { console.error("Sponsors fetch error:", err); }

            // 6. Employees (with fallback)
            try {
                const employeesRes = await fetch(`${API_URL}/employees/e3`, { headers });
                if (employeesRes.ok) {
                    const data = await employeesRes.json();
                    setEmployees(Array.isArray(data) ? data : (data.employees || data.data || []));
                } else {
                    const fallbackRes = await fetch(`${API_URL}/employees/E3`, { headers });
                    if (fallbackRes.ok) {
                        const data = await fallbackRes.json();
                        setEmployees(Array.isArray(data) ? data : (data.employees || data.data || []));
                    }
                }
            } catch (err) { console.error("Employees fetch error:", err); }

            // 7. Analytics
            try {
                const statsRes = await fetch(`${API_URL}/analytics/e3/stats`, { headers });
                if (statsRes.ok) setPlatformStats(await statsRes.json());
            } catch (err) { console.error("Stats fetch error:", err); }

            // 8. Dashboard
            try {
                const dashRes = await fetch(`${API_URL}/analytics/e3/dashboard`, { headers });
                if (dashRes.ok) setDashboardStats(await dashRes.json());
            } catch (err) { console.error("Dashboard Stats error:", err); }

            // 9. Analytics Trends (New)
            try {
                const trendsRes = await fetch(`${API_URL}/analytics/trends`, { headers });
                if (trendsRes.ok) {
                    const trendsData = await trendsRes.json();
                    
                    // Map API response to frontend expectations
                    // API: { label, date, revenue, orders } 
                    // Frontend: { date (YYYY-MM-DD), total, count }
                    const mappedTrends = (trendsData || []).map(item => ({
                        date: item.date ? item.date.split('T')[0] : '', // Extract YYYY-MM-DD
                        total: Number(item.revenue) || 0,
                        count: Number(item.orders) || 0,
                        label: item.label
                    }));

                    setDailySales(prev => ({ ...prev, history: mappedTrends }));
                }
            } catch (err) { console.error("Trends fetch error:", err); }

        } catch (globalErr) {
            console.error("Global Fetch Error:", globalErr);
            setFetchError("Failed to sync some dashboard data.");
        } finally {
            setIsLoading(false);
        }
    };

    // Re-fetch on tab change for high-importance sections
    useEffect(() => {
        if (activeTab === 'employees' || activeTab === 'bookings' || activeTab === 'dome') {
            fetchData();
        }
    }, [activeTab]);

    // ── Analytics & PDF Logic (Moved to top-level to avoid hook violations) ──
    const { filteredTransactions, totalAmount, platformWebPct, platformMobilePct } = useMemo(() => {
        const filtered = transactions.filter(tx => {
            const status = (tx.status || '').toLowerCase();
            const paymentStatus = (tx.paymentStatus || '').toLowerCase();
            const isPaid = paymentStatus === 'paid' || paymentStatus === 'success' || paymentStatus === 'completed' || status === 'confirmed' || status === 'success' || status === 'completed';

            if (!isPaid) return false;
            if (filterType === 'all') return true;

            const hasEvent = tx.items && tx.items.some(i => {
                const n = (i.name || '').toLowerCase();
                return i.stall === 'Events' || i.stall === 'EventSpace' || i.stall === 'PartySpace' || i.stall === 'Zone' || (i.id && i.id.toString().startsWith('event-')) || (i.id && i.id.toString().startsWith('pz-')) || (i.id && i.id.toString().startsWith('booking-')) || n.includes('booking') || n.includes('celebration') || n.includes('event');
            });
            const hasRide = tx.items && tx.items.some(i => (i.type === 'ride' || (i.id && i.id.toString().startsWith('ride-')) || (i.id && i.id.toString().startsWith('play-'))));

            if (filterType === 'events') return hasEvent;
            if (filterType === 'rides') return hasRide && !hasEvent;
            return true;
        }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        const total = filtered.reduce((acc, tx) => acc + (Number(tx.totalAmount) || Number(tx.amount) || 0), 0);

        const totalU = platformStats.total || (platformStats.web + platformStats.mobile) || 1;
        const webPct = Math.round(((platformStats.web || 0) / totalU) * 100) || 0;
        const mobilePct = Math.round(((platformStats.mobile || 0) / totalU) * 100) || 0;

        return {
            filteredTransactions: filtered,
            totalAmount: total,
            platformWebPct: webPct,
            platformMobilePct: mobilePct
        };
    }, [transactions, filterType, platformStats]);

    const domeTransactions = useMemo(() => {
        const list = [];
        transactions.forEach(tx => {
            const status = (tx.status || '').toLowerCase();
            const paymentStatus = (tx.paymentStatus || '').toLowerCase();
            const isPaid = paymentStatus === 'paid' || paymentStatus === 'success' || paymentStatus === 'completed' || status === 'confirmed' || status === 'success' || status === 'completed';

            if (isPaid && tx.items) {
                const domeItems = tx.items.filter(i => i.stall === 'Dome' || i.name === 'Glass Dome' || i?.details?.category === 'Dining Dome');
                domeItems.forEach(item => {
                    // Try to find a matching booking in the 'bookings' state for more detailed info (like mobile)
                    const matchingBooking = bookings.find(b => {
                        const txId = (tx._id || '').toString();
                        const bId = (b.id || '').toString();
                        const bBookingId = (b.bookingId || '').toString();

                        return bId === txId ||
                            bBookingId === txId ||
                            (bBookingId && txId && (bBookingId.includes(txId) || txId.includes(bBookingId))) ||
                            (b.name?.toLowerCase() === (tx.customer?.name || tx.customerName || tx.user?.name || '').toLowerCase() &&
                                b.date === (item.details?.date || tx.createdAt));
                    });

                    list.push({
                        id: tx._id + '-' + (item._id || Math.random().toString()),
                        bookingId: tx._id,
                        name: item.details?.guestName || matchingBooking?.name || tx.customer?.name || tx.customerName || tx.user?.name || tx.userName || 'Customer',
                        mobile: tx.phone || matchingBooking?.mobile || tx.customer?.mobile || tx.customerPhone || tx.customerMobile || tx.userMobile || tx.user?.mobile || tx.mobile || 'N/A',
                        email: tx.customer?.email || matchingBooking?.email || tx.user?.email || '',
                        date: item.details?.date || matchingBooking?.date || tx.createdAt,
                        time: item.details?.time || matchingBooking?.time || new Date(tx.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
                        guests: item.details?.guests || 1,
                        domes: item.details?.domes || 1,
                        duration: item.details?.duration || '1 Hour',
                        price: tx.totalAmount || tx.amount || item.price || 0,
                        facility: item.details?.category || item.name || 'Glass Dome',
                        quantity: item.quantity || 1
                    });
                });
            }
        });
        return list.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions, bookings]);

    const exportToExcel = () => {
        try {
            // 1. Prepare Transactions Data
            const transactionData = filteredTransactions.map(tx => ({
                'Order ID': `#${tx._id.slice(-6).toUpperCase()}`,
                'Date': new Date(tx.createdAt).toLocaleDateString(),
                'Time': new Date(tx.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
                'Items': tx.items ? tx.items.map(i => `${i.quantity}x ${i.name}`).join(', ') : 'N/A',
                'Amount (Rs.)': tx.totalAmount || tx.amount || 0,
                'Status': 'Confirmed'
            }));

            // 2. Prepare Daily Summary Data
            const grouped = filteredTransactions.reduce((groups, tx) => {
                const date = new Date(tx.createdAt).toLocaleDateString();
                if (!groups[date]) groups[date] = { 'Date': date, 'Total Revenue (Rs.)': 0, 'Orders Count': 0 };
                groups[date]['Total Revenue (Rs.)'] += (tx.totalAmount || tx.amount || 0);
                groups[date]['Orders Count'] += 1;
                return groups;
            }, {});
            const summaryData = Object.values(grouped);

            // 3. Create Workbook and Sheets
            const wb = XLSX.utils.book_new();

            const wsTransactions = XLSX.utils.json_to_sheet(transactionData);
            XLSX.utils.book_append_sheet(wb, wsTransactions, 'Transactions');

            const wsSummary = XLSX.utils.json_to_sheet(summaryData);
            XLSX.utils.book_append_sheet(wb, wsSummary, 'Daily Summary');

            // 4. Grand Total Sheet
            const wsTotal = XLSX.utils.json_to_sheet([{ 'Grand Total Revenue (Rs.)': totalAmount }]);
            XLSX.utils.book_append_sheet(wb, wsTotal, 'Grand Total');

            // 5. Save File
            XLSX.writeFile(wb, `ethree_transaction_report_${new Date().toISOString().split('T')[0]}.xlsx`);
        } catch (err) {
            console.error("Excel Export Error:", err);
            alert("Failed to export data to Excel.");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleEditEmployee = (emp) => {
        setEditingItem(emp);
        setFormData({
            name: emp.name,
            contactNumber: emp.mobile || emp.mobilenumber || emp.number || emp.phoneNumber || emp.phone || emp.contact || emp.contactNumber || emp.mobileNumber || emp.mobile_number || emp.user?.mobile || emp.user?.phone || '',
            category: 'employee'
        });
        setShowModal(true);
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        const defaultCategory = activeTab === 'rides' ? 'play' : 'dine';

        // If editing a combo and it has "All", default to "Adult" display
        let initialAgeGroup = item?.ageGroup || 'Adults';
        if (item?.isCombo && (initialAgeGroup.toLowerCase() === 'all')) {
            initialAgeGroup = 'Adults';
        }

        setFormData(item ? {
            menuImages: [],
            status: 'open',
            cuisine: item.cuisine || '',
            stall: item.stall || '',
            isCombo: item.isCombo || false,
            rideCount: item.rideCount || '',
            images: item.images || [],
            contactNumber: item.contactNumber || '',
            ...item,
            ageGroup: initialAgeGroup // Ensure it overrides
        } : { ...defaultForm, category: defaultCategory });
        setShowModal(true);
    };

    const handleDeleteItem = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        const token = localStorage.getItem('token');

        // Find the item to determine its category
        const item = products.find(p => (p._id || p.id) === id);
        if (!item) {
            alert('Item not found');
            return;
        }

        // Determine the correct endpoint based on category
        let endpoint = '';
        if (item.category === 'play') {
            endpoint = `/e3/rides/${id}`;
        } else if (item.category === 'dine') {
            endpoint = `/e3/dine/${id}`;
        } else {
            alert('Unknown item category');
            return;
        }

        try {
            console.log('Token used for delete:', token);
            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });

            if (res.ok) {
                if (item.category === 'play') {
                    setRideItems(rideItems.filter(p => (p._id || p.id) !== id));
                } else {
                    setDineItems(dineItems.filter(p => (p._id || p.id) !== id));
                }
                alert('Item deleted successfully');
            } else {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to delete item');
            }
        } catch (err) {
            console.error('Delete error:', err);
            alert(`Error deleting item: ${err.message}`);
        }
    };

    const handleToggleRideStatus = async (ride) => {
        const token = localStorage.getItem('token');
        const newStatus = (ride.status === 'closed' || ride.status === 'off') ? 'on' : 'off';
        const rideId = ride._id || ride.id;

        try {
            const res = await fetch(`${API_URL}/e3/rides/${rideId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({
                    ...ride,
                    status: newStatus
                })
            });

            if (res.ok) {
                // Instead of trusting PUT response, re-fetch all data to prevent replication
                await fetchData();
            } else {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to update status');
            }
        } catch (err) {
            console.error('Toggle E3 ride status error:', err);
            alert(`Error updating ride status: ${err.message}`);
        }
    };

    const handleToggleE4RideStatus = async (ride) => {
        const token = localStorage.getItem('token');
        const newStatus = (ride.status === 'closed' || ride.status === 'off') ? 'on' : 'off';
        const rideId = ride._id || ride.id;

        try {
            const res = await fetch(`${API_URL}/e3/rides/${rideId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({
                    ...ride,
                    status: newStatus
                })
            });

            if (res.ok) {
                // Instead of trusting PUT response, re-fetch all data to prevent replication
                await fetchData();
            } else {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to update status');
            }
        } catch (err) {
            console.error('Toggle E4 ride status error:', err);
            alert(`Error updating E4 ride status: ${err.message}`);
        }
    };

    const handleDownloadReceipt = (booking) => {
        const doc = new jsPDF();

        // Company Header
        doc.setFontSize(22);
        doc.setTextColor(255, 107, 107); // Sunset Orange
        doc.text('Ethree Food Court', 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text('123 Adventure Lane, Fun City, India', 105, 26, { align: 'center' });
        doc.text('ceo@ethree.in | +91 70369 23456', 105, 31, { align: 'center' });

        doc.setLineWidth(0.5);
        doc.line(20, 35, 190, 35);

        // Receipt Title
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.text(`${booking.facility?.toLowerCase().includes('dome') ? 'Dome Booking' : 'Event'} Receipt`, 105, 45, { align: 'center' });

        // Customer Details
        doc.setFontSize(12);
        doc.text('Customer Details:', 20, 60);
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(`Name: ${booking.name || 'Valued Customer'}`, 25, 68);
        doc.text(`Email: ${booking.email || 'N/A'}`, 25, 74);
        doc.text(`Mobile: ${booking.mobile || 'N/A'}`, 25, 80);

        // Booking Details
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.text('Booking Information:', 110, 60);
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(`Event: ${booking.facility}`, 115, 68);
        doc.text(`Booking ID: #${(booking.bookingId || '').slice(-6).toUpperCase()}`, 115, 74);
        doc.text(`Date: ${new Date(booking.date).toLocaleDateString()}`, 115, 80);

        // Time (already formatted string usually, but format if needed)
        // If booking.time is "start - end" string, use it directly.
        // Or re-format if backend sends raw times? Backend sends formatted string "h:mm A - h:mm A".
        // But AdminDashboard displays formatTime12h(booking.time).
        // If booking.time is ALREADY formatted "2:30 PM - 3:30 PM", then formatTime12h() returns it AS IS.
        // So safe to assume booking.time is display ready or needs simple formatting check.
        // Time (already formatted string)
        const timeStr = formatTime12h(booking.time);
        doc.text(`Time Slot: ${timeStr}`, 115, 86);

        // Table Header
        doc.setFillColor(240, 240, 240);
        doc.rect(20, 95, 170, 10, 'F');
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.font = 'helvetica';
        doc.setFont(undefined, 'bold');
        doc.text('Description', 25, 101);
        doc.text('Guests', 130, 101);
        doc.text('Price', 160, 101);

        // Table Content
        doc.setFont(undefined, 'normal');
        doc.text(`${booking.facility}`, 25, 112);
        doc.text(`${booking.quantity || 1}`, 130, 112);
        doc.text(`Rs. ${booking.price}`, 160, 112);

        // Total
        doc.line(20, 120, 190, 120);
        doc.setFont(undefined, 'bold');
        doc.text('Total Amount:', 130, 128);
        doc.text(`Rs. ${booking.price}`, 160, 128);

        // Footer
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text('Thank you for choosing Ethree Food Court!', 105, 145, { align: 'center' });
        doc.text('Please present this receipt at the venue entry.', 105, 150, { align: 'center' });

        doc.save(`Receipt_${(booking.facility || 'Event').replace(/\s+/g, '_')}_${(booking.bookingId || 'ID').slice(-4)}.pdf`);
    };

    const handleSaveItem = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        // Determine endpoint based on category
        let endpoint = '';
        if (formData.category === 'play') endpoint = '/e3/rides';
        else if (formData.category === 'dine') endpoint = '/e3/dine';
        else endpoint = '/e3/rides'; // Default fallback, though should be strict

        const url = editingItem
            ? `${API_URL}${endpoint}/${editingItem._id || editingItem.id}` // Note: Backend update routes might not exist yet, but assuming standard REST
            : `${API_URL}${endpoint}`;

        // Backend currently only has POST for Create. PUT/Update might be missing or different.
        // For now, let's focus on CREATE which is what the user asked for.

        const method = editingItem ? 'PUT' : 'POST';

        // Transform payload to match Schema
        const payload = {
            name: formData.name,
            price: Number(formData.price),
            image: formData.image,
        };

        if (formData.category === 'play') {
            payload.category = 'play';
            payload.status = formData.status === 'open' ? 'on' : 'off';
            payload.desc = formData.description;
            // Map "Ride Category" to 'type'
            payload.type = formData.stall || 'Ride';
            payload.ageGroup = formData.ageGroup || 'All';
            if (formData.isCombo) {
                payload.isCombo = true;
                payload.rideCount = Number(formData.rideCount);
                payload.type = 'Combo'; // Force type for combos
                payload.images = formData.images || []; // Send multiple images
            }
        } else {
            payload.category = 'dine';
            payload.cuisine = formData.cuisine || 'General';
            // Treat the Name input as the Stall Name for Dine items
            payload.stall = formData.name;
            payload.menuImages = formData.menuImages || [];
            payload.contactNumber = formData.contactNumber || '';
        }

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to save');
            }

            // Re-fetch all data to ensure store is completely clean and in sync
            await fetchData();

            setShowModal(false);
            setEditingItem(null);
            setFormData(defaultForm);
        } catch (err) {
            console.error(err);
            alert(`Error saving item: ${err.message}`);
        }
    };

    // Sponsor Handlers
    const handleDeleteSponsor = async (id) => {
        if (!window.confirm('Are you sure you want to delete this sponsor?')) return;
        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_URL}/sponsors/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });
            setSponsors(sponsors.filter(s => s._id !== id));
        } catch (err) {
            alert('Error deleting sponsor');
        }
    };

    const handleSaveSponsor = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}/sponsors`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({
                    name: formData.name,
                    image: formData.image,
                    website: formData.description, // Mapping description to website
                    tier: formData.category // Mapping category to tier
                })
            });

            if (res.ok) {
                const newSponsor = await res.json();
                setSponsors([...sponsors, newSponsor]);
                setShowModal(false);
            } else {
                alert('Failed to save sponsor');
            }
        } catch (err) {
            console.error(err);
            alert('Error saving sponsor');
        }
    };

    const handleSaveEmployee = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const isEditing = !!editingItem;
        const endpoint = isEditing
            ? `${API_URL}/employees/e3/${editingItem._id || editingItem.id}`
            : `${API_URL}/employees/e3`;

        try {
            const res = await fetch(endpoint, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({
                    name: formData.name,
                    mobile: formData.contactNumber,
                    role: 'employee'
                })
            });

            if (res.ok) {
                const savedEmp = await res.json();
                if (isEditing) {
                    setEmployees(employees.map(e => {
                        if ((e._id || e.id) === (savedEmp._id || savedEmp.id)) {
                            // Merge saved data with existing to avoid losing fields if server returns partial object
                            return { ...e, ...savedEmp };
                        }
                        return e;
                    }));
                } else {
                    setEmployees([...employees, savedEmp]);
                }
                setShowModal(false);
            } else {
                const errData = await res.json();
                alert(errData.message || `Failed to ${isEditing ? 'update' : 'add'} employee`);
            }
        } catch (err) {
            console.error(err);
            alert(`Error ${isEditing ? 'updating' : 'adding'} employee. Please try again.`);
        }
    };

    const handleDeleteEmployee = async (id) => {
        if (!window.confirm('Are you sure you want to remove this employee?')) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}/employees/e3/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });
            if (res.ok) {
                setEmployees(employees.filter(e => (e._id || e.id) !== id));
            } else {
                const errData = await res.json();
                alert(errData.message || 'Failed to delete employee');
            }
        } catch (err) {
            alert('Error deleting employee');
        }
    };

    const handleDeleteBooking = async (id) => {
        if (!window.confirm('Are you sure you want to delete this booking? This action cannot be undone.')) return;

        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}/bookings/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });

            if (res.ok) {
                // Remove from state
                setBookings(bookings.filter(b => b.id !== id));
            } else {
                const data = await res.json();
                alert(data.message || 'Failed to delete booking');
            }
        } catch (err) {
            console.error('Error deleting booking:', err);
            alert('Error deleting booking');
        }
    };

    const tabs = [
        { id: 'analytics', label: 'Analytics', Icon: LayoutDashboard },
        { id: 'rides', label: 'E3 Rides', Icon: Gamepad2 },
        { id: 'dine', label: 'Dine', Icon: Utensils },
        { id: 'bookings', label: 'Event Bookings', Icon: Calendar },
        { id: 'dome', label: 'Dome Booking', Icon: Ticket },
        { id: 'employees', label: 'Employees', Icon: Users },
    ];

    const getVisibleProducts = () => {
        let filtered = products;

        if (searchTerm) {
            filtered = filtered.filter(p =>
                (p.name || p.title || p.stall || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (activeTab === 'rides') {
            return filtered
                .filter(p => p.category === 'play')
                .sort((a, b) => (b.isCombo ? 1 : 0) - (a.isCombo ? 1 : 0));
        }
        if (activeTab === 'dine') return filtered.filter(p => p.category === 'dine');
        return [];
    };

    const visibleProducts = getVisibleProducts();

    return (
        <div className="min-h-screen w-full bg-gray-50 flex items-start">
            {/* Sidebar Overlay (Mobile) */}
            <AnimatePresence>
                {isSidebarOpen && window.innerWidth <= 1024 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 bg-black/50 z-[60] lg:hidden backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.div
                initial={false}
                animate={{
                    x: isSidebarOpen ? 0 : -256,
                    width: isSidebarOpen ? 256 : 0,
                    opacity: isSidebarOpen ? 1 : 0
                }}
                className={`bg-white border-r h-full fixed top-0 left-0 z-[70] lg:fixed lg:top-0 lg:bottom-0 lg:z-40 lg:pt-[105px] lg:bg-white lg:w-64 ${!isSidebarOpen && 'lg:hidden'} flex flex-col`}
            >
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="p-6 flex items-center justify-between">
                        <h2 className="text-xl font-heading font-bold text-charcoal-grey">Admin Panel</h2>
                        <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg text-gray-500">
                            <X size={20} />
                        </button>
                    </div>
                    <nav className="mt-4">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    if (window.innerWidth <= 1024) setIsSidebarOpen(false);
                                }}
                                className={`w-full flex items-center px-6 py-4 transition-colors ${activeTab === tab.id
                                    ? 'bg-riverside-teal/10 text-riverside-teal border-r-4 border-riverside-teal'
                                    : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                <tab.Icon className="w-5 h-5 mr-3" />
                                <span className="font-medium">{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Profile + Logout — now in the flex flow at bottom */}
                <div className="border-t border-gray-100 bg-white shrink-0">
                    <div className="flex items-center gap-3 px-5 py-4">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-riverside-teal to-teal-700 flex items-center justify-center text-white font-black text-sm shrink-0">
                            {user?.name
                                ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
                                : (user?.mobile?.slice(-2) || 'A')}
                        </div>
                    </div>

                    <div className="px-3 pb-4 flex flex-col gap-1">
                        <button
                            onClick={() => navigate('/profile')}
                            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                            <User size={16} className="text-gray-400" />
                            My Profile
                        </button>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Main Content */}
            <div className={`flex-1 transition-all duration-300 p-4 lg:p-10 relative min-w-0 ${isSidebarOpen ? 'lg:ml-64' : ''}`}>
                {/* Header Toggle */}
                <div className="mb-8 flex items-center gap-4">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2.5 bg-white border border-gray-100 shadow-sm rounded-xl text-charcoal-grey hover:bg-gray-50 transition-colors"
                    >
                        {isSidebarOpen ? <X size={20} className="text-riverside-teal" /> : <Menu size={20} />}
                    </button>

                    <div className="flex-1">
                        <h1 className="text-2xl lg:text-3xl font-heading font-black text-charcoal-grey capitalize">{activeTab}</h1>
                        <p className="text-gray-400 text-xs lg:text-sm mt-0.5">Manage your Ethree Food Court operations.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        {activeTab !== 'analytics' && (
                            <button
                                onClick={fetchData}
                                disabled={isLoading}
                                className={`flex items-center gap-2 text-xs text-gray-500 hover:text-riverside-teal font-bold transition-colors bg-white px-3 py-2 rounded-lg border border-gray-100 shadow-sm ${isLoading ? 'opacity-50' : ''}`}
                            >
                                <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
                                <span className="hidden sm:inline">Refresh</span>
                            </button>
                        )}
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 text-xs text-charcoal-grey hover:text-riverside-teal font-bold transition-colors bg-white px-3 py-2.5 rounded-xl border border-gray-100 shadow-sm"
                        >
                            <Home size={18} className="text-riverside-teal" />
                            <span className="hidden sm:inline">Home Page</span>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="p-2.5 bg-red-50 text-red-500 hover:bg-red-100 transition-colors rounded-xl flex items-center gap-2 font-bold text-xs"
                            title="Logout"
                        >
                            <Power size={18} />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>

                {isLoading && (
                    <div className="absolute inset-x-0 top-0 h-1 z-50 overflow-hidden">
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: '100%' }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                            className="h-full w-full bg-riverside-teal shadow-[0_0_10px_#1a73e8]"
                        />
                    </div>
                )}

                {fetchError && (
                    <div className="mb-6 bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center justify-between text-red-600">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                                <X size={16} />
                            </div>
                            <div>
                                <p className="text-sm font-bold">Fetch Error</p>
                                <p className="text-xs opacity-80">{fetchError}</p>
                            </div>
                        </div>
                        <button
                            onClick={fetchData}
                            className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={isLoading ? "pointer-events-none opacity-60 grayscale-[0.2]" : ""}
                >
                    {activeTab === 'dome' && (
                        <div className="flex flex-col h-full">
                            <div className="flex justify-between items-center mb-6 shrink-0">
                                <div>
                                    <h2 className="text-xl font-bold text-charcoal-grey">Dome Bookings</h2>
                                    <p className="text-sm text-gray-500">Manage private immersive dome sessions and attendance.</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-6 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
                                        <div className="flex items-center gap-2 border-r border-gray-100 pr-4">
                                            <span className={`text-xs font-bold uppercase tracking-wider ${isDomeBookingEnabled ? 'text-green-500' : 'text-red-500'}`}>
                                                Booking: {isDomeBookingEnabled ? 'ON' : 'OFF'}
                                            </span>
                                            <button
                                                onClick={() => setDomeBookingEnabled(!isDomeBookingEnabled)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isDomeBookingEnabled ? 'bg-riverside-teal' : 'bg-gray-200'}`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDomeBookingEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                                                />
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Domes Capacity</span>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => setDomeCapacity(Math.max(1, (domeCapacity || 6) - 1))}
                                                    className="w-7 h-7 rounded bg-gray-50 flex items-center justify-center hover:bg-gray-100 border border-gray-100 text-gray-400 hover:text-charcoal-grey transition-colors"
                                                >
                                                    <span className="text-xl leading-none mt-[-2px]">-</span>
                                                </button>
                                                <div className="w-8 text-center">
                                                    <span className="text-sm font-black text-riverside-teal">
                                                        {domeCapacity || 6}
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => setDomeCapacity((domeCapacity || 6) + 1)}
                                                    className="w-7 h-7 rounded bg-gray-50 flex items-center justify-center hover:bg-gray-100 border border-gray-100 text-gray-400 hover:text-charcoal-grey transition-colors"
                                                >
                                                    <span className="text-xl leading-none mt-[-2px]">+</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={fetchData}
                                        className="flex items-center gap-2 text-sm text-gray-500 hover:text-riverside-teal font-bold transition-colors bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm"
                                    >
                                        <RefreshCw size={16} />
                                        Refresh Sessions
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="border-b border-gray-100 bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Session ID</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Customer</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Time</th>
                                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Guests</th>
                                                {/* <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th> */}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {domeTransactions.slice(0, bookingsVisibleCount).map((booking) => (
                                                <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 text-xs font-mono text-gray-900 font-bold">
                                                        #{(booking.bookingId || '').toString().slice(-6).toUpperCase()}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm font-bold text-charcoal-grey">{booking.name}</div>
                                                        <div className="text-[11px] text-gray-400 font-medium">
                                                            {booking.mobile && booking.mobile !== 'N/A'
                                                                ? (booking.mobile.toString().startsWith('+91') ? booking.mobile : `+91 ${booking.mobile}`)
                                                                : 'Contact N/A'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                                                        {new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                        <span className="text-gray-300 mx-2">|</span>
                                                        <span className="text-riverside-teal font-bold">{formatTime12h(booking.time)}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-3 py-1 bg-riverside-teal/5 text-riverside-teal rounded-lg font-bold text-xs border border-riverside-teal/10">
                                                            {booking.guests || booking.quantity} PERS
                                                        </span>
                                                    </td>
                                                    {/* <td className="px-6 py-4 flex items-center justify-end gap-3">
                                                        <button
                                                            onClick={() => handleDownloadReceipt(booking)}
                                                            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 text-gray-600 hover:text-riverside-teal hover:border-riverside-teal rounded-lg text-xs font-bold transition-all shadow-sm"
                                                        >
                                                            <Download size={14} />
                                                            Receipt
                                                        </button>
                                                    </td> */}
                                                </tr>
                                            ))}
                                            {domeTransactions.length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="px-6 py-12 text-center">
                                                        <div className="flex flex-col items-center gap-3 grayscale opacity-30">
                                                            <Ticket size={48} className="text-gray-400" />
                                                            <p className="text-sm font-bold text-gray-400">No Dome Sessions Found</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'bookings' && (
                        <div className="flex flex-col h-full">
                            <div className="flex justify-end mb-4 shrink-0">
                                <button
                                    onClick={fetchData}
                                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-riverside-teal font-bold transition-colors bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm"
                                >
                                    <RefreshCw size={16} />
                                    Refresh List
                                </button>
                            </div>
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="border-b border-gray-100">
                                            <tr>
                                                <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Booking ID</th>
                                                <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Customer</th>
                                                <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Facility</th>
                                                <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Guests</th>
                                                <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Time</th>
                                                {/* <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th> */}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {bookings.filter(b => !b.facility?.toLowerCase().includes('dome')).slice(0, bookingsVisibleCount).map((booking) => (
                                                <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-5 py-3 text-xs font-mono text-gray-900 font-medium">#{booking.bookingId || booking.id.split('-')[0]}</td>
                                                    <td className="px-5 py-3">
                                                        <div className="text-xs font-bold text-charcoal-grey">{booking.name}</div>
                                                        <div className="text-[10px] text-gray-400">{booking.mobile}</div>
                                                    </td>
                                                    <td className="px-5 py-3 text-xs">
                                                        <span className="px-2 py-0.5 bg-riverside-teal/10 text-riverside-teal rounded-full font-bold uppercase border border-riverside-teal/20">
                                                            {booking.facility}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3 text-xs font-bold text-riverside-teal">
                                                        {booking.guests}
                                                    </td>
                                                    <td className="px-5 py-3 text-xs text-gray-500 whitespace-nowrap">
                                                        {booking.date} <span className="text-gray-300 mx-1">•</span> {formatTime12h(booking.time)}
                                                    </td>
                                                    {/* <td className="px-5 py-3 flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleDownloadReceipt(booking)}
                                                            className="px-3 py-1.5 bg-riverside-teal/10 text-riverside-teal hover:bg-riverside-teal hover:text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-riverside-teal/20 hover:border-riverside-teal"
                                                            title="Download Receipt"
                                                        >
                                                            <Download className="w-3.5 h-3.5" />
                                                            Receipt
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteBooking(booking.id)}
                                                            className="px-2 py-1.5 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors border border-red-100 hover:border-red-500"
                                                            title="Delete Booking"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </td> */}
                                                </tr>
                                            ))}
                                            {bookings.filter(b => !b.facility?.toLowerCase().includes('dome')).length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="px-5 py-8 text-center text-sm text-gray-400 font-medium">
                                                        No event bookings found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                {bookingsVisibleCount < bookings.length && (
                                    <div className="p-4 border-t border-gray-100 flex justify-center bg-gray-50">
                                        <button
                                            onClick={() => setBookingsVisibleCount(prev => prev + 7)}
                                            className="text-sm font-bold text-riverside-teal opacity-60 hover:opacity-100 hover:text-charcoal-grey transition-all duration-300 flex items-center gap-2"
                                        >
                                            View More <span className="text-xs">v</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'dine' && (
                        <div>
                            <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
                                <div className="relative w-full md:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="text"
                                        placeholder="Search dine items..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-riverside-teal/20 focus:border-riverside-teal outline-none transition-all shadow-sm"
                                    />
                                </div>
                                <button
                                    onClick={() => handleEditItem(null)} // Open modal for new item
                                    className="bg-riverside-teal text-white px-4 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-colors flex items-center"
                                >
                                    <Utensils className="w-5 h-5 mr-2" />
                                    Add New Item
                                </button>
                            </div>
                            <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                {visibleProducts.map((item) => (
                                    <div key={item._id || item.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 group relative hover:shadow-md transition-all">
                                        <div className="relative h-40 overflow-hidden">
                                            <img
                                                src={item.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                                                alt={item.name}
                                                onError={(e) => {
                                                    e.target.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80';
                                                    e.target.onerror = null;
                                                }}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                            />


                                        </div>

                                        <div className="p-4">
                                            <div className="mb-4">
                                                <h3 className="font-bold text-charcoal-grey">{item.stall || item.name}</h3>
                                                {item.contactNumber && (
                                                    <p className="text-charcoal-grey text-xs font-bold mt-1 font-mono">
                                                        📞 {item.contactNumber}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    onClick={() => handleEditItem(item)}
                                                    className="w-full py-1.5 rounded-lg text-xs font-bold bg-gray-50 text-charcoal-grey hover:bg-riverside-teal hover:text-white transition-colors border border-gray-100"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteItem(item._id || item.id)}
                                                    className="w-full py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors border border-red-100"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'rides' && (
                        <div>
                            <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
                                <div className="relative w-full md:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="text"
                                        placeholder="Search rides..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-riverside-teal/20 focus:border-riverside-teal outline-none transition-all shadow-sm"
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => handleEditItem(null)}
                                        className="bg-riverside-teal text-white px-4 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-colors flex items-center"
                                    >
                                        <Package className="w-5 h-5 mr-2" />
                                        Add New Ride
                                    </button>
                                    <button
                                        onClick={() => {
                                            setEditingItem(null);
                                            setFormData({ ...defaultForm, category: 'play', isCombo: true });
                                            setShowModal(true);
                                        }}
                                        className="bg-sunset-orange text-white px-4 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-colors flex items-center"
                                    >
                                        <Package className="w-5 h-5 mr-2" />
                                        Add Combo
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {visibleProducts.map((ride) => (
                                    <div key={ride._id || ride.id} className="bg-white backdrop-blur-md rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg transition-all group flex flex-col w-full shadow-sm relative">
                                        <div className="h-40 overflow-hidden relative">
                                            <img
                                                src={ride.image || 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=600&q=80'}
                                                alt={ride.name}
                                                onError={(e) => {
                                                    console.log(`Image failed for ${ride.name}, attempting fallback...`);
                                                    if (ride.isCombo && (ride.images?.length > 0 || ride.comboImages?.length > 0)) {
                                                        const fallback = (ride.images || ride.comboImages)[0];
                                                        if (e.target.src !== fallback) {
                                                            e.target.src = fallback;
                                                            return;
                                                        }
                                                    }
                                                    // Ultimate fallback
                                                    e.target.src = 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=600&q=80';
                                                    e.target.onerror = null; // Prevent loops
                                                }}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                            <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg text-sm font-bold text-sunset-orange border border-sunset-orange/50 shadow-lg">
                                                ₹{ride.price}
                                            </div>
                                            {(ride.status === 'closed' || ride.status === 'off') && (
                                                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                                                    <p className="text-white font-bold bg-red-500/80 px-4 py-2 rounded-lg text-sm border border-red-400">CLOSED</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-3 flex flex-col flex-1 justify-between bg-charcoal-grey min-h-[100px]">
                                            <div className="flex flex-col items-center justify-center flex-grow">
                                                <h3 className="text-white font-bold text-xs leading-tight text-center">{ride.name}</h3>
                                                {(ride.isCombo || ride.rideCount > 0) && (
                                                    <div className="mt-1 flex flex-col gap-1 items-center">
                                                        <div className="px-2 py-0.5 bg-sunset-orange/90 border-2 border-white/80 rounded-md shadow-lg w-fit">
                                                            <p className="text-[9px] text-white font-black text-center whitespace-nowrap uppercase tracking-wide">
                                                                Any {ride.rideCount || 5} Rides
                                                            </p>
                                                        </div>
                                                        {ride.ageGroup && !['all', 'all ages', 'All'].includes(ride.ageGroup) && (
                                                            <div className="px-2 py-0.5 bg-white/10 border border-white/20 rounded-md shadow-md w-fit">
                                                                <p className="text-[8px] text-white font-bold text-center uppercase tracking-widest leading-none">
                                                                    {ride.ageGroup}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* ON/OFF Toggle + Actions */}
                                            <div className="flex flex-col gap-1 mt-1">
                                                {/* Status Toggle Row */}
                                                <button
                                                    onClick={() => handleToggleRideStatus(ride)}
                                                    title={ride.status === 'off' || ride.status === 'closed' ? 'Turn Ride ON' : 'Turn Ride OFF'}
                                                    className={`w-full flex items-center justify-between px-2 py-1 rounded-md text-[10px] font-black transition-all border ${ride.status === 'off' || ride.status === 'closed'
                                                        ? 'bg-red-500/20 border-red-500/50 text-red-400 hover:bg-red-500/30'
                                                        : 'bg-green-500/20 border-green-500/50 text-green-400 hover:bg-green-500/30'
                                                        }`}
                                                >
                                                    <span className="uppercase tracking-widest">
                                                        {ride.status === 'off' || ride.status === 'closed' ? 'OFF' : 'ON'}
                                                    </span>
                                                    {/* Visual pill toggle */}
                                                    <span className={`relative inline-flex w-7 h-3.5 rounded-full transition-colors ${ride.status === 'off' || ride.status === 'closed' ? 'bg-red-500/40' : 'bg-green-500/60'
                                                        }`}>
                                                        <span className={`absolute top-0.5 h-2.5 w-2.5 rounded-full shadow transition-all ${ride.status === 'off' || ride.status === 'closed'
                                                            ? 'left-0.5 bg-red-400'
                                                            : 'left-4 bg-green-400'
                                                            }`} />
                                                    </span>
                                                </button>

                                                {/* Edit / Delete Row */}
                                                <div className="grid grid-cols-2 gap-1">
                                                    <button
                                                        onClick={() => handleEditItem(ride)}
                                                        className="bg-riverside-teal/20 hover:bg-riverside-teal/30 text-riverside-teal py-1 rounded-md text-[10px] font-bold transition-colors border border-riverside-teal/50"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteItem(ride._id || ride.id)}
                                                        className="bg-red-500/20 hover:bg-red-500/30 text-red-400 py-1 rounded-md text-[10px] font-bold transition-colors border border-red-500/50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}



                    {activeTab === 'analytics' && (
                        <div className="space-y-8">
                            {/* ══════════════════════════════════════ */}
                            {/* ── Daily Sales Section ── */}
                            {/* ══════════════════════════════════════ */}
                            <div className="mb-8">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-lg font-bold font-heading text-charcoal-grey">📅 Daily Sales</h2>
                                        <p className="text-xs text-gray-400 mt-0.5">Today's performance &amp; 14-day history</p>
                                    </div>
                                    <button
                                        onClick={fetchData}
                                        className="flex items-center gap-2 text-xs text-gray-500 hover:text-riverside-teal font-bold transition-colors bg-white px-3 py-2 rounded-lg border border-gray-100 shadow-sm"
                                    >
                                        <RefreshCw size={13} /> Refresh
                                    </button>
                                </div>

                                {/* Today Hero Row */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                                    {/* Today Revenue */}
                                    <div className="md:col-span-1 bg-gradient-to-br from-riverside-teal to-teal-600 rounded-2xl p-6 text-white shadow-md">
                                        <p className="text-xs uppercase tracking-widest font-bold opacity-75">Today's Revenue</p>
                                        <p className="text-4xl font-black mt-1">
                                            ₹{isLoadingDaily ? (
                                                <span className="opacity-50 animate-pulse">---</span>
                                            ) : (
                                                <AnimatedNumber value={dailySales.today?.total || 0} />
                                            )}
                                        </p>
                                        <div className="flex gap-4 mt-3 text-sm font-bold opacity-90">
                                            <span>✅ {dailySales.today?.count || 0} paid</span>
                                            <span>📋 {dailySales.today?.allOrdersCount || 0} total orders</span>
                                        </div>
                                        <p className="text-xs mt-2 opacity-60">
                                            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                                        </p>
                                    </div>

                                    {/* 14-Day Bar Chart */}
                                    <div className="md:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                                        <div className="flex justify-between items-center mb-4">
                                            <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Revenue Trend (Last 14 Days)</p>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-riverside-teal shadow-[0_0_8px_rgba(0,128,128,0.4)]"></div>
                                                <span className="text-[10px] text-gray-400 uppercase font-bold">Today</span>
                                            </div>
                                        </div>
                                        {(() => {
                                            const hist = dailySales.history || [];
                                            const maxVal = Math.max(...hist.map(d => d.total), 1);
                                            
                                            // Calculate points for the line graph
                                            const points = hist.map((day, i) => ({
                                                x: (i / Math.max(hist.length - 1, 1)) * 100,
                                                y: 100 - (day.total / maxVal) * 80 - 10 // 10% padding top/bottom
                                            }));

                                            const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                                            const areaD = `${pathD} L 100 100 L 0 100 Z`;

                                            return (
                                                <div className="relative h-32 mt-2 mb-6">
                                                    {/* Background Grid Lines */}
                                                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                                                        <div className="w-full border-t border-gray-400"></div>
                                                        <div className="w-full border-t border-gray-400"></div>
                                                        <div className="w-full border-t border-gray-400"></div>
                                                        <div className="w-full border-t border-gray-400"></div>
                                                    </div>

                                                    <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                                                        <defs>
                                                            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="0%" stopColor="#0D9488" stopOpacity="0.3" />
                                                                <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
                                                            </linearGradient>
                                                        </defs>
                                                        
                                                        {/* Shaded Area */}
                                                        <motion.path
                                                            d={areaD}
                                                            fill="url(#areaGradient)"
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            transition={{ duration: 1 }}
                                                        />
                                                        
                                                        {/* Main Line */}
                                                        <motion.path
                                                            d={pathD}
                                                            fill="none"
                                                            stroke="#0D9488"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            initial={{ pathLength: 0 }}
                                                            animate={{ pathLength: 1 }}
                                                            transition={{ duration: 1.5, ease: "easeInOut" }}
                                                        />
                                                    </svg>

                                                    {/* Points and Tooltips */}
                                                    <div className="absolute inset-0 flex justify-between">
                                                        {hist.map((day, i) => {
                                                            const isToday = day.date === new Date().toLocaleDateString('en-CA');
                                                            const label = new Date(day.date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
                                                            const point = points[i];
                                                            
                                                            return (
                                                                <div key={i} className="relative flex-1 group">
                                                                    {/* Interactive Trigger Area */}
                                                                    <div className="absolute inset-0 flex items-center justify-center cursor-pointer group">
                                                                        {/* The Marker Dot */}
                                                                        <motion.div
                                                                            initial={{ scale: 0 }}
                                                                            animate={{ scale: 1 }}
                                                                            transition={{ delay: 0.5 + i * 0.05 }}
                                                                            className={`absolute w-2 h-2 rounded-full border-2 transition-all duration-200 group-hover:scale-[2] group-hover:border-4 z-20 ${
                                                                                isToday 
                                                                                    ? 'bg-riverside-teal border-white shadow-[0_0_12px_rgba(0,128,128,0.6)]' 
                                                                                    : 'bg-white border-riverside-teal'
                                                                            }`}
                                                                            style={{ top: `${point.y}%`, left: '50%', transform: 'translate(-50%, -50%)' }}
                                                                        />
                                                                        
                                                                        {/* Tooltip */}
                                                                        <div className="absolute bottom-full mb-4 hidden group-hover:flex flex-col items-center z-30 pointer-events-none" style={{ bottom: `${100 - point.y}%`, left: '50%', transform: 'translateX(-50%)' }}>
                                                                            <div className="bg-white text-charcoal-grey border border-gray-100 text-[10px] font-bold rounded-xl px-3 py-2 whitespace-nowrap shadow-2xl ring-1 ring-black/5">
                                                                                <p className="text-gray-400 text-[8px] mb-0.5 uppercase tracking-tighter">{label}</p>
                                                                                <p className="text-riverside-teal text-xs font-black">₹{day.total.toLocaleString('en-IN')}</p>
                                                                                <p className="text-gray-400 text-[8px] font-medium">{day.count} Orders</p>
                                                                            </div>
                                                                            <div className="w-2 h-2 bg-white border-r border-b border-gray-100 rotate-45 -mt-1 shadow-sm"></div>
                                                                        </div>
                                                                    </div>
                                                                    
                                                                    {/* X-Axis Label */}
                                                                    <div className="absolute top-[100%] mt-2 left-0 right-0 flex justify-center">
                                                                        <p className={`text-[8px] font-bold tracking-tighter ${isToday ? 'text-riverside-teal underline decoration-2 underline-offset-4' : 'text-gray-400'}`}>
                                                                            {isToday ? 'TODAY' : label.split(' ')[0]}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                        <div className="flex justify-between text-[9px] text-gray-300 mt-2 font-bold">
                                            <span>{dailySales.history?.[0]?.date ? new Date(dailySales.history[0].date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ''}</span>
                                            <span>Today</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Today's Orders Table */}
                                {(dailySales.today?.orders?.length > 0) && (
                                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                                            <h3 className="text-sm font-bold text-charcoal-grey">Today's Orders</h3>
                                            <span className="text-xs text-gray-400">{dailySales.today.orders.length} orders</span>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="border-b border-gray-100">
                                                    <tr>
                                                        <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                                                        <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Time</th>
                                                        <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Items</th>
                                                        <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                                        <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {dailySales.today.orders.slice(0, todayVisibleCount).map((o) => {
                                                        const s = (o.status || '').toLowerCase();
                                                        const isPaidOrder = s === 'confirmed' || s === 'success' || s === 'completed' || s === 'placed';
                                                        return (
                                                            <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                                                                <td className="px-5 py-3 text-xs font-mono text-gray-900 font-medium">#{(o._id || '').slice(-6).toUpperCase()}</td>
                                                                <td className="px-5 py-3 text-xs text-gray-500">
                                                                    {new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                                </td>
                                                                <td className="px-5 py-3 text-xs text-gray-700">
                                                                    {o.items ? o.items.map(i => `${i.quantity || 1}x ${i.name}`).join(', ').substring(0, 50) : 'N/A'}
                                                                </td>
                                                                <td className="px-5 py-3 text-xs font-bold text-riverside-teal">₹{o.amount || o.totalAmount || 0}</td>
                                                                <td className="px-5 py-3">
                                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${isPaidOrder
                                                                        ? 'bg-green-50 text-green-600 border-green-200'
                                                                        : 'bg-yellow-50 text-yellow-600 border-yellow-200'
                                                                        }`}>
                                                                        {o.status || 'pending'}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                        {todayVisibleCount < dailySales.today.orders.length && (
                                            <div className="p-4 border-t border-gray-100 flex justify-center bg-gray-50">
                                                <button
                                                    onClick={() => setTodayVisibleCount(prev => prev + 7)}
                                                    className="text-sm font-bold text-riverside-teal opacity-60 hover:opacity-100 hover:text-charcoal-grey transition-all duration-300 flex items-center gap-2"
                                                >
                                                    View More <span className="text-xs">v</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {(dailySales.today?.orders?.length === 0) && (
                                    <div className="text-center py-8 text-gray-400 bg-white rounded-xl border border-gray-200">
                                        <p className="font-bold text-sm">No orders yet today</p>
                                        <p className="text-xs mt-1">Orders will appear here as they come in</p>
                                    </div>
                                )}
                            </div>

                            {/* ── E3 Summary Stat Cards ── */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                {/* Total Rides */}
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-sunset-orange/10 flex items-center justify-center flex-shrink-0">
                                        <Gamepad2 className="w-6 h-6 text-sunset-orange" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Total Rides</p>
                                        <p className="text-2xl font-bold text-charcoal-grey">
                                            {dashboardStats?.totalRides ?? dashboardStats?.ridesCount ?? products.filter(p => p.category === 'play').length}
                                        </p>
                                    </div>
                                </div>
                                {/* Active Rides */}
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                                        <Power className="w-6 h-6 text-green-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Rides Active</p>
                                        <p className="text-2xl font-bold text-green-600">
                                            {dashboardStats?.activeRides ?? dashboardStats?.ridesActive ?? products.filter(p => p.category === 'play' && p.status !== 'off' && p.status !== 'closed').length}
                                            {/* <span className="text-sm text-gray-400 font-normal ml-1">/ {dashboardStats?.totalRides ?? dashboardStats?.ridesCount ?? products.filter(p => p.category === 'play').length}</span> */}
                                        </p>
                                    </div>
                                </div>
                                {/* Active Dine Items */}
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-riverside-teal/10 flex items-center justify-center flex-shrink-0">
                                        <Utensils className="w-6 h-6 text-riverside-teal" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Dine Items</p>
                                        <p className="text-2xl font-bold text-charcoal-grey">
                                            {dashboardStats?.totalDineItems ?? dashboardStats?.dineItems ?? products.filter(p => p.category === 'dine').length}
                                        </p>
                                    </div>
                                </div>
                                {/* Total Revenue */}
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                                        <Ticket className="w-6 h-6 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">E3 Revenue</p>
                                        <p className="text-2xl font-bold text-charcoal-grey">
                                            ₹<AnimatedNumber value={dashboardStats?.e3Revenue ?? dashboardStats?.totalRevenue ?? dashboardStats?.revenue ?? totalAmount} />
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* ── Platform Stats from /analytics/e3/stats ── */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-base font-bold font-heading text-charcoal-grey">E3 Platform Usage</h3>
                                        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">via /analytics/e3/stats</span>
                                    </div>
                                    <div className="flex items-center justify-around mb-5">
                                        <div className="text-center">
                                            <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-2">
                                                <LayoutDashboard className="w-7 h-7 text-blue-500" />
                                            </div>
                                            <p className="text-2xl font-bold text-charcoal-grey">{platformStats.web || 0}</p>
                                            <p className="text-xs text-gray-400 uppercase tracking-wide font-bold">Web</p>
                                        </div>
                                        <div className="h-12 w-px bg-gray-200" />
                                        <div className="text-center">
                                            <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-2">
                                                <Users className="w-7 h-7 text-purple-500" />
                                            </div>
                                            <p className="text-2xl font-bold text-charcoal-grey">{platformStats.mobile || 0}</p>
                                            <p className="text-xs text-gray-400 uppercase tracking-wide font-bold">Mobile</p>
                                        </div>
                                        <div className="h-12 w-px bg-gray-200" />
                                        <div className="text-center">
                                            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-2">
                                                <LayoutDashboard className="w-7 h-7 text-gray-400" />
                                            </div>
                                            <p className="text-2xl font-bold text-charcoal-grey">{platformStats.total || 0}</p>
                                            <p className="text-xs text-gray-400 uppercase tracking-wide font-bold">Total</p>
                                        </div>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden flex">
                                        <div className="bg-blue-500 h-full transition-all" style={{ width: `${platformWebPct}%` }} />
                                        <div className="bg-purple-500 h-full transition-all" style={{ width: `${platformMobilePct}%` }} />
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-400 mt-2 font-bold">
                                        <span>🌐 Web: {platformWebPct}%</span>
                                        <span>📱 Mobile: {platformMobilePct}%</span>
                                    </div>
                                </div>

                                {/* Ride Status Breakdown */}
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                                    <h3 className="text-base font-bold font-heading text-charcoal-grey mb-4">Ride Status</h3>
                                    {(() => {
                                        const allRides = products.filter(p => p.category === 'play');
                                        const onCount = allRides.filter(r => r.status !== 'off' && r.status !== 'closed').length;
                                        const offCount = allRides.length - onCount;
                                        const onPct = allRides.length ? Math.round((onCount / allRides.length) * 100) : 0;
                                        return (
                                            <>
                                                <div className="flex flex-col gap-3">
                                                    <div>
                                                        <div className="flex justify-between text-xs font-bold mb-1">
                                                            <span className="text-green-600">🟢 Online ({onCount})</span>
                                                            <span>{onPct}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                                                            <div className="bg-green-500 h-2.5 rounded-full transition-all" style={{ width: `${onPct}%` }} />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="flex justify-between text-xs font-bold mb-1">
                                                            <span className="text-red-500">🔴 Offline ({offCount})</span>
                                                            <span>{100 - onPct}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                                                            <div className="bg-red-400 h-2.5 rounded-full transition-all" style={{ width: `${100 - onPct}%` }} />
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-4 text-center">{allRides.length} E3 rides total</p>
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>

                            {/* ── Transactions Table ── */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center flex-wrap gap-4">
                                    <div className="flex items-center gap-4">
                                        <h2 className="text-lg font-bold font-heading text-charcoal-grey">Ride &amp; Event Bookings</h2>
                                        <div className="flex bg-white rounded-lg border border-gray-200 p-1">
                                            {['all', 'rides', 'events'].map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => { setFilterType(type); setVisibleCount(7); }}
                                                    className={`px-3 py-1 rounded-md text-xs font-bold capitalize transition-colors ${filterType === type ? 'bg-riverside-teal text-white' : 'text-gray-500 hover:bg-gray-50'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-widest">Total Revenue</p>
                                            <p className="text-xl font-bold text-riverside-teal">
                                                ₹<AnimatedNumber value={totalAmount} />
                                            </p>
                                        </div>
                                        <button onClick={exportToExcel} className="bg-charcoal-grey text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-opacity-90 transition-colors text-xs uppercase tracking-wide">
                                            <Download size={16} /> Export Data
                                        </button>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b border-gray-100">
                                            <tr>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Order ID</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Date</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Items</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Amount</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {filteredTransactions.slice(0, visibleCount).map((tx) => (
                                                <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 font-mono">#{tx._id.slice(-6).toUpperCase()}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-700">
                                                        {tx.items ? tx.items.map(i => `${i.quantity}x ${i.name}`).join(', ') : 'No items'}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm font-bold text-riverside-teal">₹{tx.totalAmount || tx.amount}</td>
                                                    <td className="px-6 py-4"><span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border bg-green-50 text-green-600 border-green-200">Confirmed</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {visibleCount < filteredTransactions.length && (
                                    <div className="p-4 border-t border-gray-100 flex justify-center bg-gray-50">
                                        <button
                                            onClick={() => setVisibleCount(prev => prev + 7)}
                                            className="text-sm font-bold text-riverside-teal opacity-60 hover:opacity-100 hover:text-charcoal-grey transition-all duration-300 flex items-center gap-2"
                                        >
                                            View More <span className="text-xs">v</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Sponsors Section */}
                    {activeTab === 'sponsors' && (
                        <div>
                            <div className="mb-6 flex justify-end">
                                <button
                                    onClick={() => {
                                        setEditingItem(null);
                                        setFormData({ name: '', category: 'Partner', price: '', description: '', image: '', menuImages: [], status: 'open' });
                                        setShowModal(true);
                                    }}
                                    className="bg-riverside-teal text-white px-4 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-colors flex items-center"
                                >
                                    <Users className="w-5 h-5 mr-2" />
                                    Add New Sponsor
                                </button>
                            </div>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                                {sponsors.map((sponsor) => (
                                    <div key={sponsor._id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 group relative">
                                        <div className="h-32 p-4 flex items-center justify-center bg-gray-50">
                                            <img src={sponsor.image} alt={sponsor.name} className="max-h-full max-w-full object-contain" />
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-bold text-charcoal-grey">{sponsor.name}</h3>
                                            <p className="text-xs text-gray-500 mb-2">{sponsor.tier || 'Partner'}</p>
                                            <button
                                                onClick={() => handleDeleteSponsor(sponsor._id)}
                                                className="w-full py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors border border-red-100"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Employees Section */}
                    {activeTab === 'employees' && (
                        <div>
                            <div className="mb-6 flex justify-end">
                                <button
                                    onClick={() => {
                                        setEditingItem(null);
                                        setFormData({ name: '', contactNumber: '', category: 'employee' });
                                        setShowModal(true);
                                    }}
                                    className="bg-riverside-teal text-white px-4 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-colors flex items-center"
                                >
                                    <User className="w-5 h-5 mr-2" />
                                    Add New Employee
                                </button>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                                    <h2 className="text-lg font-bold font-heading text-charcoal-grey">Authorized Employees List</h2>
                                    <span className="text-xs font-bold text-gray-500 bg-gray-200 px-2 py-1 rounded-full">{employees.length} Employees</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 border-b border-gray-100">
                                            <tr>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Name</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Mobile Number</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider">Role</th>
                                                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {employees.length > 0 ? employees.map((emp) => (
                                                <tr key={emp._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-charcoal-grey text-sm flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-riverside-teal/10 flex items-center justify-center font-bold text-riverside-teal uppercase">
                                                            {emp.name ? emp.name.charAt(0) : 'E'}
                                                        </div>
                                                        {emp.name || 'Unnamed Employee'}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                                                        +91 {emp.mobile || emp.mobilenumber || emp.number || emp.phoneNumber || emp.phone || emp.contact || emp.contactNumber || emp.mobileNumber || emp.mobile_number || emp.user?.mobile || emp.user?.phone || ''}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase border bg-blue-50 text-blue-600 border-blue-200">
                                                            {emp.role || 'Scanner'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                                                        <button
                                                            onClick={() => handleEditEmployee(emp)}
                                                            className="text-riverside-teal hover:text-teal-700 bg-riverside-teal/5 p-2 rounded-lg transition-colors border border-riverside-teal/10"
                                                            title="Edit Employee"
                                                        >
                                                            <User size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteEmployee(emp._id || emp.id)}
                                                            className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition-colors border border-red-100"
                                                            title="Remove Employee"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-8 text-center text-gray-400 font-bold text-sm bg-gray-50/50">
                                                        No employees found. Add one to get started.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Inventory/Sponsor/Employee Modal */}
                    {showModal && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                            <div className="bg-white rounded-xl p-8 max-w-md w-full">
                                <h3 className="text-xl font-bold mb-6">
                                    {formData.category === 'employee' ? 'Add New Employee' : (editingItem ? 'Edit Item' : (formData.isCombo ? 'Add New Combo' : 'Add New Item'))}
                                </h3>
                                <form onSubmit={formData.category === 'employee' ? handleSaveEmployee : (activeTab === 'sponsors' ? handleSaveSponsor : handleSaveItem)} className="space-y-4">
                                    <input
                                        placeholder={formData.category === 'employee' ? "Employee Name" : (activeTab === 'sponsors' ? "Sponsor Name" : (formData.isCombo ? "Combo Name (e.g. Super Saver)" : (formData.category === 'dine' ? "Stall Name" : "Item Name")))}
                                        className="w-full border p-2 rounded"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />

                                    {formData.isCombo && (
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                placeholder="How many rides? (e.g. 5)"
                                                className="flex-1 border p-2 rounded"
                                                value={formData.rideCount}
                                                onChange={e => setFormData({ ...formData, rideCount: e.target.value })}
                                                required
                                            />
                                            <select
                                                className="flex-1 border p-2 rounded"
                                                value={formData.ageGroup || 'Adults'}
                                                onChange={e => setFormData({ ...formData, ageGroup: e.target.value })}
                                            >
                                                <option value="Adults">Adults</option>
                                                <option value="Kids">Kids</option>
                                            </select>
                                        </div>
                                    )}

                                    {activeTab === 'sponsors' ? (
                                        <>
                                            <select className="w-full border p-2 rounded" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                                <option value="Partner">Partner</option>
                                                <option value="Gold">Gold</option>
                                                <option value="Silver">Silver</option>
                                            </select>
                                            <input placeholder="Website URL (Optional)" className="w-full border p-2 rounded" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                        </>
                                    ) : (
                                        <>
                                            {!formData.isCombo && formData.category !== 'employee' && (
                                                <select className="w-full border p-2 rounded" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                                    <option value="dine">Dine (Food)</option>
                                                    <option value="play">Play (Rides)</option>
                                                    <option value="events">Event</option>
                                                </select>
                                            )}
                                            {(formData.category === 'dine' || formData.category === 'employee') && (
                                                <input
                                                    type="text"
                                                    placeholder={formData.category === 'employee' ? "Mobile Number (10 digits)" : "Contact Number"}
                                                    className="w-full border p-2 rounded"
                                                    value={formData.contactNumber || ''}
                                                    onChange={e => setFormData({ ...formData, contactNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                                                    required={formData.category === 'employee'}
                                                />
                                            )}
                                            {formData.category !== 'dine' && formData.category !== 'employee' && (
                                                <input
                                                    type="number"
                                                    placeholder="Price (₹)"
                                                    className="w-full border p-2 rounded"
                                                    value={formData.price}
                                                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                                                    required
                                                />
                                            )}
                                            {formData.category === 'play' && !formData.isCombo && (
                                                <select
                                                    className="w-full border p-2 rounded"
                                                    value={formData.ageGroup || 'All'}
                                                    onChange={e => setFormData({ ...formData, ageGroup: e.target.value })}
                                                >
                                                    <option value="All">All Ages</option>
                                                    <option value="Kids">Kids</option>
                                                    <option value="Adults">Adults</option>
                                                </select>
                                            )}
                                            {formData.category !== 'dine' && formData.category !== 'employee' && (
                                                <textarea
                                                    placeholder="Description"
                                                    className="w-full border p-2 rounded"
                                                    value={formData.description}
                                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                                />
                                            )}

                                            {formData.category !== 'employee' && (
                                                <div className="flex flex-col gap-2">
                                                    <input placeholder="Image URL (Main Cover)" className="w-full border p-2 rounded" value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} />
                                                    {/* Image Upload Logic Placeholder - Kept simple for now for stability */}
                                                    <div className="flex items-center gap-2">
                                                        <label className="flex-1 cursor-pointer bg-gray-50 border border-dashed border-gray-300 rounded p-2 text-center text-sm text-gray-500 hover:bg-gray-100 transition-colors">
                                                            <span>Upload Main Cover (Auto-compressed)</span>
                                                            <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    try {
                                                                        const compressed = await compressImage(file, 800, 0.7);
                                                                        setFormData({ ...formData, image: compressed });
                                                                    } catch (err) {
                                                                        console.error("Image compression failed:", err);
                                                                        alert("Failed to process image. Please try another.");
                                                                    }
                                                                }
                                                            }} />
                                                        </label>
                                                        {formData.image && formData.image.startsWith('data:') && (
                                                            <div className="w-10 h-10 rounded overflow-hidden border">
                                                                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Combo Multiple Images Upload */}
                                            {formData.isCombo && (
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-sm font-bold text-gray-700">Combo Images (Slideshow)</label>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        {(formData.images || []).map((img, idx) => (
                                                            <div key={idx} className="w-16 h-16 rounded overflow-hidden border relative group">
                                                                <img src={img} alt={`Combo ${idx}`} className="w-full h-full object-cover" />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                                                                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                >
                                                                    <X size={12} />
                                                                </button>
                                                            </div>
                                                        ))}
                                                        <label className="w-16 h-16 cursor-pointer bg-gray-50 border border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors">
                                                            <span className="text-2xl">+</span>
                                                            <input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => {
                                                                const files = Array.from(e.target.files);
                                                                try {
                                                                    // Process all files in parallel
                                                                    const compressedImages = await Promise.all(
                                                                        files.map(file => compressImage(file, 800, 0.7))
                                                                    );
                                                                    setFormData(prev => ({ ...prev, images: [...(prev.images || []), ...compressedImages] }));
                                                                } catch (err) {
                                                                    console.error("Batch compression failed:", err);
                                                                    alert("Failed to process one or more images.");
                                                                }
                                                            }} />
                                                        </label>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Dine Menu Images */}
                                            {formData.category === 'dine' && activeTab !== 'sponsors' && (
                                                <div className="flex flex-col gap-2">
                                                    <label className="text-sm font-bold text-gray-700">Menu Pages</label>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        multiple
                                                        className="border p-2 rounded block w-full text-sm text-slate-500
                                                            file:mr-4 file:py-2 file:px-4
                                                            file:rounded-full file:border-0
                                                            file:text-sm file:font-semibold
                                                            file:bg-riverside-teal/10 file:text-riverside-teal
                                                            hover:file:bg-riverside-teal/20"
                                                        onChange={async (e) => {
                                                            const files = Array.from(e.target.files);
                                                            try {
                                                                const compressedList = await Promise.all(
                                                                    files.map(file => compressImage(file, 800, 0.6))
                                                                );
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    menuImages: [...(prev.menuImages || []), ...compressedList]
                                                                }));
                                                            } catch (err) {
                                                                console.error("Menu compression failed", err);
                                                                alert("Failed to process menu images. Please try fewer images.");
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </>
                                    )}

                                    <div className="flex gap-4 mt-6">
                                        <button type="submit" className="flex-1 bg-riverside-teal text-white py-2 rounded font-bold">Save</button>
                                        <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-gray-300 py-2 rounded font-bold">Cancel</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default AdminDashboard;
