import React from 'react';
import { motion } from 'framer-motion';
import {
    Book, UserCheck, Scale, Lock, CreditCard, FileText, Ban, Copyright,
    Shield, AlertTriangle, RotateCcw, Globe, Power, Gavel, Building, Mail, Phone
} from 'lucide-react';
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
    <div className={`bg-white p-5 md:p-6 rounded-2xl border border-gray-100 shadow-sm transition-transform hover:-translate-y-0.5 ${className}`}>
        <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-riverside-teal/10 rounded-xl flex items-center justify-center text-riverside-teal">
                <Icon size={20} />
            </div>
            <h3 className="text-lg font-bold font-heading text-charcoal-grey">{title}</h3>
        </div>
        <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            {children}
        </div>
    </div>
);

const Terms = () => {
    return (
        <>
            <SEO title="Terms & Conditions - Ethree Food Court" description="Read our Terms and Conditions of service to understand your rights and responsibilities when using Ethree Food Court." url="https://ethree.in/terms" />
            <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl min-h-screen">
                <div className="text-center mb-12">
                    <h1 className="text-3xl md:text-5xl font-black font-heading text-charcoal-grey">Terms & Conditions</h1>
                    <div className="w-20 h-1 bg-riverside-teal mx-auto mt-6" />
                </div>

                <div className="space-y-6">
                    <FadeIn delay={0.1}>
                        <p className="text-base text-gray-500 mb-6 leading-relaxed text-center max-w-2xl mx-auto">
                            Usage of <span className="font-bold text-charcoal-grey uppercase tracking-wider">Ethree Food Court</span> (ethree.in) is subject to these Terms & Conditions. Acceptance is implied by using the site.
                        </p>
                    </FadeIn>

                    <div className="grid md:grid-cols-2 gap-6">
                        <FadeIn delay={0.2}>
                            <SectionCard icon={UserCheck} title="Eligibility" className="h-full">
                                <p className="text-sm">
                                    You must be at least 18 years old or visiting under parental supervision. You represent that you have the legal capacity to enter into a binding agreement.
                                </p>
                            </SectionCard>
                        </FadeIn>

                        <FadeIn delay={0.3}>
                            <SectionCard icon={Scale} title="User Obligations" className="h-full">
                                <p className="text-sm">
                                    Use for lawful purposes only. You must provide accurate info and keep your login credentials secure. Do not share your account.
                                </p>
                            </SectionCard>
                        </FadeIn>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <FadeIn delay={0.4}>
                            <SectionCard icon={Lock} title="Account Responsibility" className="h-full">
                                <p className="text-sm">
                                    You are responsible for all activities that occur under your account. Notify us immediately of any unauthorized use or security breach.
                                </p>
                            </SectionCard>
                        </FadeIn>

                        <FadeIn delay={0.5}>
                            <SectionCard icon={CreditCard} title="Payments & Transactions" className="h-full">
                                <p className="text-sm">
                                    All payments are processed securely via Razorpay. Prices are inclusive of applicable GST. Transactions are final once confirmed.
                                </p>
                            </SectionCard>
                        </FadeIn>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <FadeIn delay={0.6}>
                            <SectionCard icon={FileText} title="Content Usage" className="h-full">
                                <p className="text-sm">
                                    Materials are for PERSONAL USE ONLY. No data mining or scraping. We aren't responsible for accuracy of third-party menu descriptions.
                                </p>
                            </SectionCard>
                        </FadeIn>

                        <FadeIn delay={0.7}>
                            <SectionCard icon={Ban} title="Prohibited Activities" className="h-full">
                                <p className="text-sm">
                                    No hacking, reverse-engineering, or using automated tools to access the site. Do not post offensive or illegal content.
                                </p>
                            </SectionCard>
                        </FadeIn>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <FadeIn delay={0.8}>
                            <SectionCard icon={Copyright} title="Intellectual Property" className="h-full">
                                <p className="text-sm">
                                    All site content, including the Ethree logo, text, and graphics, is the property of Jaan Entertainment Pvt Ltd and protected by IP laws.
                                </p>
                            </SectionCard>
                        </FadeIn>

                        <FadeIn delay={0.9}>
                            <SectionCard icon={Shield} title="Privacy Policy" className="h-full">
                                <p className="text-sm">
                                    Your use of our platform is also governed by our Privacy Policy, which details how we collect and manage your data.
                                </p>
                            </SectionCard>
                        </FadeIn>
                    </div>

                    <FadeIn delay={1.0}>
                        <SectionCard icon={AlertTriangle} title="Liability Limitation">
                            <p className="text-sm">
                                We are not liable for any indirect, incidental, or consequential damages arising from site usage or service interruptions. Use is at your own risk.
                            </p>
                        </SectionCard>
                    </FadeIn>

                    <FadeIn delay={1.1}>
                        <div className="bg-red-50 p-6 rounded-2xl border border-red-100 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                                <RotateCcw size={100} className="text-red-900" />
                            </div>
                            <div className="relative z-10">
                                <p className="text-lg font-bold text-red-700 flex items-center gap-3 mb-3">
                                    <RotateCcw size={20} /> Refund & Return Policy
                                </p>
                                <p className="text-sm text-gray-700 leading-relaxed italic font-medium">
                                    "All bookings and purchases are final. We maintain a strict no-refund and no-return policy once a service has been booked, food has been served, or entry has been granted. Please double-check your order before proceeding."
                                </p>
                            </div>
                        </div>
                    </FadeIn>

                    <div className="grid md:grid-cols-2 gap-6">
                        <FadeIn delay={1.2}>
                            <SectionCard icon={Globe} title="Service Availability" className="h-full">
                                <p className="text-sm">
                                    We strive for 24/7 uptime but do not guarantee uninterrupted access. We reserve the right to perform maintenance without prior notice.
                                </p>
                            </SectionCard>
                        </FadeIn>

                        <FadeIn delay={1.3}>
                            <SectionCard icon={Power} title="Termination" className="h-full">
                                <p className="text-sm">
                                    We reserve the right to suspend or terminate your account at our sole discretion if these terms are violated.
                                </p>
                            </SectionCard>
                        </FadeIn>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <FadeIn delay={1.4}>
                            <SectionCard icon={Gavel} title="Governing Law" className="h-full">
                                <p className="text-sm">
                                    These terms are governed by the laws of India. Any disputes are subject to the exclusive jurisdiction of the courts in Vijayawada.
                                </p>
                            </SectionCard>
                        </FadeIn>

                        <FadeIn delay={1.5}>
                            <SectionCard icon={Building} title="Contact Information" className="h-full">
                                <div className="space-y-3 mt-2">
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
                                            <Mail size={14} className="text-riverside-teal" />
                                        </div>
                                        <span className="font-medium text-charcoal-grey">ceo@ethree.in</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
                                            <Phone size={14} className="text-riverside-teal" />
                                        </div>
                                        <span className="font-medium text-charcoal-grey">+91 70369 23456</span>
                                    </div>
                                </div>
                            </SectionCard>
                        </FadeIn>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Terms;
