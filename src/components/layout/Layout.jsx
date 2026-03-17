import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingCart, MapPin, Clock, Info, Ticket, Facebook, Instagram, Youtube, Twitter, UserRound, Phone, Mail, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Cart from '../Cart';
import Logo from '../Logo';
import useStore from '../../store/useStore';
import LegalModal from '../../pages/LegalModal';

const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
};

const getAvatarColor = (name) => {
    const colors = ['#F87171', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#F472B6', '#818CF8', '#2DD4BF', '#FB923C'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
};

const Header = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const { user, cart, toggleCart } = useStore();
    const displayName = user ? (user.role === 'admin' ? 'Admin' : (user.name || 'User')) : null;
    const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Dine', path: '/dine' },
        { name: 'Event Booking', path: '/events' },
        { name: 'Dome Booking', path: '/dome-booking' },
        ...(user ? [{ name: 'Your Tickets', path: '/tickets' }] : []),
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <header className="sticky top-0 z-50 bg-black py-1 px-6 border-b border-white/10">
            <div className="container mx-auto flex justify-between items-center max-w-7xl">
                <Link to="/" className="flex items-center gap-2">
                    <Logo className="scale-90 md:scale-110" />
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex gap-8 items-center">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`font-semibold transition-all duration-300 hover:scale-105 inline-block relative group ${location.pathname === link.path ? 'text-sunset-orange' : 'text-white/80 hover:text-white'
                                }`}
                        >
                            {link.name}
                            <span className={`absolute -bottom-1 left-0 w-0 h-0.5 bg-sunset-orange transition-all duration-300 group-hover:w-full ${location.pathname === link.path ? 'w-full' : ''}`}></span>
                        </Link>
                    ))}
                    <Link to={user ? (user.role === 'admin' ? '/admin' : '/profile') : '/login'} className={`font-semibold transition-all duration-300 hover:scale-105 ${user ? '' : 'text-white/80 hover:text-white'}`}>
                        {user ? (
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="w-10 h-10 rounded-full flex items-center justify-center bg-[#1D2B44] text-white shadow-md border-2 border-white relative group transition-all duration-300 pointer-events-auto overflow-hidden"
                                title={displayName}
                            >
                                <img
                                    src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${user.avatar_seed || user.email || user.mobile}`}
                                    alt="Avatar"
                                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                />
                            </motion.div>
                        ) : 'Login'}
                    </Link>

                    {/* Cart Button */}
                    <button
                        onClick={toggleCart}
                        className="relative p-2.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 transition-all active:scale-90 group"
                    >
                        <ShoppingCart size={22} className="text-white group-hover:text-sunset-orange transition-colors" />
                        {cartItemCount > 0 && (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="absolute -top-1 -right-1 bg-sunset-orange text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-black"
                            >
                                {cartItemCount}
                            </motion.span>
                        )}
                    </button>
                    {location.pathname !== '/' && (
                        <Link to="/" className="btn-orange flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-lg hover:shadow-orange-500/30">
                            Book Ride <Ticket size={18} />
                        </Link>
                    )}

                    {/* Ethree Food Court Logo at the end */}
                    <div className="hidden md:flex flex-col items-center gap-1 pl-4 border-l border-white/10 ml-2">
                        <img
                            src="/jaan logo.jpeg"
                            alt="Jaan Entertainment Logo"
                            className="h-20 w-auto object-contain rounded-md"
                        />
                        <p className="text-[10px] uppercase tracking-widest font-bold text-white/40">
                            powered by <span className="text-white">Jaan Entertainment Pvt Ltd</span>
                        </p>
                    </div>
                </nav>

                {/* Mobile Actions */}
                <div className="flex items-center gap-4 md:hidden">
                    <button
                        onClick={toggleCart}
                        className="relative p-2 text-white"
                    >
                        <ShoppingCart size={24} />
                        {cartItemCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-sunset-orange text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-black">
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                    <button className="text-white" onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-black overflow-hidden border-t border-white/10"
                    >
                        <div className="flex flex-col p-6 gap-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    onClick={() => setIsOpen(false)}
                                    className={`text-lg font-semibold ${location.pathname === link.path ? 'text-sunset-orange' : 'text-white/80 hover:text-white'}`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <Link to={user ? (user.role === 'admin' ? '/admin' : '/profile') : '/login'} onClick={() => setIsOpen(false)} className="text-lg font-semibold flex items-center gap-3 text-charcoal-grey">
                                {user && (
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center bg-[#1D2B44] text-white overflow-hidden border border-white/20"
                                    >
                                        <img
                                            src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${user.avatar_seed || user.email || user.mobile}`}
                                            alt="Avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}
                                {user ? (user.role === 'admin' ? 'Admin' : (user.name || 'User')) : 'Login'}
                            </Link>
                            {location.pathname !== '/' && (
                                <Link to="/" onClick={() => setIsOpen(false)} className="btn-orange text-center">
                                    Book Ride
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header >
    );
};

const FooterInfoBar = ({ isAdmin }) => {
    return (
        <div className={`fixed bottom-0 bg-charcoal-grey text-white py-2 px-6 z-40 text-xs md:text-sm transition-all duration-300 ${isAdmin ? 'md:left-64 md:right-0' : 'left-0 w-full'
            }`}>
            <div className="container mx-auto flex justify-center md:justify-between items-center flex-wrap gap-4">
                {/* <div className="flex items-center gap-2"> */}
                {/* <Info size={14} className="text-sunset-orange" /> */}
                {/* <span>Parking: <span className="font-bold">₹30</span></span> */}
                {/* </div> */}
                <a href="https://www.google.com/maps/place/Ethree/@16.5069905,80.6153581,17z/data=!3m1!4b1!4m6!3m5!1s0x3a35f16664688a5b:0xf7ddbb831382e27b!8m2!3d16.5069905!4d80.6153581!16s%2Fg%2F11hdjzzg1w?entry=tts&g_ep=EgoyMDI2MDIwNC4wIPu8ASoASAFQAw%3D%3D&skid=ddb4bfa4-69ab-464d-af82-d1c84200f531" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline hover:text-riverside-teal transition-colors">
                    <MapPin size={14} className="text-riverside-teal" />
                    <span>Location: <span className="font-bold">ETHREE FOOD COURT, Padmavathi Ghat, Opp: Pandit Nehru Main Bus Stand, Krishnalanka, VIJAYAWADA - 520 013, Andhra Pradesh</span></span>
                </a>
                <div className="flex items-center gap-2">
                    <Clock size={14} className="text-green-400" />
                    <span>Status: <span className="font-bold uppercase">Open Now</span> until 12 AM</span>
                </div>
            </div>
        </div>
    );
};


const Layout = ({ children }) => {
    const location = useLocation();
    const { user } = useStore();
    const [showDevContact, setShowDevContact] = useState(false);
    const isAdmin = location.pathname.startsWith('/admin');
    const [legalDoc, setLegalDoc] = useState(null);

    return (
        <div className="flex flex-col min-h-screen">
            {(!user || user.role !== 'employee') && !isAdmin ? <Header /> : null}
            <main className={`flex-grow ${user?.role === 'employee' || isAdmin ? 'pb-0' : 'pb-12'}`}>
                {children}
            </main>
            {(!user || user.role !== 'employee') && !isAdmin ? (
                <footer className={`bg-white border-t border-gray-100 pt-16 pb-16 md:pb-24 px-6 mt-auto transition-all duration-300 ${isAdmin ? 'md:ml-64' : ''}`}>
                    <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                        <div className="lg:col-span-2">
                            <Link to="/" className="inline-block mb-8 group">
                                <Logo className="scale-90 origin-left transition-transform group-hover:scale-95" />
                            </Link>
                            <p className="text-gray-500 max-w-sm leading-relaxed text-sm font-medium">
                                Eat, Enjoy and Entertain - Vijayawada's premier open-air family hub on the banks of River Krishna . Experience the ultimate outdoor experience.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-bold mb-8 uppercase text-sunset-orange text-[10px] tracking-[0.2em]">Connect</h3>
                            <ul className="space-y-5 font-bold text-sm text-charcoal-grey">
                                <li className="flex items-center gap-3 group cursor-default transition-colors hover:text-sunset-orange">
                                    <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-sunset-orange group-hover:bg-sunset-orange group-hover:text-white transition-all">
                                        <Phone size={14} />
                                    </div>
                                    +91 70369 23456
                                </li>
                                <li>
                                    <a 
                                        href="https://www.google.com/maps/place/Ethree/@16.5069905,80.6153581,17z/data=!3m1!4b1!4m6!3m5!1s0x3a35f16664688a5b:0xf7ddbb831382e27b!8m2!3d16.5069905!4d80.6153581!16s%2Fg%2F11hdjzzg1w?entry=tts&g_ep=EgoyMDI2MDIwNC4wIPu8ASoASAFQAw%3D%3D&skid=ddb4bfa4-69ab-464d-af82-d1c84200f531" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="flex items-start gap-3 group transition-colors hover:text-riverside-teal text-left max-w-sm"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-riverside-teal group-hover:bg-riverside-teal group-hover:text-white transition-all shrink-0 mt-0.5">
                                            <MapPin size={14} />
                                        </div>
                                        <span className="flex-1 text-sm leading-relaxed text-charcoal-grey">
                                            ETHREE FOOD COURT, Padmavathi Ghat, <br />
                                            Opp: Pandit Nehru Main Bus Stand, <br />
                                            Krishnalanka, VIJAYAWADA, <br />
                                            Andhra Pradesh - 520013
                                        </span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-bold mb-8 uppercase text-riverside-teal text-[10px] tracking-[0.2em]">Follow</h3>
                            <div className="flex gap-4">
                                {[
                                    { Icon: Facebook, link: 'https://www.facebook.com/ethree.in', color: 'hover:text-white hover:bg-[#1877F2] hover:border-transparent' },
                                    { Icon: Instagram, link: 'https://www.instagram.com/ethree_e3', color: 'hover:text-white hover:bg-gradient-to-tr from-[#FFB700] via-[#FF0069] to-[#7638FF] hover:border-transparent' },
                                    { Icon: Youtube, link: 'https://www.youtube.com/@Ethreevja', color: 'hover:text-white hover:bg-[#FF0000] hover:border-transparent' }
                                ].map(({ Icon, link, color }, i) => (
                                    <a
                                        key={i}
                                        href={link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`w-11 h-11 border border-gray-200 rounded-xl flex items-center justify-center text-gray-400 transition-all duration-300 cursor-pointer transform hover:scale-110 hover:-rotate-6 bg-white hover:shadow-lg ${color}`}
                                    >
                                        <Icon size={20} />
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Copyright Bar */}
                    <div className="container mx-auto mt-16 pt-8 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-8">
                        <div className="flex flex-col gap-2 items-center sm:items-start text-center sm:text-left">
                            <p className="text-gray-400 text-[11px] font-medium">
                                © {new Date().getFullYear()} <span className="font-black text-charcoal-grey">Ethree Food Court</span> Powered by Jaan Entertainment Pvt Ltd
                            </p>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2">
                                <span
                                    className="relative flex items-center gap-2 px-3 py-1 bg-gray-50 border border-gray-100 rounded-full hover:bg-white hover:border-sunset-orange/30 group transition-all duration-300"
                                    onMouseEnter={() => setShowDevContact(true)}
                                    onMouseLeave={() => setShowDevContact(false)}
                                >
                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-nowrap">Developed by</span>
                                    <span className="text-[11px] font-black text-gray-600 group-hover:text-sunset-orange transition-colors cursor-default text-nowrap">Stackvil Technologies Pvt Ltd</span>

                                    <AnimatePresence>
                                        {showDevContact && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 min-w-[220px] z-[100]"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <div className="flex flex-col gap-3">
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1 text-center">Contact Developer</p>
                                                    <a
                                                        href="https://wa.me/918919079058"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="flex items-center gap-3 p-3 rounded-xl bg-green-50 text-green-600 hover:bg-green-600 hover:text-white transition-all duration-300 group/link text-left"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center group-hover/link:bg-white/20 transition-colors">
                                                            <Phone size={16} />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-xs font-bold leading-tight">WhatsApp</span>
                                                            <span className="text-[10px] opacity-70">89190 79058</span>
                                                        </div>
                                                    </a>
                                                    <a
                                                        href="https://www.stackvil.com/"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300 group/link text-left"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center group-hover/link:bg-white/20 transition-colors">
                                                            <Globe size={16} />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-xs font-bold leading-tight">Website</span>
                                                            <span className="text-[10px] opacity-70">stackvil.com</span>
                                                        </div>
                                                    </a>
                                                </div>
                                                {/* Arrow */}
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-8 border-transparent border-t-white" />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </span>
                            </div>
                            <p className="text-gray-400 text-[10px] font-medium italic opacity-80 mt-4">
                                * All bookings and purchases are final. We maintain a strict no-refund and no-return policy once a service has been booked or food has been served.
                            </p>
                        </div>
                        <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <button onClick={() => setLegalDoc('privacy')} className="hover:text-sunset-orange transition-colors">Privacy</button>
                            <button onClick={() => setLegalDoc('terms')} className="hover:text-sunset-orange transition-colors text-nowrap">Terms & Conditions</button>
                            <button onClick={() => setLegalDoc('about')} className="hover:text-sunset-orange transition-colors">About</button>
                        </div>
                    </div>
                </footer>
            ) : null}
            {(!user || user.role !== 'employee') && !isAdmin ? <Cart /> : null}
            {(!user || user.role !== 'employee') && !isAdmin ? (
                <div className="hidden md:block">
                    <FooterInfoBar isAdmin={isAdmin} />
                </div>
            ) : null}
            {legalDoc && <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />}
        </div>
    );
};

export default Layout;
