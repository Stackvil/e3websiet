import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle, ArrowRight, Download, X,
    Ticket, MapPin, Calendar, Hash, ShieldCheck, Award, Clock
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import useStore from '../store/useStore';
import { API_URL } from '../config/api';
import { generateInvoicePDF } from '../utils/invoiceGenerator';
import { isTicketExpired, formatTime12h } from '../utils/timeUtils';

const Success = () => {
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('orderId');
    const { clearCart, addTicket, tickets, closeCart, user } = useStore();
    const [orderData, setOrderData] = useState(null);
    const [bookedItems, setBookedItems] = useState([]);
    const [showInvoice, setShowInvoice] = useState(false);
    const processedRef = useRef(false);

    useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId || processedRef.current) return;
            try {
                const response = await fetch(`${API_URL}/payment/status/${orderId}`);
                const result = await response.json();
                if (result.success) {
                    const order = result.order;
                    setOrderData(order);
                    const items = order.items || [];
                    const existingTickets = tickets.filter(t => t.id.startsWith(orderId) || t.id.includes(orderId));
                    if (existingTickets.length === 0) {
                        const generatedTickets = [];
                        items.filter(item => {
                            const itemName = (item.name || '').toLowerCase();
                            return !itemName.includes('gst') && item.id !== 'tax-gst';
                        }).forEach(item => {
                            const isCombo = item.isCombo || (item.name && item.name.toLowerCase().includes('combo'));
                            const rideCount = item.rideCount || (isCombo ? 5 : 1);

                            for (let i = 0; i < item.quantity; i++) {
                                for (let r = 0; r < rideCount; r++) {
                                    const ticketId = `${orderId}-${generatedTickets.length + 1}`;
                                    const newTicket = {
                                        id: ticketId,
                                        date: order.createdAt || new Date().toISOString(),
                                        items: [{
                                            ...item,
                                            quantity: 1,
                                            displayComboIndex: rideCount > 1 ? r + 1 : null,
                                            totalComboRides: rideCount > 1 ? rideCount : null
                                        }],
                                        total: item.price / rideCount, // Distribute price if it's a combo
                                        userMobile: order.phone
                                    };
                                    addTicket(newTicket);
                                    generatedTickets.push(newTicket);
                                }
                            }
                        });
                        setBookedItems(generatedTickets.flatMap(t => t.items));
                    } else {
                        setBookedItems(existingTickets.flatMap(t => t.items));
                    }
                    processedRef.current = true;
                    clearCart();
                }
            } catch (error) {
                console.error('Error fetching order:', error);
            }
        };
        fetchOrder();
        closeCart();
    }, [orderId, clearCart, addTicket, closeCart]);

    const [showReward, setShowReward] = useState(false);
    const [rewardTriggered, setRewardTriggered] = useState(false);

    useEffect(() => {
        if (orderData && !rewardTriggered) {
            // Determine if the order contains any "rides" (not domes or events)
            const bookingItems = (orderData.items || []).filter(item => item.id !== 'tax-gst');
            const hasRides = bookingItems.some(item => {
                const name = (item.name || '').toLowerCase();
                const stall = item.stall || '';
                const isEvent = (item.id && (item.id.toString().startsWith('event-') || item.id.toString().startsWith('booking-'))) ||
                                name.includes('booking') ||
                                name.includes('event') ||
                                ['Events', 'EventSpace', 'PartySpace', 'Zone'].includes(stall);
                const isDome = name.includes('dome') || stall === 'Dome';
                return !isEvent && !isDome;
            });

            if (Number(orderData.amount) >= 500 && hasRides) {
                setTimeout(() => setShowReward(true), 1500); // Show reward after a short delay
                setRewardTriggered(true);
            }
        }
    }, [orderData, rewardTriggered]);

    if (!orderId) return null;

    const orderDate = orderData?.createdAt
        ? new Date(orderData.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
        : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const allItems = orderData?.items || bookedItems;
    const bookingItems = allItems.filter(item => item.id !== 'tax-gst');
    const gstItem = allItems.find(item => item.id === 'tax-gst');
    
    const subtotal = bookingItems.reduce((acc, item) => acc + Number(item.price) * (item.quantity || 1), 0);
    const gstAmount = gstItem ? Number(gstItem.price) : Math.round(subtotal * 0.09);
    const totalAmount = subtotal + gstAmount;

    const isEventOrder = bookingItems.some(item =>
        (item.id && (item.id.toString().startsWith('event-') || item.id.toString().startsWith('booking-'))) ||
        (item.name && item.name.toLowerCase().includes('booking')) ||
        item.stall === 'Events' || item.stall === 'EventSpace' || item.stall === 'PartySpace' || item.stall === 'Zone'
    );

    const isDomeOrder = bookingItems.some(item =>
        (item.name && item.name.toLowerCase().includes('dome')) ||
        item.stall === 'Dome'
    );

    return (
        <div className="min-h-screen bg-creamy-white flex flex-col items-center justify-center p-6 pt-24">

            {/* ── Main Success Modal ── */}
            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-white rounded-[3rem] shadow-2xl shadow-riverside-teal/10 max-w-md w-full border border-riverside-teal/5 overflow-hidden relative z-10"
            >
                {/* Green Top Section */}
                <div className="bg-[#2ecc71] p-10 text-center text-white">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
                        className="w-16 h-16 bg-white/20 backdrop-blur rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                        <CheckCircle size={36} className="text-white" />
                    </motion.div>
                    <h1 className="text-3xl font-black mb-2 leading-tight">
                        {isDomeOrder 
                            ? 'Congratulations! Your premium dining dome is reserved' 
                            : isEventOrder 
                                ? 'Congratulations! Your event is booked' 
                                : 'Your rides are confirmed!'}
                    </h1>
                    <p className="text-green-50 opacity-90 text-sm font-medium">Check your tickets in your tickets page</p>

                    <div className="mt-6 bg-white/25 rounded-2xl px-5 py-2 inline-block backdrop-blur-sm border border-white/20">
                        <span className="font-mono font-black text-sm tracking-widest">{orderId}</span>
                    </div>
                </div>

                {/* White Bottom Section */}
                <div className="p-8 space-y-4">
                    <Link
                        to="/tickets"
                        className="w-full flex items-center justify-center gap-3 py-5 rounded-2xl bg-[#008080] text-white font-black text-lg hover:bg-teal-700 transition-all shadow-lg shadow-teal-100"
                    >
                        <Ticket size={22} /> See Your Tickets
                    </Link>
                    <Link
                        to="/"
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-gray-100 text-charcoal-grey font-black text-base hover:border-riverside-teal hover:text-riverside-teal transition-all"
                    >
                        Back to Home <ArrowRight size={20} />
                    </Link>

                </div>
            </motion.div>

            {/* ── Reward Points Popup ── */}
            <AnimatePresence>
                {showReward && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed bottom-10 z-[100] max-w-xs w-full px-4"
                    >
                        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-2xl shadow-indigo-200 border border-white/20 relative overflow-hidden group">
                            {/* Decorative background circle */}
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />

                            <button
                                onClick={() => setShowReward(false)}
                                className="absolute top-3 right-3 p-1 hover:bg-white/10 rounded-full transition"
                            >
                                <X size={16} />
                            </button>

                            <div className="relative z-10 flex flex-col items-center text-center">
                                <div className="w-14 h-14 bg-amber-400 rounded-2xl rotate-12 flex items-center justify-center mb-4 shadow-lg shadow-amber-500/30">
                                    <Award size={32} className="text-white -rotate-12" />
                                </div>
                                <h3 className="text-xl font-black mb-1">Congratulations! 🎉</h3>
                                <p className="text-sm font-medium text-indigo-100 mb-4 px-2">
                                    You just earned <span className="text-white font-black">10 Reward Points</span> for your transaction!
                                </p>
                                <Link
                                    to="/profile"
                                    className="bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-md rounded-xl py-2 px-4 text-xs font-bold border border-white/20 cursor-pointer"
                                >
                                    Check your Profile to see balance
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>


        </div>
    );
};

export default Success;
