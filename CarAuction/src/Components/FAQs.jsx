
import React, { useState, useMemo } from 'react';
import CarImg from '../assets/Images/CarImg.png';
import {
    ShieldCheck, Headphones, BadgeHelp, Clock3, Search, Headset, MessageSquare
} from "lucide-react";
import {
    LayoutGrid, Gavel, CreditCard, Truck, User, RefreshCw, FileText, Ellipsis, Car, DollarSign
} from "lucide-react";
import { FaPlus } from "react-icons/fa6";
import { FaMinus } from "react-icons/fa6";
import { motion, AnimatePresence } from 'framer-motion';

import { useGetPublicFaqs } from '../hook/useFaq';
import HelpChatBot from './HelpChatBot';

const supportItems = [
    {
        icon: BadgeHelp,
        title: "Find Quick Answers",
        description: "Browse our FAQs to get instant solutions.",
    },
    {
        icon: Headphones,
        title: "Still Need Help?",
        description: "Our support team is here to assist you.",
    },
    {
        icon: ShieldCheck,
        title: "Safe & Secure",
        description: "We're committed to providing a safe bidding experience.",
    },
    {
        icon: Clock3,
        title: "24/7 Support",
        description: "Reach out anytime via chat, email or phone.",
    },
];

// FAQ_ICON_KEYS -> lucide icon
const ICON_MAP = {
    'gavel': Gavel,
    'credit-card': CreditCard,
    'truck': Truck,
    'user': User,
    'refresh': RefreshCw,
    'file': FileText,
    'shield': ShieldCheck,
    'car': Car,
    'dollar': DollarSign,
    'message': MessageSquare,
    'help': BadgeHelp,
    'more': Ellipsis,
};

const countLabel = (n) => `${n} ${n === 1 ? 'Question' : 'Questions'}`;

