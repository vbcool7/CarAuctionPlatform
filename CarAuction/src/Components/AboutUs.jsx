
import React from 'react';
import { useNavigate } from 'react-router-dom';
import AboutMainImg from '../assets/Images/AboutMainImg.png';
import AboutImg from '../assets/Images/AboutImg.png';
import { IoIosArrowRoundForward } from "react-icons/io";
import { Car, Users, Gavel, Globe, ShieldCheck } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Target, Eye, Gem, CheckCircle2 } from 'lucide-react';
import { Flag, TrendingUp, Trophy } from 'lucide-react';
import { FaLinkedinIn } from "react-icons/fa";
import { Lock, UserCheck, CreditCard, ClipboardCheck } from 'lucide-react';
import { motion } from 'framer-motion';

import useAuthStore from '../store/useAuthStore';

const stats = [
    { icon: Car, count: "50K+", label: "Vehicles Sold", bg: "bg-blue-50", color: "text-blue-600" },
    { icon: Users, count: "25K+", label: "Happy Customers", bg: "bg-green-50", color: "text-green-600" },
    { icon: Gavel, count: "15K+", label: "Auctions Completed", bg: "bg-purple-50", color: "text-purple-600" },
    { icon: Globe, count: "6+", label: "Countries Served", bg: "bg-orange-50", color: "text-orange-600" },
    { icon: ShieldCheck, count: "4.8/5", label: "Average Rating", bg: "bg-emerald-50", color: "text-emerald-600" },
];

const cards = [
    {
        title: "Our Mission",
        desc: "To simplify the car buying and selling process by providing a transparent, secure, and innovative auction platform that delivers maximum value to our customers.",
        icon: Target,
        bg: "bg-blue-50",
        color: "text-blue-600"
    },
    {
        title: "Our Vision",
        desc: "To become the most trusted and preferred online car auction platform in the region, setting new standards for transparency, trust, and customer satisfaction.",
        icon: Eye,
        bg: "bg-green-50",
        color: "text-green-600"
    },
    {
        title: "Our Values",
        list: ["Transparency in Everything We Do", "Customer First Approach", "Integrity and Fairness", "Innovation and Excellence"],
        icon: Gem,
        bg: "bg-purple-50",
        color: "text-purple-600"
    }
];

const storyEvents = [
    { year: "2019", desc: "BidDrive was founded in Dubai, UAE.", icon: Flag, bg: "bg-blue-50", color: "text-blue-600" },
    { year: "2020", desc: "Launched our platform with the first online auctions.", icon: Users, bg: "bg-green-50", color: "text-green-600" },
    { year: "2021", desc: "Expanded to more categories and partnered with trusted inspection centers.", icon: Car, bg: "bg-purple-50", color: "text-purple-600" },
    { year: "2022", desc: "Grew internationally and served customers across the GCC.", icon: Globe, bg: "bg-orange-50", color: "text-orange-600" },
    { year: "2023", desc: "Reached 10,000+ auctions and 20,000+ happy customers.", icon: TrendingUp, bg: "bg-sky-50", color: "text-sky-600" },
    { year: "2024 & Beyond", desc: "Continuing to innovate and deliver the best auction experience.", icon: Trophy, bg: "bg-emerald-50", color: "text-emerald-600" },
];

