import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Play, Zap, Utensils, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import useStore from '../store/useStore';
import { API_URL } from '../config/api';

import RideCard from '../components/RideCard';
import RideSkeleton from '../components/RideSkeleton';
// import Sponsors from '../components/Sponsors';
import localProducts from '../data/products.json';

const Home = () => {
    const { addToCart, toggleCart, rideItems, setRideItems } = useStore();
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);



    useEffect(() => {
        const fetchActivities = async () => {
            if (rideItems && rideItems.length > 0) {
                setActivities(rideItems);
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            let data = [];
            try {
                const res = await fetch(`${API_URL}/e3/rides?all=true`);
                if (!res.ok) throw new Error('API Failed');
                data = await res.json();
                setRideItems(data);
            } catch (err) {
                console.warn("Failed to fetch E3 rides from API, using local data", err);
                data = localProducts.filter(item => item.category === 'play');
            }

            if (data) {
                setActivities(data);
            }
            setIsLoading(false);
        };
        fetchActivities();
    }, [rideItems, setRideItems]);

    const philosophy = [
        { title: 'Eat', icon: <Utensils className="text-white" size={32} />, color: 'bg-sunset-orange', desc: 'A Gastronomic journey through the best stalls in Vijayawada.' },
        { title: 'Enjoy', icon: <Zap className="text-white" size={32} />, color: 'bg-riverside-teal', desc: 'Soak in the refreshing breeze on the banks of the Krishna River.' },
        { title: 'Entertain', icon: <Play className="text-white" size={32} />, color: 'bg-charcoal-grey', desc: 'Thriller zones for kids and high-energy gaming for the youth.' },
    ];

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="relative h-auto bg-charcoal-grey">
                {/* Parallax Background Placeholder */}
                <div
                    className="absolute inset-0 z-0 bg-fixed bg-cover bg-center opacity-60"
                    style={{ backgroundImage: 'url("/ai-generated-a-very-large-ferris-wheel-is-seen-free-photo.jpeg")' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-grey to-transparent z-10" />

                <div className="relative z-20 container mx-auto flex flex-col px-6 pt-6 pb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="w-full text-center mb-6"
                    >
                        <h1 className="text-2xl md:text-3xl font-heading font-black text-white mb-2 leading-tight uppercase tracking-tight">
                            Let the fun Begin -- <span className="text-sunset-orange">Start Booking Now</span>
                        </h1>
                        <p className="text-slate-300 text-sm font-medium">Select your favourite ride to book instantly and claim your points</p>
                    </motion.div>

                    <div className="w-full">
                        {/* Changed grid-cols-3 to grid-cols-2 for better mobile layout */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                            {isLoading ? (
                                // Show 12 skeletons while loading (enough to fill a few rows on most screens)
                                [...Array(12)].map((_, i) => (
                                    <RideSkeleton key={i} />
                                ))
                            ) : (
                                activities.map((ride, index) => (
                                    <motion.div
                                        key={ride._id || ride.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <RideCard ride={ride} />
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Philosophy Section - The 3 E's */}
            <section className="py-16 container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl mb-4 font-heading">The <span className="text-sunset-orange">3 E's</span> Philosophy</h2>
                    <div className="w-20 h-1 bg-riverside-teal mx-auto" />
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {philosophy.map((item, i) => (
                        <motion.div
                            key={item.title}
                            whileHover={{ y: -8 }}
                            className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 text-center flex flex-col items-center hover:shadow-xl transition-shadow duration-300"
                        >
                            <div className={`${item.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg`}>
                                {React.cloneElement(item.icon, { size: 28 })}
                            </div>
                            <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                            <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-2 rounded-lg w-full">{item.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Sponsors Section */}
            {/* <Sponsors /> */}

            {/* Riverside Section - Parallax style background */}
            <section className="relative py-16 overflow-hidden flex items-center text-white">
                <div
                    className="absolute inset-0 z-0 bg-fixed bg-cover bg-center brightness-75 transition-all duration-700 hover:scale-105"
                    style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544648151-50e50257077e?auto=format&fit=crop&w=1600&q=80")' }}
                />
                <div className="absolute inset-0 bg-riverside-teal/40 z-10" />

                <div className="relative z-20 container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-2xl md:text-4xl font-heading font-bold mb-8">Scenic Riverside Experience</h2>
                        <p className="text-lg leading-relaxed mb-10 opacity-90">
                            Ethree Food Court is widely recognized for its scenic location on the banks of the Krishna River. It features a casual, trendy, and contemporary atmosphere with mostly open-air seating, offering a refreshing breeze and picturesque views, especially after sunset.
                        </p>
                        <a
                            href="https://www.google.com/maps/place/Ethree/@16.5069905,80.6153581,17z/data=!3m1!4b1!4m6!3m5!1s0x3a35f16664688a5b:0xf7ddbb831382e27b!8m2!3d16.5069905!4d80.6153581!16s%2Fg%2F11hdjzzg1w?entry=tts&g_ep=EgoyMDI2MDIwNC4wIPu8ASoASAFQAw%3D%3D&skid=ddb4bfa4-69ab-464d-af82-d1c84200f531"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block border-2 border-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-riverside-teal transition-all"
                        >
                            View Map & Directions
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
