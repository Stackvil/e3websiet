import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, ArrowRight, User, Info, XCircle, Loader2, PlayCircle, Star, ShieldCheck, ChevronRight, UserPlus, Receipt, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';

// ── Components ──────────────────────────────────────────────────────────────

const ImageSlider = () => {
    const images = [
        "/event%20place.webp",
        "/ai-generated-a-very-large-ferris-wheel-is-seen-free-photo.jpeg", // Placeholder for variety
        "/blur-background-vibrant-ferris-wheel-600nw-2588560711.webp" // Placeholder for variety
    ];

    const [index, setIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % images.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [images.length]);

    const next = () => setIndex((prev) => (prev + 1) % images.length);
    const prev = () => setIndex((prev) => (prev - 1 + images.length) % images.length);

    return (
        <div className="relative group w-full h-full rounded-[2rem] md:rounded-[3rem] overflow-hidden border border-white/10 shadow-3xl bg-black">
            <AnimatePresence mode="wait">
                <motion.img
                    key={index}
                    src={images[index]}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 1.2, ease: "easeInOut" }}
                    className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
            </AnimatePresence>

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] via-transparent to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F1C]/40 via-transparent to-transparent pointer-events-none" />

            {/* Navigation Controls */}
            <div className="absolute inset-0 flex items-center justify-between px-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <button
                    onClick={prev}
                    className="p-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>
                <button
                    onClick={next}
                    className="p-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-colors"
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
                {images.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setIndex(i)}
                        className={`h-1 rounded-full transition-all duration-500 ${i === index ? 'w-8 bg-riverside-teal' : 'w-2 bg-white/20'}`}
                    />
                ))}
            </div>

            {/* Hero Text In-Slider */}
            <div className="absolute bottom-6 md:bottom-12 left-6 md:left-12 right-6 md:right-12 pointer-events-none">
                <div className="flex items-center gap-3 mb-2 md:mb-3">
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(i => <Star key={i} size={8} md:size={10} className="text-riverside-teal fill-riverside-teal" />)}
                    </div>
                    <span className="text-[8px] md:text-[10px] text-riverside-teal font-black uppercase tracking-[0.3em]">Top Rated Attraction</span>
                </div>
                <h3 className="text-xl md:text-3xl font-black tracking-tighter text-white">The Immersive Dome</h3>
                <p className="text-[9px] md:text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-1">Premium Experience • E3 Park</p>
            </div>
        </div>
    );
};

