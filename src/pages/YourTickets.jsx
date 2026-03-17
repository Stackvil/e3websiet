import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Ticket, Calendar, Clock, MapPin, ArrowRight, AlertCircle,
    Download, X, Hash, ShieldCheck, Gift
} from 'lucide-react';
import useStore from '../store/useStore';
import { Link } from 'react-router-dom';
import { API_URL } from '../config/api';
import { fetchWithAuth } from '../utils/apiFetch';
import jsPDF from 'jspdf';
import { formatTime12h, isTicketExpired } from '../utils/timeUtils';
import { generateInvoicePDF } from '../utils/invoiceGenerator';

const YourTickets = () => {
    const { user, tickets: localTickets } = useStore();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
    const [activeTab, setActiveTab] = useState('rides');
    const [orderTicketsCache, setOrderTicketsCache] = useState({}); // orderId -> tickets array
    const [ticketsLoadingFor, setTicketsLoadingFor] = useState(null); // orderId being loaded

    useEffect(() => {
        const fetchOrders = async () => {
            if (!user) return;
            try {
                const location = user.location || 'E3';
                const res = await fetchWithAuth(`${API_URL}/orders/${location}`);
                if (res.ok) {
                    const data = await res.json();
                    console.log("YourTickets: Fetched data:", data);
                    const fetchedOrders = Array.isArray(data) ? data : (data.orders || []);
                    setOrders(fetchedOrders);
                    
                    if (fetchedOrders.length === 0 && location === 'E3') {
                        console.log("YourTickets: No orders for E3, trying lowercase e3 fallback...");
                        const fallbackRes = await fetchWithAuth(`${API_URL}/orders/e3`);
                        if (fallbackRes.ok) {
                            const fallbackData = await fallbackRes.json();
                            const fallbackOrders = Array.isArray(fallbackData) ? fallbackData : (fallbackData.orders || []);
                            if (fallbackOrders.length > 0) {
                                console.log("YourTickets: Found orders with lowercase e3 fallback:", fallbackOrders.length);
                                setOrders(fallbackOrders);
                                return; // Found them
                            }
                        }
                    }

                    // Final Fallback: Use local store tickets if API still returns nothing
                    if (fetchedOrders.length === 0 && localTickets && localTickets.length > 0) {
                        console.log("YourTickets: API empty, using localTickets from store:", localTickets.length);
                        // Convert local tickets to virtual orders for display
                        const virtualOrders = [];
                        const groupedByOrderId = {};
                        
                        localTickets.forEach(t => {
                            const orderId = t.id.split('-')[0] || 'LOCAL';
                            if (!groupedByOrderId[orderId]) {
                                groupedByOrderId[orderId] = {
                                    _id: orderId,
                                    createdAt: t.date,
                                    items: [],
                                    amount: 0,
                                    status: 'paid',
                                    isLocal: true
                                };
                                virtualOrders.push(groupedByOrderId[orderId]);
                            }
                            groupedByOrderId[orderId].items.push(...t.items);
                            groupedByOrderId[orderId].amount += (t.total || 0);
                        });
                        setOrders(virtualOrders);
                    }
                } else {
                    setError("Unable to load tickets. Please try logging out and back in.");
                }
            } catch (err) {
                console.error("Failed to fetch orders", err);
                setError("Connection issue. Please check your internet.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [user]);

    // Fetch real ticket + QR data from the dedicated tickets API
    const handleExpand = async (orderId) => {
        if (expandedOrder === orderId) {
            setExpandedOrder(null);
            return;
        }
        setExpandedOrder(orderId);
        // If already fetched, skip
        if (orderTicketsCache[orderId]) return;

        setTicketsLoadingFor(orderId);
        try {
            const res = await fetchWithAuth(`${API_URL}/tickets/order/${orderId}`);
            if (res.ok) {
                const data = await res.json();
                const tickets = Array.isArray(data) ? data : (data.tickets || []);
                setOrderTicketsCache(prev => ({ ...prev, [orderId]: tickets }));
            } else {
                // fallback: leave cache empty, will use order.items
                setOrderTicketsCache(prev => ({ ...prev, [orderId]: null }));
            }
        } catch {
            setOrderTicketsCache(prev => ({ ...prev, [orderId]: null }));
        } finally {
            setTicketsLoadingFor(null);
        }
    };

    const generateReceipt = (ticket) => {
        const doc = new jsPDF();

        // Company Header
        doc.setFontSize(22);
        doc.setTextColor(255, 107, 107); // Sunset Orange
        doc.text('Ethree Food Court', 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text('ETHREE FOOD COURT, Padmavathi Ghat, Opp: Pandit Nehru Main Bus Stand, Krishnalanka, VIJAYAWADA - 520 013, Andhra Pradesh', 105, 26, { align: 'center' });
        doc.text('ceo@ethree.in | +91 70369 23456', 105, 31, { align: 'center' });

        doc.setLineWidth(0.5);
        doc.line(20, 35, 190, 35);

        // Receipt Title
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.text('Event Booking Receipt', 105, 45, { align: 'center' });

        // Customer Details
        doc.setFontSize(12);
        doc.text('Customer Details:', 20, 60);
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(`Name: ${user?.name || 'Valued Customer'}`, 25, 68);
        doc.text(`Email: ${user?.email || 'N/A'}`, 25, 74);
        doc.text(`Mobile: ${user?.mobile || 'N/A'}`, 25, 80);

        // Booking Details
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.text('Booking Information:', 110, 60);
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(`Event: ${ticket.name}`, 115, 68);
        doc.text(`Booking ID: #${ticket.orderId.slice(-6).toUpperCase()}`, 115, 74);
        doc.text(`Date: ${new Date(ticket.orderDate).toLocaleDateString()}`, 115, 80);

        if (ticket.details?.time || ticket.details?.startTime) {
            const timeStr = ticket.details.time || formatTime12h(ticket.details.startTime);
            const end = ticket.details.endTime ? formatTime12h(ticket.details.endTime) : '';
            doc.text(`Slot Timing: ${timeStr} ${end ? '- ' + end : ''}`, 115, 86);
        }

        // Table Header
        doc.setFillColor(240, 240, 240);
        doc.rect(20, 95, 170, 10, 'F');
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.font = 'helvetica';
        doc.setFont(undefined, 'bold');
        doc.text('Description', 25, 101);
        doc.text('Qty', 130, 101);
        doc.text('Price', 160, 101);

        // Table Content
        doc.setFont(undefined, 'normal');
        doc.text(`${ticket.name}`, 25, 112);
        doc.text('1', 130, 112);
        doc.text(`Rs. ${ticket.price}`, 160, 112);

        // Total
        doc.line(20, 120, 190, 120);
        doc.setFont(undefined, 'bold');
        doc.text('Total Amount:', 130, 128);
        doc.text(`Rs. ${ticket.price}`, 160, 128);

        // Footer
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text('Thank you for booking with Ethree Food Court!', 105, 145, { align: 'center' });
        doc.text('Please present this receipt at the venue entry.', 105, 150, { align: 'center' });

        doc.save(`Receipt_${ticket.name.replace(/\s+/g, '_')}_${ticket.orderId.slice(-4)}.pdf`);
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-creamy-white pt-24 pb-12 px-6 flex flex-col items-center justify-center text-center">
                <h2 className="text-2xl font-bold text-charcoal-grey">Please Login</h2>
                <p className="text-gray-500 mb-4">You need to be logged in to view your tickets.</p>
                <Link to="/login" className="btn-orange px-6 py-2 rounded-xl">Login</Link>
            </div>
        );
    }

    if (loading) {
        return <div className="min-h-screen pt-24 text-center">Loading tickets...</div>;
    }

    if (orders.length === 0) {
        return (
            <div className="min-h-screen bg-creamy-white pt-24 pb-12 px-6 flex flex-col items-center justify-center text-center">
                <Ticket size={64} className="text-gray-300 mb-4" />
                <h2 className="text-2xl font-heading font-bold text-charcoal-grey mb-2">No Tickets Found</h2>
                {error && <p className="text-red-500 mb-4 text-sm font-bold">{error}</p>}
                <p className="text-gray-500 mb-8 max-w-xs">{error ? 'There was a problem retrieving your tickets.' : "You haven't booked any tickets yet. Start exploring our rides!"}</p>
                <Link to="/" className="btn-orange px-8 py-3 rounded-xl flex items-center gap-2">
                    {error ? 'Go Home' : 'Book Now'} <ArrowRight size={18} />
                </Link>
            </div>
        );
    }

    // Group orders to display as containers
    const groupedOrders = orders.map(order => {
        const orderTickets = (order.items || []).filter(item => {
            const itemName = (item.name || '').toLowerCase();
            return !itemName.includes('gst') && item.id !== 'tax-gst';
        }).flatMap((item, itemIdx) => {
            // Priority 1: Explicit metadata
            const isComboBase = item.isCombo === true || (item.name && item.name.toLowerCase().includes('combo'));
            let ridesPerCombo = item.rideCount || (item.details?.rideCount) || (isComboBase ? 5 : 1);

            // Priority 2: Fallback to regex if metadata seems missing but name suggests combo
            if (!item.rideCount && !item.details?.rideCount && isComboBase && ridesPerCombo === 1) {
                const match = item.name.match(/(\d+)\s*(rides?|items?|pack|tickets?)/i);
                if (match) {
                    ridesPerCombo = parseInt(match[1]);
                }
            }

            let totalTickets = (item.quantity || 1) * ridesPerCombo;
            if (item.details?.domes || item.name?.toLowerCase().includes('dome')) {
                totalTickets = 1;
            }
            const isComboItem = ridesPerCombo > 1;

            return Array.from({ length: totalTickets }).map((_, globalIdx) => {
                const qtyIdx = Math.floor(globalIdx / ridesPerCombo);
                const comboIdx = globalIdx % ridesPerCombo;

                return {
                    ...item,
                    orderId: order._id,
                    orderDate: order.createdAt,
                    status: order.status,
                    uniqueQrId: `${order._id}-${item.id || item.product || itemIdx}-${qtyIdx}${isComboItem ? `-combo${comboIdx + 1}` : ''}`,
                    displayComboIndex: isComboItem ? comboIdx + 1 : null,
                    totalComboRides: isComboItem ? ridesPerCombo : null
                };
            });
        });

        const isEventOrder = (order.items || []).some(item => {
            const itemName = (item.name || '').toLowerCase();
            return itemName.includes('booking') ||
                itemName.includes('event') ||
                itemName.includes('dining') ||
                itemName.includes('dome') ||
                itemName.includes('suite') ||
                itemName.includes('lounge') ||
                item.stall === 'PartySpace' ||
                item.stall === 'EventSpace' ||
                item.stall === 'Zone' ||
                (item.id && item.id.toString().startsWith('booking-'));
        });

        return {
            ...order,
            tickets: orderTickets,
            isEventOrder
        };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const freeRideCount = groupedOrders.reduce((total, order) => {
        const rewardRides = (order.items || []).filter(item =>
            item.id === 'reward-free-ride' ||
            item.stall === 'Rewards' ||
            (item.name && item.name.toLowerCase().includes('reward'))
        );
        return total + rewardRides.reduce((itemTotal, item) => itemTotal + (item.quantity || 1), 0);
    }, 0);

    // Categorize orders into Rides vs Events
    const categorizedOrders = groupedOrders.reduce((acc, order) => {
        if (order.isEventOrder) {
            acc.events.push(order);
        } else {
            acc.rides.push(order);
        }
        return acc;
    }, { rides: [], events: [] });

    const activeOrders = activeTab === 'rides' ? (categorizedOrders.rides || []) : (categorizedOrders.events || []);

    return (
        <div className="min-h-screen bg-[#F1F3F6] pt-24 pb-12">
            <div className="container mx-auto px-4 max-w-2xl">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link to="/" className="p-2 hover:bg-white rounded-full transition-colors">
                        <ArrowRight className="rotate-180" size={24} />
                    </Link>
                    <h1 className="text-xl font-bold text-charcoal-grey uppercase tracking-tight">My Account</h1>
                </div>

                {/* Free Rides Summary */}
                {freeRideCount > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-8 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2rem] p-6 text-white shadow-xl shadow-indigo-100 flex items-center justify-between overflow-hidden relative group border border-white/20"
                    >
                        <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all" />
                        <div className="relative z-10 flex items-center gap-5">
                            <div className="w-14 h-14 bg-amber-400 rounded-2xl rotate-6 flex items-center justify-center shadow-lg shadow-amber-500/30">
                                <Gift size={28} className="text-white -rotate-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-indigo-100 uppercase tracking-[0.2em] mb-1">Rewards Unlocked</p>
                                <h2 className="text-2xl font-black tracking-tight">{freeRideCount} Free Ride{freeRideCount > 1 ? 's' : ''}</h2>
                                <p className="text-[10px] text-indigo-200 font-bold mt-0.5 italic">Valid for any single ride entry</p>
                            </div>
                        </div>
                        <div className="relative z-10 bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 text-[10px] font-black uppercase tracking-widest shadow-sm">
                            Claimed
                        </div>
                    </motion.div>
                )}

                {/* Status Bar / Subheader */}
                <div className="mb-6">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">Past Orders</p>

                    {/* Tab Switcher - Swiggy Style */}
                    <div className="bg-white p-1.5 rounded-2xl flex gap-1 shadow-sm border border-gray-100">
                        <button
                            onClick={() => setActiveTab('rides')}
                            className={`flex-1 py-3.5 rounded-xl text-sm font-bold transition-all relative ${activeTab === 'rides' ? 'text-white' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {activeTab === 'rides' && (
                                <motion.div layoutId="activeTabBg" className="absolute inset-0 bg-black rounded-xl" />
                            )}
                            <span className="relative z-10">Rides</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('events')}
                            className={`flex-1 py-3.5 rounded-xl text-sm font-bold transition-all relative ${activeTab === 'events' ? 'text-white' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {activeTab === 'events' && (
                                <motion.div layoutId="activeTabBg" className="absolute inset-0 bg-black rounded-xl" />
                            )}
                            <span className="relative z-10">Events</span>
                        </button>
                    </div>
                </div>

                {/* Orders List */}
                <div className="space-y-4">
                    <AnimatePresence mode="wait">
                        {activeOrders.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm"
                            >
                                <Ticket size={48} className="text-gray-200 mx-auto mb-4" />
                                <p className="text-gray-400 font-bold text-sm">No {activeTab} found</p>
                            </motion.div>
                        ) : (
                            activeOrders.map((order) => {
                                const orderDateObj = new Date(order.createdAt);
                                const isExpanded = expandedOrder === order._id;

                                return (
                                    <motion.div
                                        key={order._id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100"
                                    >
                                        {/* Card Header */}
                                        <div className="p-5 flex items-start justify-between border-b border-gray-50">
                                            <div className="flex gap-4">
                                                <div className="w-14 h-14 bg-gray-50 rounded-2xl p-2.5 flex items-center justify-center border border-gray-100 shrink-0 overflow-hidden">
                                                    <img src="/logo.jpeg" alt="E3 Logo" className="w-full h-full object-contain" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-charcoal-grey text-lg leading-tight uppercase tracking-tight">Ethree Food Court</h3>
                                                    <p className="text-xs text-gray-400 font-medium mt-0.5">{user?.location || 'Vijayawada'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase">
                                                <span>Paid</span>
                                                <ShieldCheck size={14} />
                                            </div>
                                        </div>

                                        {/* Item List */}
                                        <div className="p-5 pt-4 space-y-3">
                                            {Object.values((order.items || []).reduce((acc, item) => {
                                                let cleanName = (item.name || '').replace(/\.+$/, '').trim();
                                                if (cleanName.toLowerCase() === 'glass dome') cleanName = 'Dining Dome';
                                                // Skip GST items
                                                if (cleanName.toLowerCase().includes('gst') || item.id === 'tax-gst') {
                                                    return acc;
                                                }
                                                const key = `${cleanName}-${item.price}`;
                                                if (acc[key]) {
                                                    acc[key].quantity += (item.quantity || 1);
                                                    acc[key].originalQuantity += (item.quantity || 1);
                                                } else {
                                                    const displayQty = item.details?.domes ? Number(item.details.domes) : (item.quantity || 1);
                                                    acc[key] = { ...item, name: cleanName, displayQty, originalQuantity: (item.quantity || 1) };
                                                }
                                                return acc;
                                            }, {})).map((item, idx) => (
                                                <div key={idx} className="flex gap-3 text-[13px] items-baseline justify-between w-full">
                                                    <div className="flex gap-3 items-baseline">
                                                        <span className="text-riverside-teal font-bold shrink-0">{item.displayQty} x</span>
                                                        <span className="text-gray-700 font-medium leading-tight">{item.name}</span>
                                                    </div>
                                                    <span className="text-gray-500 font-bold shrink-0">₹{item.price * item.originalQuantity}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Divider */}
                                        <div className="mx-5 border-t border-gray-50"></div>

                                        {/* Order Meta Footer */}
                                        <div className="p-5 flex flex-col gap-4 bg-gray-50/30">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-gray-400">
                                                <div className="flex items-center gap-1.5 uppercase tracking-wider">
                                                    <Calendar size={12} className="text-gray-300" />
                                                    <span className="text-gray-600">
                                                        {orderDateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </span>
                                                    <span className="text-gray-300 mx-1">•</span>
                                                    <Clock size={12} className="text-gray-300" />
                                                    <span className="text-gray-600">
                                                        {orderDateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                                                    </span>
                                                </div>
                                                <div className="bg-white border border-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 ml-auto">
                                                    <span className="tracking-widest uppercase text-[8px] text-gray-400">Total amount including taxes</span>
                                                    <span className="text-charcoal-grey text-sm font-black">₹{(() => {
                                                        const subtotal = (order.items || []).filter(item => {
                                                            const name = (item.name || '').toLowerCase();
                                                            return !name.includes('gst') && item.id !== 'tax-gst';
                                                        }).reduce((acc, item) => acc + Number(item.price) * (item.quantity || 1), 0);
                                                        
                                                        const gstItem = (order.items || []).find(item => (item.name || '').toLowerCase().includes('gst') || item.id === 'tax-gst');
                                                        const gstAmount = gstItem ? Number(gstItem.price) : Math.round(subtotal * 0.09);
                                                        
                                                        return subtotal + gstAmount;
                                                    })()}</span>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setSelectedOrderForInvoice(order)}
                                                    className="flex-1 py-3 text-[10px] font-black text-charcoal-grey border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors uppercase tracking-widest"
                                                >
                                                    View Invoice
                                                </button>
                                                <button
                                                    onClick={() => handleExpand(order._id)}
                                                    className={`flex-[1.5] py-3 text-[10px] font-black rounded-2xl transition-all uppercase tracking-widest ${isExpanded
                                                        ? 'bg-gray-100 text-charcoal-grey'
                                                        : 'bg-riverside-teal text-white shadow-lg shadow-teal-50 hover:bg-teal-600'
                                                        }`}
                                                >
                                                    {isExpanded ? 'Hide' : (activeTab === 'events' ? 'View Details' : 'View Tickets')}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Expanded Tickets Section */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden bg-gray-50/50 border-t border-dashed border-gray-100"
                                                >
                                                    {ticketsLoadingFor === order._id ? (
                                                        <div className="p-8 flex items-center justify-center gap-3 text-gray-400 text-xs font-bold">
                                                            <div className="w-5 h-5 border-2 border-gray-300 border-t-riverside-teal rounded-full animate-spin" />
                                                            Loading tickets...
                                                        </div>
                                                    ) : (() => {
                                                        // Use API tickets if available, else fall back to order.tickets
                                                        const apiTickets = orderTicketsCache[order._id];
                                                        const ticketsToShow = (apiTickets && apiTickets.length > 0) ? apiTickets : order.tickets;

                                                        return (
                                                            <div className="p-5 grid gap-4 grid-cols-1 sm:grid-cols-2">
                                                                {ticketsToShow.map((ticket, tIdx) => {
                                                                    // Normalise fields from API vs local
                                                                    const ticketId = ticket._id || ticket.uniqueQrId || ticket.id || `${order._id}-${tIdx}`;
                                                                    const ticketName = ticket.item_name || ticket.itemName || ticket.name || 'Ticket';
                                                                    const displayName = ticketName.toLowerCase() === 'glass dome' ? 'Dining Dome' : ticketName;
                                                                    const qrCode = ((ticket.code || ticket.uniqueQrId) && ticket.status !== 'inactive') ? (ticket.code || ticket.uniqueQrId) : '';
                                                                    const ticketDetails = ticket.details || ticket.bookingDetails || null;
                                                                    const isDomeTicket = displayName.toLowerCase().includes('dome');
                                                                    const isRideTicket = !isDomeTicket && !displayName.toLowerCase().includes('event') && !displayName.toLowerCase().includes('booking');
                                                                    const expired = ticket.expired || ticket.status === 'used' || isTicketExpired(ticketDetails) || false;
                                                                    const totalPrice = ticket.totalPrice || (ticket.price * (ticket.quantity || 1)) || ticket.price;

                                                                    return (
                                                                        <div key={ticketId + tIdx} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                                                                            <div className="w-28 h-28 shrink-0 bg-white p-2 border rounded-xl flex items-center justify-center overflow-visible">
                                                                                {qrCode || order.isEventOrder ? (
                                                                                     <div className="flex-shrink-0 flex flex-col items-center justify-center h-full">
                                                                                        <div className="relative">
                                                                                            <img
                                                                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=85x85&data=${encodeURIComponent(qrCode || ticket.orderId || order._id)}&margin=2`}
                                                                                                alt="QR Code"
                                                                                                className={`w-[72px] h-[72px] rounded-md ${expired ? 'grayscale' : ''}`}
                                                                                            />
                                                                                            {expired && (
                                                                                                <div className="absolute inset-0 flex items-center justify-center">
                                                                                                    <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-xl rotate-12 shadow-2xl border-2 border-white/20">
                                                                                                        EXPIRED
                                                                                                    </div>
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                        <p className={`text-[8px] font-black uppercase tracking-tight mt-1 text-center ${expired ? 'text-red-400' : 'text-riverside-teal'}`}>
                                                                                            {expired ? 'Expired' : 'Entry QR'}
                                                                                        </p>
                                                                                    </div>
                                                                                ) : (
                                                                                    <Ticket size={24} className="text-gray-300" />
                                                                                )}
                                                                            </div>
                                                                            <div className="min-w-0 flex-grow">
                                                                                <h4 className="font-bold text-charcoal-grey text-xs truncate uppercase tracking-tighter">{displayName}</h4>
                                                                                <div className="flex flex-col gap-1 mt-1">
                                                                                    <p className="text-[10px] font-bold text-gray-400">{totalPrice}</p>
                                                                                    {ticketDetails && (
                                                                                        <div className="space-y-0.5 mt-1 border-t border-gray-100 pt-1">
                                                                                            {ticketDetails.date && (
                                                                                                <div className="flex items-center gap-1.5 text-[9px] font-bold text-sunset-orange">
                                                                                                    <Calendar size={10} />
                                                                                                    {ticketDetails.date.split('-').reverse().join('/')}
                                                                                                </div>
                                                                                            )}
                                                                                            <div className="flex items-center gap-1.5 text-[8px] font-bold text-gray-400 italic">
                                                                                                <Clock size={8} />
                                                                                                Booking Placed: {new Date(ticket.orderDate || ticket.createdAt || order.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                                                                                            </div>
                                                                                            {(ticketDetails.time || ticketDetails.startTime) && (
                                                                                                <div className="flex items-center gap-1.5 text-[9px] font-bold text-riverside-teal">
                                                                                                    <Clock size={10} />
                                                                                                    Slot: {ticketDetails.time || formatTime12h(ticketDetails.startTime)}
                                                                                                    {ticketDetails.duration && <span className="text-gray-400 ml-1">({ticketDetails.duration})</span>}
                                                                                                </div>
                                                                                            )}
                                                                                            {ticketDetails.domes && (
                                                                                                <div className="flex items-center gap-1.5 text-[9px] font-bold text-indigo-500">
                                                                                                    <MapPin size={10} />
                                                                                                    {ticketDetails.domes} Dome{ticketDetails.domes > 1 ? 's' : ''} Reserved
                                                                                                </div>
                                                                                            )}
                                                                                            {ticketDetails.guests && (
                                                                                                <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-500">
                                                                                                    <Hash size={10} />
                                                                                                    {ticketDetails.guests} Expected Guests
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        );
                                                    })()}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* ── Invoice Modal ── */}
            <AnimatePresence>
                {selectedOrderForInvoice && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
                        onClick={() => setSelectedOrderForInvoice(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl max-h-[95vh] flex flex-col"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Invoice Header */}
                            <div className="bg-[#1D2B44] text-white p-8 flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-3 mb-3">
                                        <img src="/logo.jpeg" alt="E3 Logo" className="w-12 h-12 object-contain rounded-lg bg-white p-1" />
                                        <div>
                                            <p className="font-bold text-lg leading-none uppercase">Ethree Food Court</p>
                                        </div>
                                    </div>
                                    <p className="text-gray-400 text-xs text-nowrap">ETHREE FOOD COURT,</p>
                                    <p className="text-gray-400 text-xs">Padmavathi Ghat,</p>
                                    <p className="text-gray-400 text-xs text-nowrap">Opp: Pandit Nehru Main Bus Stand, Krishnalanka, VIJAYAWADA,</p>
                                    <p className="text-gray-400 text-xs">Andhra Pradesh - 520013</p>
                                    <p className="text-gray-400 text-xs mt-1">📞 +91 70369 23456</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-3xl font-black text-white tracking-tight">INVOICE</p>
                                    <p className="text-blue-300 text-xs mt-1">Tax Invoice / Receipt</p>
                                    <button
                                        onClick={() => setSelectedOrderForInvoice(null)}
                                        className="mt-4 p-1.5 bg-white/10 rounded-full hover:bg-white/20 transition"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Invoice Body */}
                            <div className="overflow-y-auto flex-1 p-8 space-y-6">
                                {/* Order Meta */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-gray-50 rounded-2xl p-4">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1">
                                            <Hash size={12} /> Invoice No.
                                        </p>
                                        <p className="font-mono font-bold text-charcoal-grey text-sm break-all">{selectedOrderForInvoice._id}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-2xl p-4">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1">
                                            <Calendar size={12} /> Transaction Date & Time
                                        </p>
                                        <p className="font-bold text-charcoal-grey text-sm">
                                            {new Date(selectedOrderForInvoice.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 rounded-2xl p-4">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1">
                                            <MapPin size={12} /> Venue
                                        </p>
                                        <p className="font-bold text-charcoal-grey text-[11px] leading-tight">
                                            ETHREE FOOD COURT, <br />
                                            Padmavathi Ghat, <br />
                                            Opp: Pandit Nehru Main Bus Stand, Krishnalanka, VIJAYAWADA, <br />
                                            Andhra Pradesh - 520013
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 rounded-2xl p-4">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1 flex items-center gap-1">
                                            <ShieldCheck size={12} /> Status
                                        </p>
                                        <span className="inline-block bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase">
                                            Paid ✓
                                        </span>
                                    </div>
                                </div>

                                {/* Items Table */}
                                <div>
                                    <h3 className="font-bold text-charcoal-grey uppercase text-xs tracking-widest mb-3">Booking Details</h3>
                                    <div className="border border-gray-100 rounded-2xl overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead className="bg-gray-50 text-gray-400 text-xs uppercase tracking-widest">
                                                <tr>
                                                    <th className="text-left p-4 font-bold">#</th>
                                                    <th className="text-left p-4 font-bold">Item</th>
                                                    <th className="text-center p-4 font-bold">Qty</th>
                                                    <th className="text-right p-4 font-bold">Price</th>
                                                    <th className="text-right p-4 font-bold">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {selectedOrderForInvoice.items.filter(item => item.id !== 'tax-gst').map((item, i) => (
                                                    <tr key={i} className="hover:bg-gray-50">
                                                        <td className="p-4 text-gray-400">{i + 1}</td>
                                                        <td className="p-4">
                                                            <p className="font-bold text-charcoal-grey">{item.name.toLowerCase() === 'glass dome' ? 'Dining Dome' : item.name}</p>
                                                            {item.stall && <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{item.stall}</p>}
                                                            {item.details && (item.details.date || item.details.time || item.details.startTime) && (
                                                                <div className="mt-1.5 space-y-0.5 border-t border-gray-50 pt-1.5 flex flex-col gap-1">
                                                                    {item.details.date && (
                                                                        <p className="text-[9px] font-bold text-sunset-orange flex items-center gap-1">
                                                                            <Calendar size={8} /> {item.details.date.split('-').reverse().join('/')}
                                                                        </p>
                                                                    )}
                                                                    <p className="text-[8px] font-bold text-gray-400 italic">
                                                                        <Clock size={8} /> 
                                                                        Booking Placed: {new Date(selectedOrderForInvoice.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })}
                                                                    </p>
                                                                    {(item.details.time || item.details.startTime) && (
                                                                        <p className="text-[9px] font-bold text-riverside-teal flex items-center gap-1">
                                                                            <Clock size={8} /> Slot Timing: {item.details.time || (item.details.startTime ? formatTime12h(item.details.startTime) : '')}
                                                                            {item.details.duration && <span className="text-gray-400 ml-1">({item.details.duration})</span>}
                                                                        </p>
                                                                    )}
                                                                    {item.details.domes && (
                                                                        <p className="text-[9px] font-bold text-sunset-orange flex items-center gap-1">
                                                                            <MapPin size={8} /> {item.details.domes} Dome(s) Reserved
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-center text-gray-600">{item.details?.domes ? item.details.domes : (item.quantity || 1)}</td>
                                                        <td className="p-4 text-right text-gray-600">₹{item.details?.domes ? Math.round(item.price * (item.quantity || 1) / item.details.domes) : item.price}</td>
                                                        <td className="p-4 text-right font-bold text-charcoal-grey">₹{item.price * (item.quantity || 1)}</td>
                                                    </tr>
                                                ))}
                                                {/* Summary Rows */}
                                                <tr className="bg-gray-50/30 border-b border-gray-100">
                                                    <td colSpan="4" className="p-3 text-right text-gray-400 text-[10px] font-bold uppercase tracking-widest">Including all taxes</td>
                                                    <td className="p-3 text-right font-bold text-charcoal-grey">₹{selectedOrderForInvoice.items.find(item => item.id === 'tax-gst')?.price || Math.round(selectedOrderForInvoice.items.filter(item => item.id !== 'tax-gst').reduce((acc, item) => acc + item.price * (item.quantity || 1), 0) * 0.09)}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Total */}
                                <div className="bg-[#1D2B44] text-white rounded-2xl p-5 flex flex-row-reverse justify-between items-center">
                                    <div className="text-right">
                                        <p className="text-xs text-gray-400 uppercase tracking-widest">Total Bill</p>
                                        <p className="text-3xl font-black mt-1">₹{(() => {
                                            const bookingItems = selectedOrderForInvoice.items.filter(item => item.id !== 'tax-gst');
                                            const subtotal = bookingItems.reduce((acc, item) => acc + Number(item.price) * (item.quantity || 1), 0);
                                            const gstItem = selectedOrderForInvoice.items.find(item => item.id === 'tax-gst');
                                            const gstAmount = gstItem ? Number(gstItem.price) : Math.round(subtotal * 0.09);
                                            return subtotal + gstAmount;
                                        })()}</p>
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs text-gray-400">Payment via</p>
                                        <p className="font-bold text-sm mt-0.5">Easebuzz</p>
                                        <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full mt-1 inline-block">Verified</span>
                                    </div>
                                </div>


                                <p className="text-center text-xs text-gray-400 leading-relaxed border-t border-gray-100 pt-4">
                                    Thank you for visiting Ethree Food Court! 🎉 This is a computer-generated invoice and does not require a signature.<br />
                                    © {new Date().getFullYear()} Ethree Food Court. All Rights Reserved.
                                </p>
                            </div>

                            <div className="p-5 border-t border-gray-100 flex gap-3 justify-end">
                                <button
                                    onClick={() => setSelectedOrderForInvoice(null)}
                                    className="px-10 py-4 bg-white border border-gray-200 text-charcoal-grey font-bold rounded-2xl hover:bg-gray-100 transition-all shadow-sm active:scale-95"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
};

export default YourTickets;
