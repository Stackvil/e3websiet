import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import useStore from '../store/useStore';
import { API_URL } from '../config/api';
import AuthComponent from './auth/AuthComponent';

const Cart = () => {
    const { cart, isCartOpen, toggleCart, removeFromCart, updateQuantity, clearCart, user, setUser } = useStore();
    const [isPaymentOpen, setIsPaymentOpen] = useState(false); // Kept for logic compatibility but unused for modal
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [payError, setPayError] = useState('');


    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const gstAmount = Math.round(subtotal * 0.09);
    const totalPrice = subtotal + gstAmount;
    const [isProcessing, setIsProcessing] = useState(false);

    const initiatePayment = async (overrideUser = null) => {
        setIsProcessing(true);
        setPayError('');
        const currentUser = overrideUser || user;
        const token = localStorage.getItem('token');

        // Decode location from JWT token (set during verify-otp)
        let location = 'E3';
        try {
            if (token) {
                const payload = JSON.parse(atob(token.split('.')[1]));
                location = (payload.type || 'E3').toUpperCase();
            }
        } catch (_) { /* use default E3 */ }

        // Prepare items with GST as a line item
        const checkoutItems = [
            ...cart.map(item => ({
                id: String(item._id || item.id),
                name: item.name,
                price: item.price,
                quantity: item.quantity || 1,
                details: item.details
            })),
            {
                id: 'tax-gst',
                name: 'GST (9%)',
                price: gstAmount,
                quantity: 1,
                stall: 'Tax'
            }
        ];

        try {
            const response = await fetch(`${API_URL}/orders/${location.toLowerCase()}/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    location,
                    items: checkoutItems
                }),
            });

            if (response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setUser(null);
                setShowAuthModal(true);
                setPayError('Session expired. Please log in again.');
                setIsProcessing(false);
                return;
            }

            let result;
            try {
                result = await response.json();
            } catch {
                setPayError('Server error. Please try again.');
                setIsProcessing(false);
                return;
            }

            if (result.success || result.payment_url) {
                window.location.href = result.payment_url;
            } else {
                setPayError(result.message || 'Payment initiation failed. Please try again.');
                setIsProcessing(false);
            }
        } catch (error) {
            console.error('Payment Error:', error);
            setPayError('Network error. Please check your connection.');
            setIsProcessing(false);
        }
    };

    const handlePayClick = () => {
        if (cart.length === 0) return;

        if (user) {
            initiatePayment();
        } else {
            setShowAuthModal(true);
        }
    };

    const handleAuthSuccess = (userData) => {
        setUser(userData);
        setShowAuthModal(false);
        initiatePayment(userData);
    };

    return (
        <>
            <AnimatePresence>
                {isCartOpen && (
                    <div className="fixed inset-0 z-[100] overflow-hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={toggleCart}
                            className="absolute inset-0 bg-charcoal-grey/60 backdrop-blur-sm"
                        />

                        <div className="absolute inset-y-0 right-0 max-w-full flex">
                            <motion.div
                                initial={{ x: '100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="w-screen max-w-md"
                            >
                                <div className="h-full flex flex-col bg-white shadow-2xl relative">
                                    {/* Header */}
                                    <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-creamy-white">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-sunset-orange rounded-2xl flex items-center justify-center text-white">
                                                <ShoppingBag size={24} />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-heading font-bold">Your Order</h2>
                                                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{cart.length} Rides Selected</p>
                                            </div>
                                        </div>
                                        <button onClick={toggleCart} className="p-2 hover:bg-gray-200 rounded-xl transition-all">
                                            <X size={24} />
                                        </button>
                                    </div>

                                    {/* Items */}
                                    <div className="flex-grow overflow-y-auto p-8 space-y-8 no-scrollbar">
                                        {cart.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                                                <ShoppingBag size={80} className="mb-6" />
                                                <p className="text-xl font-bold uppercase tracking-tighter">Your cart is empty</p>
                                                <Link
                                                    to="/"
                                                    onClick={toggleCart}
                                                    className="mt-6 text-sunset-orange font-bold underline"
                                                >
                                                    Browse Rides
                                                </Link>
                                            </div>
                                        ) : (
                                            cart.map((item) => (
                                                <div key={item.id} className="flex gap-6 group">
                                                    <div className="w-24 h-24 rounded-2xl overflow-hidden border border-gray-100 shrink-0">
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div className="flex-grow flex flex-col justify-between">
                                                        <div>
                                                            <div className="flex justify-between items-start">
                                                                <h3 className="font-bold text-lg leading-tight">{item.name}</h3>
                                                                <button onClick={() => removeFromCart(item.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                            <p className="text-xs text-riverside-teal font-bold uppercase tracking-widest mt-1">
                                                                {item.stall} {item.isCombo && `• Any ${item.rideCount} Rides`}
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                            <span className="font-heading font-bold text-sunset-orange">₹{item.price}</span>
                                                            <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-1 border border-gray-100">
                                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 hover:bg-white rounded-lg transition-all shadow-sm">
                                                                    <Minus size={14} />
                                                                </button>
                                                                <span className="font-bold w-4 text-center text-sm">{item.quantity}</span>
                                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-white rounded-lg transition-all shadow-sm">
                                                                    <Plus size={14} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    {/* Footer */}
                                    {cart.length > 0 && (
                                        <div className="p-8 bg-creamy-white border-t border-gray-100 space-y-4">
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Subtotal</span>
                                                    <span className="font-bold text-charcoal-grey">₹{subtotal}</span>
                                                </div>
                                                <div className="flex justify-between items-end pt-2 border-t border-gray-100">
                                                    <div className="flex flex-col">
                                                        <span className="text-gray-400 font-bold uppercase tracking-widest text-xs">Total Amount</span>
                                                        <span className="text-[10px] text-gray-400 font-medium italic mt-0.5">(Inclusive of all taxes)</span>
                                                    </div>
                                                    <span className="text-3xl font-heading font-bold text-charcoal-grey">₹{totalPrice}</span>
                                                </div>
                                            </div>

                                            {payError && (
                                                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-medium">
                                                    ⚠️ {payError}
                                                </div>
                                            )}

                                            <button
                                                onClick={handlePayClick}
                                                disabled={isProcessing}
                                                className="w-full btn-orange py-5 rounded-[2rem] text-lg flex items-center justify-center gap-4 shadow-xl shadow-sunset-orange/20 disabled:opacity-50"
                                            >
                                                {isProcessing ? 'Processing...' : 'Pay'} <ArrowRight size={20} />
                                            </button>

                                            <button
                                                onClick={clearCart}
                                                className="w-full text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-red-500 transition-all"
                                            >
                                                Clear Selection
                                            </button>
                                        </div>
                                    )}

                                    {/* Auth Prompt Overlay (Login/Register) */}
                                    <AnimatePresence>
                                        {showAuthModal && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="absolute inset-0 bg-white/90 backdrop-blur-md z-50 flex items-center justify-center p-8"
                                            >
                                                <AuthComponent
                                                    onClose={() => setShowAuthModal(false)}
                                                    onSuccess={handleAuthSuccess}
                                                />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Cart;
