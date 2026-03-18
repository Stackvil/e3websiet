import React from 'react';
import { motion } from 'framer-motion';
import { Shield, UserCheck, Lock, UserCog, Cookie, Share2, History, ThumbsUp, Building, Mail, Phone, CheckCircle2 } from 'lucide-react';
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

const Privacy = () => {
    return (
        <>
        <SEO title="Privacy Policy - Ethree Food Court" description="Read our Privacy Policy to understand how Ethree Food Court collects, uses, and safeguards your personal information." url="https://ethree.in/privacy" />
        <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl min-h-screen">
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-5xl font-black font-heading text-charcoal-grey">Privacy Policy</h1>
                <div className="w-20 h-1 bg-riverside-teal mx-auto mt-6" />
            </div>

            <div className="space-y-6">
                <FadeIn delay={0.1}>
                    <p className="text-base text-gray-500 mb-6 leading-relaxed text-center max-w-2xl mx-auto">
                        <span className="font-bold text-charcoal-grey uppercase tracking-wider">Ethree Food Court</span> protects any information you give when visiting the Website. Effective from March 1st, 2026.
                    </p>
                </FadeIn>

                <div className="grid md:grid-cols-2 gap-6">
                    <FadeIn delay={0.2}>
                        <SectionCard icon={UserCheck} title="Collected Info" className="h-full">
                            <ul className="space-y-3">
                                {['Name & Mobile', 'Email & Address', 'Survey Data'].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 bg-gray-50/80 p-3 rounded-lg">
                                        <CheckCircle2 className="text-riverside-teal shrink-0" size={16} />
                                        <span className="font-medium text-charcoal-grey text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </SectionCard>
                    </FadeIn>

                    <FadeIn delay={0.3}>
                        <SectionCard icon={Shield} title="Security" className="h-full">
                            <p className="text-sm">
                                We use suitable physical and electronic procedures to safeguard your info. We won't sell your data unless required by law.
                            </p>
                        </SectionCard>
                    </FadeIn>
                </div>

                <FadeIn delay={0.4}>
                    <SectionCard icon={Lock} title="Usage">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                            {[
                                'Internal record keeping',
                                'Improving services',
                                'Promotional emails',
                                'Market research'
                            ].map((text, i) => (
                                <div key={i} className="flex gap-3 items-start">
                                    <span className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-sunset-orange font-bold text-xs shrink-0 mt-0.5">{i + 1}</span>
                                    <p className="text-sm font-medium text-charcoal-grey/80 pt-0.5">{text}</p>
                                </div>
                            ))}
                        </div>
                    </SectionCard>
                </FadeIn>

                <div className="grid md:grid-cols-2 gap-6">
                    <FadeIn delay={0.5}>
                        <SectionCard icon={UserCog} title="User Rights" className="h-full">
                            <p className="text-sm">
                                You can access, correct, or request deletion of your data. We respect your right to privacy as per latest guidelines.
                            </p>
                        </SectionCard>
                    </FadeIn>

                    <FadeIn delay={0.6}>
                        <SectionCard icon={Cookie} title="Cookies" className="h-full">
                            <p className="text-sm">
                                We use cookies to enhance your experience. You can choose to accept or decline cookies through your browser settings.
                            </p>
                        </SectionCard>
                    </FadeIn>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <FadeIn delay={0.7}>
                        <SectionCard icon={Share2} title="Data Sharing" className="h-full">
                            <p className="text-sm">
                                We share data with trusted service providers only. We don't share with third parties for their marketing without consent.
                            </p>
                        </SectionCard>
                    </FadeIn>

                    <FadeIn delay={0.8}>
                        <SectionCard icon={History} title="Data Retention" className="h-full">
                            <p className="text-sm">
                                We store data only as long as necessary for the purpose it was collected or as required by regulatory policies.
                            </p>
                        </SectionCard>
                    </FadeIn>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <FadeIn delay={1.0}>
                        <SectionCard icon={ThumbsUp} title="Consent" className="h-full">
                            <p className="text-sm">
                                By using <span className="font-bold">Ethree Food Court</span>, you consent to our policy. You can withdraw consent at any time.
                            </p>
                        </SectionCard>
                    </FadeIn>

                    <FadeIn delay={1.1}>
                        <SectionCard icon={Building} title="Contact Info" className="h-full">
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

export default Privacy;