function FAQs() {

    const { data, isLoading, isError, refetch } = useGetPublicFaqs();

    const [selectedCat, setSelectedCat] = useState('all');
    const [openId, setOpenId] = useState(null);
    const [searchInput, setSearchInput] = useState('');

    const apiCategories = data?.categories || [];
    const allFaqs = data?.faqs || [];
    const total = data?.total || 0;

    const allCategories = useMemo(() => [
        { id: 'all', title: 'All Categories', icon: LayoutGrid, count: total },
        ...apiCategories.map((c) => ({
            id: String(c._id),
            title: c.name,
            icon: ICON_MAP[c.icon] || BadgeHelp,
            count: c.count,
        })),
    ], [apiCategories, total]);

    const query = searchInput.trim().toLowerCase();
    const isSearching = query.length > 0;

    // if search then find in all cat
    const getFilteredFaqs = useMemo(() => {
        if (isSearching) {
            return allFaqs.filter((f) =>
                f.question.toLowerCase().includes(query) || f.answer.toLowerCase().includes(query)
            );
        }
        if (selectedCat === 'all') return allFaqs;
        return allFaqs.filter((f) => String(f.categoryId) === selectedCat);
    }, [allFaqs, selectedCat, query, isSearching]);

    // selected cat
    const handleSelectCat = (id) => {
        setSelectedCat(id);
        setSearchInput('');
        setOpenId(null);
    };

    // search
    const handleSearch = (value) => {
        setSearchInput(value);
        setOpenId(null);
    };

    // toggle
    const toggleFAQ = (id) => {
        setOpenId(openId === id ? null : id);
    };

    return (
        <section>

            {/* top section */}
            <div className="w-full bg-linear-to-br from-slate-50 via-white to-amber-50/70 relative overflow-hidden py-10 sm:py-14 lg:py-16">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-amber-200/30 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-slate-200/50 blur-3xl"
                />

                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

                        {/* Left Content */}
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.1, delayChildren: 0.06 },
                                },
                            }}
                            className="lg:col-span-7"
                        >
                            {/* Eyebrow Pill */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 12 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                                }}
                                className="mb-3.5"
                            >
                                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 border border-amber-200/90 px-3.5 py-1 rounded-full shadow-2xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                    HELP CENTER &amp; GUIDES
                                </span>
                            </motion.div>

                            {/* Two-Tone Heading */}
                            <motion.h1
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#0B1E3D] tracking-tight leading-[1.12] mb-4"
                            >
                                Frequently Asked
                                <span className="block text-[#D97706] mt-1">
                                    Questions
                                </span>
                            </motion.h1>

                            {/* Left-Bordered Subcopy */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="border-l-[3px] border-[#D97706] pl-4 mb-7 max-w-xl"
                            >
                                <p className="text-slate-600 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                                    Find answers to the most common questions about buying, bidding, payments, auctions, and account management on <strong className="font-bold text-[#0B1E3D]">BidDrive</strong>.
                                </p>
                            </motion.div>

                            {/* Search Input */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="relative max-w-xl"
                            >
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    placeholder="Search for questions, topics or keywords..."
                                    className="w-full h-12 sm:h-14 pl-4 sm:pl-5 pr-14 rounded-2xl border border-slate-200/90 bg-white text-slate-700 text-xs sm:text-sm outline-none shadow-[0_8px_24px_-10px_rgba(11,30,61,0.1)] focus:border-[#D97706] focus:ring-4 focus:ring-amber-500/15 transition-all"
                                />

                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    aria-label="Search FAQs"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0B1E3D] hover:bg-[#D97706] flex items-center justify-center transition-colors duration-200 cursor-pointer"
                                >
                                    <Search
                                        size={17}
                                        className="text-white"
                                    />
                                </motion.button>
                            </motion.div>

                            {/* Stats */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, y: 16 },
                                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                }}
                                className="flex flex-wrap gap-3.5 sm:gap-4 mt-7"
                            >
                                <div className="bg-white/90 rounded-2xl border border-slate-200/80 px-4 py-3 shadow-2xs min-w-32.5">
                                    <h3 className="text-lg sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                                        {isLoading ? "..." : total}
                                    </h3>
                                    <p className="text-xs text-slate-500 font-medium">
                                        FAQs Available
                                    </p>
                                </div>

                                <div className="bg-white/90 rounded-2xl border border-slate-200/80 px-4 py-3 shadow-2xs min-w-32.5">
                                    <h3 className="text-lg sm:text-2xl font-extrabold text-[#D97706] tracking-tight">
                                        24/7
                                    </h3>
                                    <p className="text-xs text-slate-500 font-medium">
                                        Customer Support
                                    </p>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Right Image */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
                            className="lg:col-span-5 relative flex justify-center lg:justify-end"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-6 rounded-full bg-amber-200/25 blur-2xl"
                            />
                            <img
                                src={CarImg}
                                alt="FAQ Banner"
                                className="relative z-10 w-full max-w-xs sm:max-w-sm lg:max-w-lg object-contain drop-shadow-md"
                            />
                        </motion.div>

                    </div>
                </div>
            </div>

            {/* features */}
            <section className="w-full py-10 sm:py-14">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.1, delayChildren: 0.06 },
                            },
                        }}
                        className="rounded-2xl sm:rounded-3xl bg-white shadow-[0_12px_32px_-12px_rgba(11,30,61,0.12)] p-4 sm:p-6 lg:p-7"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-0">
                            {supportItems.map((item, index) => {
                                const Icon = item.icon;

                                return (
                                    <motion.div
                                        key={index}
                                        variants={{
                                            hidden: { opacity: 0, y: 18 },
                                            visible: {
                                                opacity: 1,
                                                y: 0,
                                                transition: { type: "spring", stiffness: 270, damping: 22 },
                                            },
                                        }}
                                        whileHover={{ y: -3 }}
                                        className={`group flex items-start gap-3.5 sm:gap-4 p-3.5 sm:p-5 rounded-xl lg:rounded-none transition-all duration-200 bg-slate-50/70 sm:bg-transparent hover:bg-slate-50 ${index !== supportItems.length - 1
                                            ? "lg:border-r lg:border-slate-200/70 lg:pr-6"
                                            : ""
                                            } ${index !== 0 ? "lg:pl-6" : ""}`}
                                    >
                                        {/* Icon */}
                                        <div className="shrink-0">
                                            <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-white sm:bg-[#0B1E3D]/7 group-hover:bg-[#0B1E3D] flex items-center justify-center shadow-2xs transition-all duration-200 group-hover:scale-105">
                                                <Icon
                                                    size={22}
                                                    className="text-[#D97706] group-hover:text-white transition-colors duration-200"
                                                    strokeWidth={2}
                                                />
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-[#0B1E3D] text-xs sm:text-sm leading-snug transition-colors duration-200">
                                                {item.title}
                                            </h3>

                                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                                {item.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* faqs */}
            <section className="w-full bg-slate-50/70 py-10 sm:py-14 lg:py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 flex flex-col lg:flex-row gap-6 sm:gap-8 items-start">

                    <motion.aside
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="w-full lg:w-1/3 flex flex-row lg:flex-col gap-2 sm:gap-2.5 overflow-x-auto lg:overflow-x-visible no-scrollbar lg:sticky lg:top-24 h-fit pb-2 lg:pb-0"
                    >
                        <h3 className="hidden lg:flex items-center gap-2 text-[11px] font-bold text-[#0B1E3D] uppercase tracking-widest mb-3 px-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                            Browse All Categories
                        </h3>

                        {isLoading ? (
                            [1, 2, 3, 4, 5].map((n) => (
                                <div
                                    key={n}
                                    className="h-14 lg:h-16 w-48 lg:w-full shrink-0 rounded-2xl bg-white shadow-2xs animate-pulse"
                                />
                            ))
                        ) : (
                            allCategories.map((tab) => {
                                const Icon = tab.icon;
                                const isSelected = !isSearching && selectedCat === tab.id;

                                return (
                                    <motion.button
                                        key={tab.id}
                                        type="button"
                                        whileHover={{ x: 2 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleSelectCat(tab.id)}
                                        className={`group flex items-center gap-3 sm:gap-3.5 shrink-0 lg:shrink w-auto lg:w-full px-4 py-3 lg:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer ${isSelected
                                            ? "bg-[#0B1E3D] text-white shadow-[0_10px_24px_-10px_rgba(11,30,61,0.45)]"
                                            : "bg-white/80 lg:bg-white hover:bg-white text-[#0B1E3D] shadow-[0_6px_20px_-10px_rgba(11,30,61,0.08)] hover:shadow-[0_12px_26px_-10px_rgba(11,30,61,0.14)]"
                                            }`}
                                    >
                                        {/* Icon Badge */}
                                        <span
                                            className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 transition-colors duration-200 ${isSelected
                                                ? "bg-[#D97706] text-white"
                                                : "bg-slate-100 text-[#0B1E3D] group-hover:bg-amber-50 group-hover:text-[#D97706]"
                                                }`}
                                        >
                                            <Icon />
                                        </span>

                                        {/* Title & Count */}
                                        <div className="text-left min-w-0 flex-1">
                                            <h4
                                                className={`text-xs sm:text-sm font-bold leading-snug truncate ${isSelected ? "text-white" : "text-[#0B1E3D]"
                                                    }`}
                                            >
                                                {tab.title}
                                            </h4>
                                            <p
                                                className={`text-[11px] font-medium ${isSelected ? "text-amber-300" : "text-slate-500"}`}
                                            >
                                                {countLabel(tab.count)}
                                            </p>
                                        </div>

                                        {isSelected && (
                                            <span
                                                aria-hidden="true"
                                                className="hidden lg:inline-block ml-auto text-[#F59E0B] font-bold text-sm"
                                            >
                                                →
                                            </span>
                                        )}
                                    </motion.button>
                                );
                            })
                        )}
                    </motion.aside>

                    {/* Right FAQ Accordion Column */}
                    <div className="w-full lg:w-2/3">
                        {isSearching && !isLoading && (
                            <div className="mb-4 px-1 flex items-center justify-between gap-2">
                                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                                    <strong className="font-bold text-[#0B1E3D]">{countLabel(getFilteredFaqs.length)}</strong>{" "}
                                    found for &ldquo;<span className="text-[#D97706] font-semibold">{searchInput.trim()}</span>&rdquo;
                                </p>
                            </div>
                        )}

                        <div className="space-y-3 sm:space-y-3.5">
                            {isLoading ? (
                                [1, 2, 3, 4, 5].map((n) => (
                                    <div
                                        key={n}
                                        className="h-16 rounded-2xl bg-white shadow-2xs animate-pulse"
                                    />
                                ))
                            ) : isError ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-center py-12 sm:py-16 bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)] px-5"
                                >
                                    <h2 className="text-base sm:text-lg font-bold text-[#0B1E3D] mb-1">
                                        Could not load FAQs
                                    </h2>
                                    <p className="text-slate-500 text-xs sm:text-sm max-w-xs mx-auto">
                                        Please check your connection and try again.
                                    </p>
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => refetch()}
                                        className="mt-5 px-5 py-2.5 rounded-xl bg-[#0B1E3D] hover:bg-[#D97706] text-white text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer"
                                    >
                                        Try again
                                    </motion.button>
                                </motion.div>
                            ) : getFilteredFaqs.length > 0 ? (
                                <motion.div
                                    key={`${selectedCat}-${isSearching ? searchInput : "cat"}`}
                                    initial="hidden"
                                    animate="visible"
                                    variants={{
                                        hidden: { opacity: 0 },
                                        visible: {
                                            opacity: 1,
                                            transition: { staggerChildren: 0.05 },
                                        },
                                    }}
                                    className="space-y-3 sm:space-y-3.5"
                                >
                                    {getFilteredFaqs.map((item) => {
                                        const isOpen = openId === item._id;

                                        return (
                                            <motion.div
                                                key={item._id}
                                                variants={{
                                                    hidden: { opacity: 0, y: 12 },
                                                    visible: {
                                                        opacity: 1,
                                                        y: 0,
                                                        transition: { type: "spring", stiffness: 280, damping: 24 },
                                                    },
                                                }}
                                                className={`rounded-2xl bg-white transition-all duration-200 overflow-hidden ${isOpen
                                                    ? "shadow-[0_14px_32px_-12px_rgba(11,30,61,0.14)]"
                                                    : "shadow-[0_8px_24px_-12px_rgba(11,30,61,0.08)] hover:shadow-[0_12px_28px_-12px_rgba(11,30,61,0.13)]"
                                                    }`}
                                            >
                                                {/* Question Row */}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleFAQ(item._id)}
                                                    aria-expanded={isOpen}
                                                    className={`w-full flex justify-between items-center gap-4 px-4 sm:px-6 py-4 sm:py-4.5 text-left transition-colors duration-200 cursor-pointer group ${isOpen ? "bg-amber-50/45" : "hover:bg-slate-50/80"
                                                        }`}
                                                >
                                                    <h2
                                                        className={`text-xs sm:text-sm md:text-[15px] font-bold leading-snug transition-colors duration-200 ${isOpen
                                                            ? "text-[#D97706]"
                                                            : "text-[#0B1E3D] group-hover:text-[#D97706]"
                                                            }`}
                                                    >
                                                        {item.question}
                                                    </h2>

                                                    <span
                                                        className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors duration-200 ${isOpen
                                                            ? "bg-[#D97706] text-white"
                                                            : "bg-slate-100 text-[#0B1E3D] group-hover:bg-amber-50 group-hover:text-[#D97706]"
                                                            }`}
                                                    >
                                                        {isOpen ? (
                                                            <FaMinus className="text-xs" />
                                                        ) : (
                                                            <FaPlus className="text-xs" />
                                                        )}
                                                    </span>
                                                </button>

                                                {/* Smooth Answer Accordion */}
                                                <AnimatePresence initial={false}>
                                                    {isOpen && (
                                                        <motion.div
                                                            key="answer"
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: "auto", opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ duration: 0.24, ease: "easeInOut" }}
                                                            className="overflow-hidden"
                                                        >
                                                            <div className="text-slate-600 text-xs sm:text-sm px-4 sm:px-6 pb-4 sm:pb-5 pt-3 bg-white leading-relaxed whitespace-pre-line">
                                                                {item.answer}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </motion.div>
                                        );
                                    })}
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-center py-12 sm:py-16 bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)] px-5"
                                >
                                    <h2 className="text-base sm:text-lg font-bold text-[#0B1E3D] mb-1">
                                        {isSearching ? "No results found" : "No FAQs yet"}
                                    </h2>
                                    <p className="text-slate-500 text-xs sm:text-sm max-w-xs mx-auto">
                                        {isSearching
                                            ? "Try different keywords, or browse a category."
                                            : "Please check back soon."}
                                    </p>
                                </motion.div>
                            )}
                        </div>
                    </div>

                </div>
            </section>

            {/* footer */}
            <section className="w-full py-10 sm:py-14 bg-[#0B1E3D] relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#D97706]/15 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-sky-400/10 blur-3xl"
                />

                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="rounded-2xl sm:rounded-3xl bg-white/5 backdrop-blur-md p-5 sm:p-7 lg:p-8 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6"
                    >
                        {/* Left Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -14 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="flex flex-col sm:flex-row items-center sm:items-start lg:items-center text-center sm:text-left gap-4 sm:gap-5"
                        >
                            <div className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#D97706]/15 flex items-center justify-center text-[#F59E0B] shadow-inner">
                                <Headset size={28} />
                            </div>

                            <div>
                                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] mb-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                                    Dedicated Assistance
                                </span>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-1">
                                    Can&apos;t find what you&apos;re <span className="text-[#F59E0B]">looking for?</span>
                                </h2>
                                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-xl">
                                    Our support team is ready to help you with any other questions you may have.
                                </p>
                            </div>
                        </motion.div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto shrink-0">
                            <motion.button
                                type="button"
                                whileHover={{ scale: 1.02, y: -1 }}
                                whileTap={{ scale: 0.97 }}
                                className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 text-white transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Headset size={17} />
                                <span>Contact Support</span>
                            </motion.button>

                            <motion.button
                                type="button"
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                className="bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white text-xs sm:text-sm px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#D97706]/25 cursor-pointer"
                            >
                                <MessageSquare size={17} />
                                <span>Live Chat</span>
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

            <HelpChatBot />
        </section>
    );
}

export default FAQs;