const team = [
    { name: "Omar Al Mansoori", role: "CEO & Co-Founder", bio: "Over 15 years of experience in automotive and digital marketplaces.", img: 'https://img.magnific.com/free-photo/cheerful-indian-businessman-smiling-closeup-portrait-jobs-career-campaign_53876-129417.jpg?semt=ais_hybrid&w=740&q=80' },
    { name: "Sara Al Zaabi", role: "COO", bio: "Operations leader with expertise in scaling platforms and customer experience.", img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTivbsbyo8aPjn7FjlLmMFb8otwI7Zg4s1jgA&s' },
    { name: "Michael Johnson", role: "CTO", bio: "Tech enthusiast focused on building secure and scalable digital solutions.", img: 'https://img.magnific.com/free-photo/cheerful-indian-businessman-smiling-closeup-portrait-jobs-career-campaign_53876-129417.jpg?semt=ais_hybrid&w=740&q=80' },
    { name: "Khaled Hassan", role: "Head of Sales", bio: "Automotive industry expert passionate about building strong partnerships.", img: 'https://img.magnific.com/free-photo/cheerful-indian-businessman-smiling-closeup-portrait-jobs-career-campaign_53876-129417.jpg?semt=ais_hybrid&w=740&q=80' },
];

const securityFeatures = [
    { icon: Lock, title: "256-bit", desc: "Encryption" },
    { icon: UserCheck, title: "Verified", desc: "Sellers & Buyers" },
    { icon: CreditCard, title: "Secure Payment", desc: "Gateway" },
    { icon: ClipboardCheck, title: "Strict Vehicle", desc: "Inspections" },
];

const sectionHeaderVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" },
    },
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.08,
        },
    },
};

const itemSpring = {
    hidden: { opacity: 0, y: 22 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 260, damping: 22 },
    },
};

