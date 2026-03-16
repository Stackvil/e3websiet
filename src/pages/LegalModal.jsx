import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield,
    Book,
    Info,
    CheckCircle2,
    Building,
    Users,
    MapPin,
    Scale,
    Lock,
    Link as LinkIcon,
    AlertCircle,
    UserCheck,
    Store,
    Cookie,
    Share2,
    History,
    ThumbsUp,
    Phone,
    Mail,
    UserCog,
    CreditCard,
    FileText,
    Ban,
    Copyright,
    AlertTriangle,
    RotateCcw,
    Globe,
    Power,
    Gavel,
    X
} from 'lucide-react';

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
    <div className={`bg-white/60 backdrop-blur-xl p-4 md:p-5 rounded-2xl border border-white/50 shadow-sm transition-transform hover:-translate-y-0.5 ${className}`}>
        <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-riverside-teal/10 rounded-lg flex items-center justify-center text-riverside-teal">
                <Icon size={18} />
            </div>
            <h3 className="text-base font-bold font-heading text-charcoal-grey">{title}</h3>
        </div>
        <div className="text-xs text-gray-600 leading-relaxed space-y-2">
            {children}
        </div>
    </div>
);

const AboutContent = () => (
    <div className="space-y-4">
        <FadeIn delay={0.1}>
            <div className="text-center mb-6">
                <span className="text-sunset-orange font-bold uppercase tracking-[0.2em] text-[10px] mb-1 block">Our Story</span>
                <h2 className="text-2xl md:text-3xl font-black font-heading text-charcoal-grey mb-2">
                    Eat. Enjoy. <span className="text-riverside-teal">Entertain.</span>
                </h2>
                <p className="text-sm text-gray-500 max-w-xl mx-auto leading-relaxed">
                    Ethree is a premier Food Court and Play Zone bringing families together through diverse cuisines and recreation under one roof.
                </p>
            </div>
        </FadeIn>

        <FadeIn delay={0.2}>
            <SectionCard icon={Building} title="Founder's Vision">
                <p className="text-sm italic border-l-3 border-riverside-teal pl-4 py-1 bg-gray-50/50 rounded-r-lg">
                    "We designed an ample space for all cuisines and play zone activities to suit all ages and promote local talent."
                </p>
                <div className="flex items-center gap-3 mt-4">
                    <img
                        src="/jaynarayana profile.jpeg"
                        alt="Jayanarayana Kureti"
                        className="w-24 h-24 rounded-full object-cover object-top border-2 border-riverside-teal/20"
                    />
                    <div>
                        <p className="text-xs font-bold text-charcoal-grey">Jayanarayana Kureti</p>
                        <p className="text-[10px] text-gray-400">Founder & CEO</p>
                    </div>
                </div>
            </SectionCard>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-4">
            <FadeIn delay={0.3}>
                <div className="bg-gradient-to-br from-riverside-teal to-teal-700 p-5 rounded-2xl text-white h-full relative overflow-hidden">
                    <div className="relative z-10">
                        <Store className="w-8 h-8 mb-3 text-teal-200" />
                        <h3 className="text-lg font-bold mb-1">For Vendors</h3>
                        <p className="text-xs text-teal-50/90 leading-tight">
                            Promote your culinary business directly to thousands. Benefit from an enhanced e-Experience with direct customer reviews.
                        </p>
                    </div>
                </div>
            </FadeIn>

            <FadeIn delay={0.4}>
                <div className="bg-gradient-to-br from-sunset-orange to-orange-600 p-5 rounded-2xl text-white h-full relative overflow-hidden">
                    <div className="relative z-10">
                        <Users className="w-8 h-8 mb-3 text-orange-200" />
                        <h3 className="text-lg font-bold mb-1">For Users</h3>
                        <p className="text-xs text-orange-50/90 leading-tight">
                            A wide range of services suited to your needs—from diverse cuisines to customized entertainment packages.
                        </p>
                    </div>
                </div>
            </FadeIn>
        </div>
    </div>
);

