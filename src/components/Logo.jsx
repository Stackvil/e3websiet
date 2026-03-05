import React from 'react';
import { motion } from 'framer-motion';

const Logo = ({ className }) => {
    return (
        <div className={`flex flex-col items-center gap-1 select-none ${className}`}>
            {/* Logo Image */}
            <motion.div
                className="relative w-48 h-20 md:w-64 md:h-24 flex items-center justify-center p-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                <img
                    src="/logo.jpeg"
                    alt="ETHREE Logo"
                    className="w-full h-full object-contain rounded-lg"
                />
            </motion.div>

        </div>
    );
};

export default Logo;
