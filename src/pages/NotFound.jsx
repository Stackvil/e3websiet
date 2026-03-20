import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Rocket, Cookie, Ghost, Utensils, Star } from 'lucide-react';

const NotFound = () => {
    // Animation variants for floating elements
    const floatingVariants = {
        animate: {
            y: [0, -20, 0],
            rotate: [0, 10, -10, 0],
            transition: {
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
            }
        }
    };

    return (
        <div className="min-h-screen bg-creamy-white flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,87,51,0.1),_transparent_70%)] relative overflow-hidden">
            {/* Background Decorative Elements */}
            <motion.div 
                className="absolute top-20 left-[10%] text-sunset-orange/20"
                variants={floatingVariants}
                animate="animate"
            >
                <Rocket size={80} />
            </motion.div>
            <motion.div 
                className="absolute bottom-20 right-[15%] text-riverside-teal/20"
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '1s' }}
            >
                <Cookie size={100} />
            </motion.div>
            <motion.div 
                className="absolute top-[30%] right-[10%] text-amber-400/20"
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '2s' }}
            >
                <Star size={60} />
            </motion.div>
            <motion.div 
                className="absolute bottom-[20%] left-[15%] text-accent-teal/20"
                variants={floatingVariants}
                animate="animate"
                style={{ animationDelay: '1.5s' }}
            >
                <Utensils size={70} />
            </motion.div>

            {/* Main Content */}
            <div className="z-10 text-center max-w-lg">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 100, damping: 10 }}
                >
                    <h1 className="text-[12rem] font-black text-sunset-orange drop-shadow-2xl leading-none select-none">
                        404
                    </h1>
                </motion.div>

                <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <h2 className="text-4xl font-heading font-black text-charcoal-grey mt-4 mb-2 uppercase tracking-tight">
                        Whoops! Mystery Zone!
                    </h2>
                    <p className="text-gray-500 font-bold mb-8 text-lg">
                        Even our roller coasters can't find this page. <br />
                        Let's get you back to the fun! 🎡
                    </p>
                </motion.div>

                <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Link
                        to="/"
                        className="btn-orange text-xl px-12 py-5 rounded-3xl flex items-center justify-center gap-3 shadow-xl shadow-sunset-orange/30 mx-auto"
                    >
                        <Home size={28} />
                        BACK TO HOME
                    </Link>
                </motion.div>
            </div>

            {/* Playful Floating Character */}
            <motion.div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                transition={{ type: "spring", delay: 0.8 }}
            >
                <div className="relative group grayscale hover:grayscale-0 transition-all">
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="p-8"
                    >
                        <Ghost size={120} className="text-gray-200 group-hover:text-sunset-orange transition-colors" />
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default NotFound;
