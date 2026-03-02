import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Utensils, Play, Calendar, User, Ticket, ShoppingCart } from 'lucide-react';
import useStore from '../../store/useStore';

const BottomNav = () => {
    const { user, cart, toggleCart } = useStore();
    const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-50 pb-safe">
            <div className="flex justify-around items-center h-16 px-4">
                <NavLink
                    to="/"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-sunset-orange' : 'text-gray-400'}`}
                >
                    <Home size={22} />
                    <span className="text-[10px] font-bold uppercase tracking-tight">Home</span>
                </NavLink>

                <NavLink
                    to="/dine"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-sunset-orange' : 'text-gray-400'}`}
                >
                    <Utensils size={22} />
                    <span className="text-[10px] font-bold uppercase tracking-tight">Dine</span>
                </NavLink>

                <button
                    onClick={toggleCart}
                    className="flex flex-col items-center gap-1 transition-all text-gray-400 relative"
                >
                    <div className="relative">
                        <ShoppingCart size={22} />
                        {cartItemCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-sunset-orange text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                                {cartItemCount}
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tight">Cart</span>
                </button>

                <NavLink
                    to="/login"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-sunset-orange' : 'text-gray-400'}`}
                >
                    <User size={22} />
                    <span className="text-[10px] font-bold uppercase tracking-tight truncate max-w-[60px]">{user ? (user.name || 'User') : 'Profile'}</span>
                </NavLink>
                {user && (
                    <NavLink
                        to="/tickets"
                        className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-sunset-orange' : 'text-gray-400'}`}
                    >
                        <Ticket size={22} />
                        <span className="text-[10px] font-bold uppercase tracking-tight">Tickets</span>
                    </NavLink>
                )}
            </div>
        </nav>
    );
};

export default BottomNav;