function AboutUs() {

    const navigate = useNavigate();
    const { user, token } = useAuthStore();

    return (
        <section>

            {/* top section */}
            <section className="relative w-full overflow-hidden bg-linear-to-br from-slate-50 via-white to-amber-50/70 md:bg-white">
                {/* img hidden on mob screen */}
                <div
                    aria-hidden="true"
                    className="md:hidden pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-amber-200/25 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="md:hidden pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-slate-200/50 blur-3xl"
                />

                {/* Desktop / Tablet */}
                <div className="hidden md:block relative w-full h-100">
                    <motion.img
                        initial={{ scale: 1.05, opacity: 0.9 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.85, ease: "easeOut" }}
                        src={AboutMainImg}
                        alt="About BidDrive"
                        className="h-full w-full object-cover object-right"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-r from-white via-white/70 to-transparent"
                    />
                </div>

                {/* Overlay Content */}
                <div className="relative md:absolute md:inset-0 z-10 flex items-center py-14 sm:py-16 md:py-0">
                    <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 w-full">
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
                                },
                            }}
                            className="max-w-xl"
                        >
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 12 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                                }}
                                className="mb-4"
                            >
                                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50/95 border border-amber-200/90 px-3.5 py-1.5 rounded-full shadow-2xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                    THE MIDDLE EAST&apos;S TRUSTED AUCTION PLATFORM
                                </span>
                            </motion.div>

                            <motion.h1
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.12] mb-5"
                            >
                                <span className="block text-[#0B1E3D]">About BidDrive</span>
                                <span className="block text-[#D97706] mt-1">
                                    Drive Smarter Auctions
                                </span>
                            </motion.h1>

                            {/* Left */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="border-l-[3px] border-[#D97706] pl-4 mb-8">
                                <p className="text-slate-600 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                                    At <strong className="font-bold text-[#0B1E3D]">BidDrive</strong>, we make buying and selling cars simple, transparent, and rewarding—connecting thousands of verified buyers and sellers across the UAE through secure live auctions.
                                </p>
                            </motion.div>

                            {/* Buttons */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
                            >
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.03, y: -2 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => navigate('/vehicle-list')}
                                    className="w-full sm:w-auto justify-center bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white text-xs sm:text-sm px-6 py-3.5 rounded-xl font-semibold inline-flex items-center gap-2.5 transition-all duration-200 shadow-lg shadow-[#D97706]/25 cursor-pointer">
                                    <span>Explore Auctions</span>
                                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                                        <IoIosArrowRoundForward size={18} />
                                    </span>
                                </motion.button>

                                {(!token || user?.role === 'seller') && (
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.03, y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => {
                                            if (!token) {
                                                navigate('/seller-registration');
                                                return;
                                            }
                                            navigate('/seller-dashboard');
                                        }}
                                        className="group w-full sm:w-auto justify-center bg-[#0B1E3D] hover:bg-[#132c56] text-white border border-[#0B1E3D] text-xs sm:text-sm px-6 py-3.5 rounded-xl font-semibold inline-flex items-center gap-2.5 transition-all duration-200 shadow-lg shadow-[#0B1E3D]/20 cursor-pointer">
                                        <span>Sell Your Car</span>
                                        <span className="w-5 h-5 rounded-full bg-[#D97706]/20 text-[#F59E0B] group-hover:bg-[#D97706] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                                            <IoIosArrowRoundForward size={18} />
                                        </span>
                                    </motion.button>
                                )}
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* middle */}
            <div className="w-full bg-white py-10 sm:py-14 overflow-hidden">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 space-y-16 sm:space-y-20 lg:space-y-24">

                    {/* ==================== 1. FEATURE / STATS BAR ==================== */}
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="bg-white rounded-2xl shadow-[0_10px_35px_-12px_rgba(11,30,61,0.12)] border border-slate-200/80 p-5 sm:p-7 lg:p-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6 lg:gap-8 relative overflow-hidden"
                    >

                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                variants={itemSpring}
                                whileHover={{ y: -3 }}
                                className="flex items-center gap-4 p-2 rounded-xl hover:bg-slate-50/80 transition-colors"
                            >
                                <div
                                    className={`shrink-0 w-13 h-13 sm:w-14 sm:h-14 rounded-2xl ${stat.bg} flex items-center justify-center ring-4 ring-slate-50 shadow-2xs`}
                                >
                                    <stat.icon size={24} className={stat.color} />
                                </div>

                                <div>
                                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                                        {stat.count}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-500 font-medium">
                                        {stat.label}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* ==================== 2. WHO WE ARE ==================== */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
                        {/* Left Text Column */}
                        <motion.div
                            variants={sectionHeaderVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.25 }}
                            className="lg:col-span-6 space-y-5"
                        >
                            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 border border-amber-200/80 px-3.5 py-1 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                Our Identity
                            </span>

                            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#0B1E3D] tracking-tight leading-tight">
                                Who <span className="text-[#D97706]">We Are</span>
                            </h2>

                            <div className="border-l-[3px] border-[#D97706] pl-4 space-y-3 text-xs sm:text-sm md:text-[15px] text-slate-600 leading-relaxed">
                                <p>
                                    <span className="text-[#0B1E3D] font-bold">BidDrive</span> is a leading online car auction platform in the Middle East,
                                    dedicated to delivering a secure, reliable, and user-friendly
                                    experience for car buyers and sellers.
                                </p>
                                <p>
                                    We leverage advanced technology and industry expertise to offer a
                                    wide selection of quality vehicles, competitive prices, and
                                    complete transparency at every step.
                                </p>
                            </div>

                            <div className="pt-1">
                                <motion.a
                                    href="#"
                                    whileHover={{ x: 4 }}
                                    className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#D97706] hover:text-[#B45309] font-bold transition-colors group"
                                >
                                    <span>Learn More About Our Platform</span>
                                    <ArrowRight
                                        size={17}
                                        className="transition-transform duration-200 group-hover:translate-x-1"
                                    />
                                </motion.a>
                            </div>
                        </motion.div>

                        {/* Right Image Column */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 20 }}
                            whileInView={{ opacity: 1, scale: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="lg:col-span-6 relative"
                        >
                            <div
                                aria-hidden="true"
                                className="hidden sm:block absolute -inset-3 rounded-2xl bg-linear-to-tr from-[#0B1E3D]/10 via-amber-100/50 to-transparent -z-10"
                            />
                            <img
                                src={AboutImg}
                                alt="BidDrive Office"
                                className="w-full h-64 sm:h-80 lg:h-90 rounded-2xl shadow-xl border border-slate-100 object-cover"
                            />
                        </motion.div>
                    </div>

                    {/* ==================== 3. MISSION / VISION / VALUES CARDS ==================== */}
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6"
                    >
                        {cards.map((card, index) => (
                            <motion.div
                                key={index}
                                variants={itemSpring}
                                whileHover={{ y: -6 }}
                                className="group relative bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-[#D97706]/50 shadow-[0_4px_20px_-6px_rgba(11,30,61,0.07)] hover:shadow-[0_16px_30px_-10px_rgba(11,30,61,0.14)] transition-all duration-300 flex flex-col gap-4 overflow-hidden"
                            >
                                {/* Top Accent Line on Hover */}
                                <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#0B1E3D] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

                                {/* Icon & Title Row */}
                                <div className="flex items-center gap-3.5">
                                    <div
                                        className={`shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${card.bg} flex items-center justify-center ring-4 ring-slate-50 group-hover:ring-amber-50 transition-all`}
                                    >
                                        <card.icon size={24} className={card.color} />
                                    </div>
                                    <h3 className="text-base sm:text-lg font-bold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors">
                                        {card.title}
                                    </h3>
                                </div>

                                {/* Description or Checklist */}
                                <div className="flex-1">
                                    {card.list ? (
                                        <ul className="space-y-2.5">
                                            {card.list.map((item, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600"
                                                >
                                                    <CheckCircle2
                                                        size={16}
                                                        className="text-[#D97706] shrink-0 mt-0.5"
                                                    />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                            {card.desc}
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* ==================== 4. OUR STORY TIMELINE ==================== */}
                    <div className="relative">
                        <motion.div
                            variants={sectionHeaderVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            className="text-center max-w-2xl mx-auto mb-12 sm:mb-14"
                        >
                            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 border border-amber-200/80 px-3.5 py-1 rounded-full mb-3.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                Milestones
                            </span>
                            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#0B1E3D] tracking-tight mb-3">
                                Our <span className="text-[#D97706]">Story</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                                BidDrive was founded with a simple idea — to create a better way to buy and sell cars online.
                                From a small team with a big vision to the region&apos;s leading car auction platform.
                            </p>
                        </motion.div>

                        {/* Timeline Grid: 1 col (xs) -> 2 cols (sm) -> 3 cols (md) -> 6 cols (lg) */}
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="relative grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5"
                        >
                            {/* Desktop Timeline Connector Line */}
                            <motion.div
                                aria-hidden="true"
                                initial={{ scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.9, delay: 0.2, ease: "easeInOut" }}
                                style={{ originX: 0 }}
                                className="hidden lg:block absolute top-14 left-[8%] right-[8%] h-[2px] bg-linear-to-r from-[#0B1E3D]/15 via-[#D97706]/60 to-[#0B1E3D]/15 z-0"
                            />

                            {storyEvents.map((event, index) => (
                                <motion.div
                                    key={index}
                                    variants={itemSpring}
                                    whileHover={{ y: -6 }}
                                    className="group relative z-10 flex flex-col items-center text-center bg-white rounded-2xl p-5 lg:p-4 border border-slate-200/80 hover:border-[#D97706]/60 shadow-[0_4px_16px_-6px_rgba(11,30,61,0.06)] hover:shadow-[0_14px_28px_-10px_rgba(11,30,61,0.13)] transition-all duration-300"
                                >
                                    {/* Icon Circle */}
                                    <div
                                        className={`w-14 h-14 rounded-2xl ${event.bg} flex items-center justify-center mb-4 ring-4 ring-white shadow-xs group-hover:scale-105 transition-transform duration-300`}
                                    >
                                        <event.icon size={24} className={event.color} />
                                    </div>

                                    {/* Year Badge */}
                                    <span className="inline-block text-xs font-extrabold text-white bg-[#0B1E3D] group-hover:bg-[#D97706] px-3 py-0.5 rounded-full mb-2.5 transition-colors duration-300">
                                        {event.year}
                                    </span>

                                    <p className="text-xs text-slate-600 leading-relaxed">
                                        {event.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* ==================== 5. LEADERSHIP TEAM ==================== */}
                    <div>
                        <motion.div
                            variants={sectionHeaderVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            className="text-center max-w-2xl mx-auto mb-12 sm:mb-14"
                        >
                            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0B1E3D] bg-slate-100 border border-slate-200/80 px-3.5 py-1 rounded-full mb-3.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                The People Behind BidDrive
                            </span>
                            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#0B1E3D] tracking-tight mb-2.5">
                                Leadership <span className="text-[#D97706]">Team</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                                Meet the experienced team driving innovation, trust, and seamless vehicle auctions across the region.
                            </p>
                        </motion.div>

                        {/* Team Grid */}
                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
                        >
                            {team.map((member, index) => (
                                <motion.div
                                    key={index}
                                    variants={itemSpring}
                                    whileHover={{ y: -6 }}
                                    className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#D97706]/50 shadow-[0_4px_20px_-6px_rgba(11,30,61,0.07)] hover:shadow-[0_18px_32px_-10px_rgba(11,30,61,0.14)] transition-all duration-300 overflow-hidden flex flex-col"
                                >
                                    {/* Image & LinkedIn Overlay */}
                                    <div className="relative overflow-hidden bg-slate-100">
                                        <img
                                            src={member.img}
                                            alt={member.name}
                                            className="w-full h-52 sm:h-56 object-cover object-top transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#0B1E3D]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        />
                                        <a
                                            href={member.linkedin || "#"}
                                            aria-label={`${member.name} LinkedIn`}
                                            className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-[#0B1E3D]/90 hover:bg-[#D97706] text-white flex items-center justify-center shadow-md backdrop-blur-xs transition-colors duration-200"
                                        >
                                            <FaLinkedinIn size={14} />
                                        </a>
                                    </div>

                                    {/* Member Info */}
                                    <div className="p-5 flex-1 flex flex-col">
                                        <h3 className="text-base font-bold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors mb-0.5">
                                            {member.name}
                                        </h3>
                                        <p className="text-xs font-bold uppercase tracking-wide text-[#D97706] mb-2.5">
                                            {member.role}
                                        </p>
                                        <p className="text-xs text-slate-500 leading-relaxed">
                                            {member.bio}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                </div>
            </div>

            {/* footer */}
            <div className="w-full py-12 sm:py-16 bg-[#0B1E3D] relative overflow-hidden">
                {/* Subtle Ambient Glows */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D97706]/15 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-400/10 blur-3xl"
                />

                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ type: "spring", stiffness: 250, damping: 24 }}
                        className="rounded-2xl sm:rounded-3xl bg-white/[0.05] backdrop-blur-md border border-white/15 p-6 sm:p-8 lg:p-10 shadow-2xl flex flex-col lg:flex-row items-center lg:items-center justify-between gap-8 lg:gap-10"
                    >
                        {/* Left Text */}
                        <motion.div
                            initial={{ opacity: 0, x: -16 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="text-center lg:text-left max-w-sm shrink-0"
                        >
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] bg-[#D97706]/15 border border-[#D97706]/30 px-3 py-1 rounded-full mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                                Protected Platform
                            </span>

                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2.5">
                                Built on <span className="text-[#F59E0B]">Trust</span> &amp; Security
                            </h2>

                            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                                We use advanced technology and industry best practices to ensure a safe and secure experience for all our users.
                            </p>
                        </motion.div>

                        {/* Right Security Features Grid */}
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
                                },
                            }}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full lg:flex-1"
                        >
                            {securityFeatures.map((feature, index) => (
                                <motion.div
                                    key={index}
                                    variants={{
                                        hidden: { opacity: 0, y: 16 },
                                        visible: {
                                            opacity: 1,
                                            y: 0,
                                            transition: { type: "spring", stiffness: 280, damping: 22 },
                                        },
                                    }}
                                    whileHover={{ y: -4 }}
                                    className="group flex items-center gap-3.5 sm:gap-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-[#D97706]/50 p-4 transition-all duration-300"
                                >
                                    <div className="shrink-0 w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-white text-[#D97706] group-hover:bg-[#D97706] group-hover:text-white flex items-center justify-center shadow-md ring-4 ring-white/10 group-hover:ring-[#D97706]/25 transition-all duration-300 group-hover:scale-105">
                                        <feature.icon size={22} />
                                    </div>

                                    <div className="text-left min-w-0">
                                        <h3 className="font-bold text-white group-hover:text-[#F59E0B] text-xs sm:text-sm transition-colors duration-200 truncate">
                                            {feature.title}
                                        </h3>
                                        <p className="text-slate-300 text-xs leading-relaxed mt-0.5">
                                            {feature.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                </div>
            </div>

        </section>
    )
}

export default AboutUs;