const PrivacyContent = () => (
    <div className="space-y-4">
        <FadeIn delay={0.1}>
            <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                <span className="font-bold text-charcoal-grey uppercase tracking-wider">Ethree Food Court</span> protects any information you give when visiting the Website. Effective from March 1st, 2026.
            </p>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-4">
            <FadeIn delay={0.2}>
                <SectionCard icon={UserCheck} title="Collected Info" className="h-full">
                    <ul className="space-y-2">
                        {['Name & Mobile', 'Email & Address', 'Survey Data'].map((item, i) => (
                            <li key={i} className="flex items-center gap-2 bg-gray-50/80 p-2 rounded-lg">
                                <CheckCircle2 className="text-riverside-teal shrink-0" size={14} />
                                <span className="font-medium text-charcoal-grey text-[11px]">{item}</span>
                            </li>
                        ))}
                    </ul>
                </SectionCard>
            </FadeIn>

            <FadeIn delay={0.3}>
                <SectionCard icon={Shield} title="Security" className="h-full">
                    <p className="text-[11px]">
                        We use suitable physical and electronic procedures to safeguard your info. We won't sell your data unless required by law.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        <FadeIn delay={0.4}>
            <SectionCard icon={Lock} title="Usage">
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {[
                        'Internal record keeping',
                        'Improving services',
                        'Promotional emails',
                        'Market research'
                    ].map((text, i) => (
                        <div key={i} className="flex gap-2 items-start">
                            <span className="w-4 h-4 rounded-full bg-orange-100 flex items-center justify-center text-sunset-orange font-bold text-[9px] shrink-0 mt-0.5">{i + 1}</span>
                            <p className="text-[11px] font-medium text-charcoal-grey/80">{text}</p>
                        </div>
                    ))}
                </div>
            </SectionCard>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-4">
            <FadeIn delay={0.5}>
                <SectionCard icon={UserCog} title="User Rights" className="h-full">
                    <p className="text-[11px]">
                        You can access, correct, or request deletion of your data. We respect your right to privacy as per latest guidelines.
                    </p>
                </SectionCard>
            </FadeIn>

            <FadeIn delay={0.6}>
                <SectionCard icon={Cookie} title="Cookies" className="h-full">
                    <p className="text-[11px]">
                        We use cookies to enhance your experience. You can choose to accept or decline cookies through your browser settings.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
            <FadeIn delay={0.7}>
                <SectionCard icon={Share2} title="Data Sharing" className="h-full">
                    <p className="text-[11px]">
                        We share data with trusted service providers only. We don't share with third parties for their marketing without consent.
                    </p>
                </SectionCard>
            </FadeIn>

            <FadeIn delay={0.8}>
                <SectionCard icon={History} title="Data Retention" className="h-full">
                    <p className="text-[11px]">
                        We store data only as long as necessary for the purpose it was collected or as required by regulatory policies.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>


        <div className="grid md:grid-cols-2 gap-4">
            <FadeIn delay={1.0}>
                <SectionCard icon={ThumbsUp} title="Consent" className="h-full">
                    <p className="text-[11px]">
                        By using <span className="font-bold">Ethree Food Court</span>, you consent to our policy. You can withdraw consent at any time.
                    </p>
                </SectionCard>
            </FadeIn>

            <FadeIn delay={1.1}>
                <SectionCard icon={Building} title="Contact Info" className="h-full">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px]">
                            <Mail size={12} className="text-riverside-teal" />
                            <span>ceo@ethree.in</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                            <Phone size={12} className="text-riverside-teal" />
                            <span>+91 70369 23456</span>
                        </div>
                    </div>
                </SectionCard>
            </FadeIn>
        </div>
    </div>
);

