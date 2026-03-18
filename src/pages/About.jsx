import React from 'react';
import { motion } from 'framer-motion';
import { Building, Store, Users } from 'lucide-react';
import SEO from '../components/SEO';

const FadeIn = ({ children, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay, ease: "easeOut" }}
    >
        {children}
    </motion.div>
);

const SectionCard = ({ icon: Icon, title, children, className = "" }) => (
    <div className={`bg-white p-4 md:p-5 rounded-2xl border border-gray-100 shadow-sm transition-transform hover:-translate-y-0.5 ${className}`}>
        <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-riverside-teal/10 rounded-lg flex items-center justify-center text-riverside-teal">
                <Icon size={18} />
            </div>
            <h3 className="text-base font-bold font-heading text-charcoal-grey">{title}</h3>
        </div>
        <div className="text-sm text-gray-600 leading-relaxed space-y-2">
            {children}
        </div>
    </div>
);

const About = () => {
    return (
        <>
        <SEO title="About Us - Ethree Food Court" description="Learn about Ethree's journey, our founder's vision, and what makes us a premier destination for food and entertainment." url="https://ethree.in/about" />
        <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl min-h-screen">
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-5xl font-black font-heading text-charcoal-grey">About Us</h1>
                <div className="w-20 h-1 bg-riverside-teal mx-auto mt-6" />
            </div>
            
            <div className="space-y-6">
                <FadeIn delay={0.1}>
                    <div className="text-center mb-10">
                        <span className="text-sunset-orange font-bold uppercase tracking-[0.2em] text-xs mb-2 block">Our Story</span>
                        <h2 className="text-2xl md:text-4xl font-black font-heading text-charcoal-grey mb-4">
                            Eat. Enjoy. <span className="text-riverside-teal">Entertain.</span>
                        </h2>
                        <p className="text-base text-gray-500 max-w-2xl mx-auto leading-relaxed">
                            Ethree is a premier Food Court and Play Zone bringing families together through diverse cuisines and recreation under one roof.
                        </p>
                    </div>
                </FadeIn>

                <FadeIn delay={0.2}>
                    <SectionCard icon={Building} title="Founder's Vision">
                        <p className="text-base italic border-l-4 border-riverside-teal pl-6 py-2 bg-gray-50/50 rounded-r-lg">
                            "We designed an ample space for all cuisines and play zone activities to suit all ages and promote local talent."
                        </p>
                        <div className="flex items-center gap-4 mt-6">
                            <img
                                src="/jaynarayana profile.jpeg"
                                alt="Jayanarayana Kureti"
                                className="w-20 h-20 rounded-full object-cover object-top border-2 border-riverside-teal/20"
                            />
                            <div>
                                <p className="text-sm font-bold text-charcoal-grey">Jayanarayana Kureti</p>
                                <p className="text-xs text-gray-500 mt-1">Founder & CEO</p>
                            </div>
                        </div>
                    </SectionCard>
                </FadeIn>

                <div className="grid md:grid-cols-2 gap-6">
                    <FadeIn delay={0.3}>
                        <div className="bg-gradient-to-br from-riverside-teal to-teal-700 p-8 rounded-2xl text-white h-full relative overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                            <div className="relative z-10">
                                <Store className="w-10 h-10 mb-4 text-teal-200" />
                                <h3 className="text-xl font-bold mb-2">For Vendors</h3>
                                <p className="text-sm text-teal-50/90 leading-relaxed">
                                    Promote your culinary business directly to thousands. Benefit from an enhanced e-Experience with direct customer reviews.
                                </p>
                            </div>
                        </div>
                    </FadeIn>

                    <FadeIn delay={0.4}>
                        <div className="bg-gradient-to-br from-sunset-orange to-orange-600 p-8 rounded-2xl text-white h-full relative overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                            <div className="relative z-10">
                                <Users className="w-10 h-10 mb-4 text-orange-200" />
                                <h3 className="text-xl font-bold mb-2">For Users</h3>
                                <p className="text-sm text-orange-50/90 leading-relaxed">
                                    A wide range of services suited to your needs—from diverse cuisines to customized entertainment packages.
                                </p>
                            </div>
                        </div>
                    </FadeIn>
                </div>
            </div>
        </div>
        </>
    );
};

export default About;