const ShowtimeCard = ({ slot, selected, onSelect }) => {
    const isAvailable = slot.status === 'available';
    const isBooked = slot.status === 'booked' || slot.status === 'full';

    const formatTime = (t) => {
        const [h, m] = t.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
    };

    return (
        <motion.button
            whileHover={isAvailable ? { y: -2, backgroundColor: 'rgba(255,255,255,0.05)' } : {}}
            whileTap={isAvailable ? { scale: 0.98 } : {}}
            onClick={() => isAvailable && onSelect(slot)}
            disabled={!isAvailable}
            className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-300
                ${selected
                    ? 'border-riverside-teal bg-riverside-teal/5 ring-1 ring-riverside-teal/30'
                    : isBooked
                        ? 'border-white/5 opacity-40 cursor-not-allowed grayscale'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/30'}`}
        >
            <span className={`text-sm font-bold ${selected ? 'text-riverside-teal' : 'text-white'}`}>
                {formatTime(slot.startTime)}
            </span>
            <span className="text-[10px] text-gray-400 mt-1 font-medium">
                {isBooked ? 'Full House' : '₹1,500'}
            </span>
        </motion.button>
    );
};

// ── Main Page ────────────────────────────────────────────────────────────────

const DomeBooking = () => {
    const { user } = useStore();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    // States
    const today = new Date().toISOString().split('T')[0];
    const [selectedDate, setSelectedDate] = useState(today);
    const [slots, setSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [guestCount, setGuestCount] = useState('');
    const [bookingName, setBookingName] = useState(user?.name || '');
    const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setTimeout(() => setLoading(false), 800);
    }, []);

    const fetchSlots = useCallback(async (date) => {
        setSlotsLoading(true);
        try {
            const res = await fetch(`${API_URL}/bookings/slots?location=dome&date=${date}`);
            const data = await res.json();
            if (res.ok) setSlots(data.slots || []);
            else throw new Error();
        } catch {
            const mock = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30', '22:00'].map((t, i) => ({
                id: i, startTime: t, status: i % 5 === 0 ? 'booked' : 'available'
            }));
            setSlots(mock);
        } finally { setSlotsLoading(false); }
    }, []);

    useEffect(() => { fetchSlots(selectedDate); setSelectedSlot(null); }, [selectedDate, fetchSlots]);

    const handleBook = async (e) => {
        e.preventDefault();
        if (!user) return navigate('/login');
        if (!selectedSlot) return setError('Please select a show time.');
        if (!guestCount || guestCount < 1) return setError('Please specify number of guests.');

        setIsPaymentProcessing(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/orders/dome/checkout`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    location: 'Dome Theatre',
                    items: [{
                        id: `dome-${Date.now()}`,
                        name: 'Dome Theatre Private Session',
                        price: 1500,
                        quantity: 1,
                        details: {
                            date: selectedDate,
                            time: selectedSlot.startTime,
                            guests: guestCount,
                            guestName: bookingName
                        }
                    }]
                })
            });
            const result = await res.json();
            if (result.success && result.payment_url) {
                window.location.href = result.payment_url;
            } else {
                setError(result.message || 'Unable to process booking. Please try again.');
            }
        } catch (err) {
            setError('System error: Connection timeout. Please check your internet.');
        } finally {
            setIsPaymentProcessing(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-[#0A0F1C] flex items-center justify-center">
            <Loader2 className="text-riverside-teal animate-spin" size={32} />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0A0F1C] text-white pt-24 pb-20 font-sans selection:bg-riverside-teal selection:text-white">
            <div className="container mx-auto px-6 max-w-7xl">

                {/* Header & Slider Grid */}
                <div className="grid lg:grid-cols-[1fr_1fr] gap-12 items-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-8"
                    >
                        <div className="flex items-center gap-2 text-riverside-teal font-black text-[10px] uppercase tracking-[0.3em]">
                            <Star size={14} fill="currentColor" />
                            <span>Professional Entertainment</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-heading font-black tracking-tighter leading-[1.1]">
                            Dome Theatre<br />
                            <span className="text-gray-600">Experience.</span>
                        </h1>
                        <p className="text-gray-400 max-w-xl text-lg leading-relaxed">
                            Step into a world without boundaries. Our 4K spherical projection technology delivers a truly immersive cinematic voyage for your entire group.
                        </p>
                        <div className="flex gap-10">
                            <div>
                                <p className="text-2xl font-black text-white">360°</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Infinity View</p>
                            </div>
                            <div className="w-[1px] h-10 bg-white/10" />
                            <div>
                                <p className="text-2xl font-black text-white">4K</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Visual Clarity</p>
                            </div>
                            <div className="w-[1px] h-10 bg-white/10" />
                            <div>
                                <p className="text-2xl font-black text-white">30</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Guest Limit</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="aspect-square lg:aspect-[4/5] xl:aspect-square"
                    >
                        <ImageSlider />
                    </motion.div>
                </div>

                <div className="grid lg:grid-cols-[1.2fr_1fr] gap-16 items-start">

                    {/* Left: Interactive Controls */}
                    <div className="space-y-10">

                        {/* 1. Select Date */}
                        <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-10 space-y-8">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold flex items-center gap-3">
                                    <Calendar className="text-riverside-teal" size={24} />
                                    1. Choose Booking Date
                                </h3>
                            </div>
                            <input
                                type="date"
                                min={today}
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full bg-[#0F172A] border border-white/10 rounded-2xl px-8 py-5 text-base font-bold outline-none focus:border-riverside-teal focus:ring-1 focus:ring-riverside-teal transition-all cursor-pointer"
                            />
                        </div>

                        {/* 2. Select Show Time */}
                        <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-10 space-y-8">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold flex items-center gap-3">
                                    <Clock className="text-riverside-teal" size={24} />
                                    2. Available Showtimes
                                </h3>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-riverside-teal" />
                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Selected</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-white/10 border border-white/20" />
                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Open</span>
                                    </div>
                                </div>
                            </div>

                            {slotsLoading ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {slots.map(slot => (
                                        <ShowtimeCard
                                            key={slot.startTime}
                                            slot={slot}
                                            selected={selectedSlot?.startTime === slot.startTime}
                                            onSelect={setSelectedSlot}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Location Badge */}
                        <div className="flex gap-6 p-8 rounded-[2.5rem] bg-white/[0.01] border border-white/5 items-center">
                            <div className="w-14 h-14 rounded-2xl bg-riverside-teal/10 flex items-center justify-center shrink-0">
                                <MapPin className="text-riverside-teal" size={24} />
                            </div>
                            <div>
                                <h4 className="text-base font-bold text-white mb-1">Central Plaza Station • Level 1</h4>
                                <p className="text-xs text-gray-500 font-medium">Please present your digital pass at the entrance gate 10 minutes prior.</p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Summary & Checkout */}
                    <div className="lg:sticky lg:top-32">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/[0.03] border border-white/10 rounded-[3rem] p-10 xl:p-14 space-y-10 shadow-3xl relative overflow-hidden"
                        >
                            <h3 className="text-2xl font-black border-b border-white/5 pb-6 italic">Secure Booking</h3>

                            <form onSubmit={handleBook} className="space-y-8">
                                <div className="space-y-6">
                                    <div className="group">
                                        <label className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] pl-2 mb-3 block">Guest Name</label>
                                        <div className="relative">
                                            <User className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-riverside-teal transition-colors" size={18} />
                                            <input
                                                required
                                                type="text"
                                                value={bookingName}
                                                onChange={(e) => setBookingName(e.target.value)}
                                                placeholder="Enter Ticket Holder Name"
                                                className="w-full bg-white/[0.04] border border-white/10 rounded-2xl pl-16 pr-6 py-5 text-sm font-bold focus:border-riverside-teal/50 outline-none transition-all placeholder:text-gray-800"
                                            />
                                        </div>
                                    </div>

                                    <div className="group">
                                        <label className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] pl-2 mb-3 block">Total Guests</label>
                                        <div className="relative">
                                            <UserPlus className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-riverside-teal transition-colors" size={18} />
                                            <input
                                                required
                                                type="number"
                                                min="1"
                                                max="30"
                                                value={guestCount}
                                                onChange={(e) => setGuestCount(e.target.value)}
                                                placeholder="1 - 30 Persons"
                                                className="w-full bg-white/[0.04] border border-white/10 rounded-2xl pl-16 pr-6 py-5 text-sm font-bold focus:border-riverside-teal/50 outline-none transition-all placeholder:text-gray-800"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6 pt-4">
                                    <div className="p-8 rounded-[2rem] bg-black/40 border border-white/5 space-y-4">
                                        <div className="flex justify-between items-center text-sm font-bold">
                                            <span className="text-gray-500 uppercase tracking-widest text-[10px]">Session</span>
                                            <span className="text-white">
                                                {selectedSlot ? `${selectedSlot.startTime} Show` : '---'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm font-bold">
                                            <span className="text-gray-500 uppercase tracking-widest text-[10px]">Access Fee</span>
                                            <span className="text-white">₹1,500.00</span>
                                        </div>
                                        <div className="h-[1px] bg-white/5 my-2" />
                                        <div className="flex justify-between items-baseline pt-2">
                                            <span className="text-sm font-black uppercase tracking-tighter italic">Total</span>
                                            <span className="text-4xl font-black text-riverside-teal tracking-tighter">₹1,500</span>
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="px-6 py-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold italic text-center uppercase tracking-widest">
                                            {error}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={!selectedSlot || isPaymentProcessing}
                                        className={`w-full py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-4 transition-all duration-500
                                            ${selectedSlot && !isPaymentProcessing
                                                ? 'bg-riverside-teal text-white shadow-xl hover:bg-emerald-400 hover:scale-[1.02] active:scale-[0.98]'
                                                : 'bg-white/5 text-gray-700 cursor-not-allowed border border-white/5'}`}
                                    >
                                        {isPaymentProcessing ? (
                                            <Loader2 className="animate-spin" size={24} />
                                        ) : (
                                            <>
                                                <span>Confirm Pass</span>
                                                <ChevronRight size={20} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>

                        {/* Professional Guidelines */}
                        <div className="mt-10 px-4 flex gap-6 items-start">
                            <ShieldCheck className="text-riverside-teal shrink-0 mt-1" size={24} />
                            <p className="text-[11px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed">
                                Tickets are <span className="text-white">non-transferable</span>. Please ensure you have your digital confirmation ready for rapid scanning.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default DomeBooking;