const TermsContent = () => (
    <div className="space-y-4">
        {/* 1. Introduction */}
        <FadeIn delay={0.1}>
            <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                Usage of <span className="font-bold text-charcoal-grey uppercase tracking-wider">Ethree Food Court</span> (ethree.in) is subject to these Terms & Conditions. Acceptance is implied by using the site.
            </p>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-4">
            {/* 2. Eligibility */}
            <FadeIn delay={0.2}>
                <SectionCard icon={UserCheck} title="Eligibility" className="h-full">
                    <p className="text-[11px]">
                        You must be at least 18 years old or visiting under parental supervision. You represent that you have the legal capacity to enter into a binding agreement.
                    </p>
                </SectionCard>
            </FadeIn>

            {/* 3. User Obligations */}
            <FadeIn delay={0.3}>
                <SectionCard icon={Scale} title="User Obligations" className="h-full">
                    <p className="text-[11px]">
                        Use for lawful purposes only. You must provide accurate info and keep your login credentials secure. Do not share your account.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
            {/* 4. Account Responsibility */}
            <FadeIn delay={0.4}>
                <SectionCard icon={Lock} title="Account Responsibility" className="h-full">
                    <p className="text-[11px]">
                        You are responsible for all activities that occur under your account. Notify us immediately of any unauthorized use or security breach.
                    </p>
                </SectionCard>
            </FadeIn>

            {/* 5. Payments & Transactions */}
            <FadeIn delay={0.5}>
                <SectionCard icon={CreditCard} title="Payments & Transactions" className="h-full">
                    <p className="text-[11px]">
                        All payments are processed securely via Razorpay. Prices are inclusive of applicable GST. Transactions are final once confirmed.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
            {/* 6. Content Usage */}
            <FadeIn delay={0.6}>
                <SectionCard icon={FileText} title="Content Usage" className="h-full">
                    <p className="text-[11px]">
                        Materials are for PERSONAL USE ONLY. No data mining or scraping. We aren't responsible for accuracy of third-party menu descriptions.
                    </p>
                </SectionCard>
            </FadeIn>

            {/* 7. Prohibited Activities */}
            <FadeIn delay={0.7}>
                <SectionCard icon={Ban} title="Prohibited Activities" className="h-full">
                    <p className="text-[11px]">
                        No hacking, reverse-engineering, or using automated tools to access the site. Do not post offensive or illegal content.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
            {/* 8. Intellectual Property */}
            <FadeIn delay={0.8}>
                <SectionCard icon={Copyright} title="Intellectual Property" className="h-full">
                    <p className="text-[11px]">
                        All site content, including the Ethree logo, text, and graphics, is the property of Jaan Entertainment Pvt Ltd and protected by IP laws.
                    </p>
                </SectionCard>
            </FadeIn>

            {/* 9. Privacy Policy Reference */}
            <FadeIn delay={0.9}>
                <SectionCard icon={Shield} title="Privacy Policy Reference" className="h-full">
                    <p className="text-[11px]">
                        Your use of our platform is also governed by our Privacy Policy, which details how we collect and manage your data.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        {/* 10. Liability Limitation */}
        <FadeIn delay={1.0}>
            <SectionCard icon={AlertTriangle} title="Liability Limitation">
                <p className="text-[11px]">
                    We are not liable for any indirect, incidental, or consequential damages arising from site usage or service interruptions. Use is at your own risk.
                </p>
            </SectionCard>
        </FadeIn>

        {/* 11. Refund Policy */}
        <FadeIn delay={1.1}>
            <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100/50">
                <p className="text-[12px] font-bold text-red-700 flex items-center gap-2 mb-2">
                    <RotateCcw size={16} /> Refund & Return Policy
                </p>
                <p className="text-[11px] text-gray-600 leading-relaxed italic">
                    "All bookings and purchases are final. We maintain a strict no-refund and no-return policy once a service has been booked, food has been served, or entry has been granted. Please double-check your order before proceeding."
                </p>
            </div>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-4">
            {/* 12. Service Availability */}
            <FadeIn delay={1.2}>
                <SectionCard icon={Globe} title="Service Availability" className="h-full">
                    <p className="text-[11px]">
                        We strive for 24/7 uptime but do not guarantee uninterrupted access. We reserve the right to perform maintenance without prior notice.
                    </p>
                </SectionCard>
            </FadeIn>

            {/* 13. Termination */}
            <FadeIn delay={1.3}>
                <SectionCard icon={Power} title="Termination" className="h-full">
                    <p className="text-[11px]">
                        We reserve the right to suspend or terminate your account at our sole discretion if these terms are violated.
                    </p>
                </SectionCard>
            </FadeIn>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
            {/* 14. Governing Law */}
            <FadeIn delay={1.4}>
                <SectionCard icon={Gavel} title="Governing Law" className="h-full">
                    <p className="text-[11px]">
                        These terms are governed by the laws of India. Any disputes are subject to the exclusive jurisdiction of the courts in Vijayawada.
                    </p>
                </SectionCard>
            </FadeIn>

            {/* 15. Contact Information */}
            <FadeIn delay={1.5}>
                <SectionCard icon={Building} title="Contact Information" className="h-full">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px]">
                            <Mail size={12} className="text-riverside-teal" />
                            <span>ceo@ethree.in</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                            <Phone size={12} className="text-riverside-teal" />
                            <span>+91 70369 23456</span>
                        </div>
                    </div>
                </SectionCard>
            </FadeIn>
        </div>
    </div>
);

const LegalModal = ({ doc, onClose }) => {
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const contentMap = {
        'about': { title: 'About Us', icon: Info, component: <AboutContent /> },
        'privacy': { title: 'Privacy Policy', icon: Shield, component: <PrivacyContent /> },
        'terms': { title: 'Terms & Conditions', icon: Book, component: <TermsContent /> }
    };

    const currentDoc = contentMap[doc] || contentMap['about'];
    const HeaderIcon = currentDoc.icon;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-charcoal-grey/60 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="relative w-full max-w-2xl bg-[#f8fafc] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                    <div className="flex-shrink-0 flex items-center justify-between p-5 md:p-6 bg-white border-b border-gray-100 z-20">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white shadow-sm border border-gray-100 rounded-xl flex items-center justify-center text-riverside-teal">
                                <HeaderIcon size={20} strokeWidth={2.5} />
                            </div>
                            <h2 className="text-xl md:text-2xl font-black font-heading text-charcoal-grey">
                                {currentDoc.title}
                            </h2>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-sunset-orange transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 md:p-6 relative hide-scrollbar">
                        <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-riverside-teal/5 to-transparent pointer-events-none" />
                        <div className="relative z-10">
                            {currentDoc.component}
                        </div>
                        {doc !== 'about' && (
                            <div className="mt-8 pt-4 border-t border-gray-100 text-center">
                                <button onClick={onClose} className="btn-orange px-8 py-2 text-sm uppercase tracking-widest font-bold">Accept</button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default LegalModal;
