
import React, { useRef, useState, useEffect } from 'react';
import {
    LayoutGrid, List, Heart, MapPin, User, Calendar, CheckCircle, Bell,
    CalendarClock, BellRing, FileCheck2, Wallet, Sparkles, ArrowUpRight
} from 'lucide-react';
import {
    SlidersHorizontal,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { HiChevronDown } from 'react-icons/hi';
import BuyerUpcomingAuctionsCalender from './BuyerUpcomingAuctionsCalender';
import PageLoader from '../../SharedComponents/PageLoader';
import { motion, AnimatePresence } from 'framer-motion';

import { useGetAllAuctions } from '../../../hook/useAuction';
import { formatLabel } from '../../../utils/formatters';
import { AuctionCountdown } from '../BuyerLiveAuctions/BuyerLiveAuctions';
import { getPaginationRange } from '../../utils/getPaginationRange';
import FilterDropdown from '../BuyerSharedComponents/FilterDropdown';
import { useToggleWatchlist } from '../../../hook/useWatchlist';
import { toast } from 'react-toastify';
import Pagination from '../BuyerSharedComponents/Pagination';

// ===== Single Dropdown =====
function CustomDropdown({ label, options, placeholder }) {

    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(placeholder);
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="mb-5" ref={ref}>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">{label}</label>
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]/20"
                >
                    <span className={selected === placeholder ? 'text-slate-400' : 'text-slate-700'}>
                        {selected}
                    </span>
                    <HiChevronDown
                        className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
                        size={18}
                    />
                </button>

                {open && (
                    <ul className="absolute z-10 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                        {options.map((option) => (
                            <li key={option}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelected(option);
                                        setOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 ${selected === option ? 'text-[#D97706] font-medium bg-orange-50' : 'text-slate-700'
                                        }`}
                                >
                                    {option}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

const upcomingTipsData = [
    {
        icon: Heart,
        title: 'Save to Watchlist',
        description: 'Bookmark vehicles early to track starting bids and lot updates in one place.',
    },
    {
        icon: FileCheck2,
        title: 'Inspect Reports & VIN',
        description: 'Review inspection notes, mileage, and service history before bidding opens.',
    },
    {
        icon: Wallet,
        title: 'Pre-Set Your Max Bid',
        description: 'Decide your target budget and deposit readiness ahead of auction day.',
    },
    {
        icon: BellRing,
        title: 'Enable Start Alerts',
        description: 'Get notified right before the live bidding room opens for your saved lots.',
    },
];

const filterConfig = [
    {
        label: 'Sort By',
        key: 'sortBy',
        options: ['price_low_high', 'price_high_low', 'newest',],
    },
];

const mapFiltersToParams = (filters) => {
    const params = {};
    if (filters.sortBy) params.sortBy = filters.sortBy;
    return params;
};

function BuyerUpcomingAuctions({ setCurrentPage, setSelectedVehicleId, setPreviousPage }) {

    const [activeTab, setActiveTab] = useState('all');
    const [page, setPage] = useState(1);
    const [view, setView] = useState('grid');
    const [filters, setFilters] = useState({
        sortBy: ''
    });

    const params = mapFiltersToParams(filters);
    const dateFilter = activeTab === 'all' ? '' : activeTab;
    const { data: allAuctions, isLoading, isError } = useGetAllAuctions({ tab: 'upcoming', dateFilter, page, limit: 10, ...params });
    const { mutate: toggleWatchlist, isPending } = useToggleWatchlist();

    const auctions = allAuctions?.data || [];
    const totalPages = allAuctions?.pagination?.totalPages || 1;

    useEffect(() => {
        setPage(1);
    }, [activeTab]);

    const updateFilter = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const tabs = [
        { name: 'all', label: 'All Upcoming', count: 0 },
        { name: 'today', label: 'Today', count: 0 },
        { name: 'this_week', label: 'This Week', count: 0 },
        { name: 'next_week', label: 'Next Week', count: 0 },
    ];

    // watchlist handler
    const handleWatchlistClick = (e, item) => {
        e.stopPropagation();
        toggleWatchlist(item._id, {
            onSuccess: (data) => {
                toast.success(data?.message || 'Watchlist updated successfully');
            },
            onError: (error) => {
                toast.error(
                    error?.response?.data?.message || 'Failed to update watchlist'
                );
            },
        });
    }

    if (isLoading) {
        return (
            <PageLoader
                title="Loading upcoming auctions..."
                subtitle="Fetching scheduled vehicles and auction start times"
            />
        )
    }
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load auctions list</p>;

    return (
        <div className='pb-6'>

            <div className='pb-7'>
                <h1 className='text-slate-800 text-xl md:text-2xl font-bold'>Upcoming Auctions</h1>
                <p className='pt-1 text-gray-600 text-[12px] md:text-sm font-medium'>View and participate in auctions happening soon.</p>
            </div>

            {/* tabs */}
            <div className="flex justify-between items-end border-b border-slate-200 mb-6 overflow-x-auto no-scrollbar">

                <div className="flex gap-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.name}
                            onClick={() => setActiveTab(tab.name)}
                            className={`pb-4 text-[13px] md:text-sm font-semibold transition-all relative whitespace-nowrap
                                ${activeTab === tab.name
                                    ? 'text-[#0B1E3D]'
                                    : 'text-slate-400 hover:text-[#0B1E3D]'
                                }`}
                        >
                            {tab.label}
                            {activeTab === tab.name && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D97706] rounded-t-full" />
                            )}
                        </button>
                    ))}
                </div>

                {/* View Toggle */}
                <div className="hidden md:flex gap-2 border border-slate-200 rounded-lg p-1 mb-2">
                    <button
                        onClick={() => setView('grid')}
                        className={`p-1.5 rounded-md transition-all ${view === 'grid' ? 'bg-[#0B1E3D] text-white' : 'text-slate-400 hover:text-[#0B1E3D]'}`}
                    >
                        <LayoutGrid size={18} />
                    </button>
                    <button
                        onClick={() => setView('list')}
                        className={`p-1.5 rounded-md transition-all ${view === 'list' ? 'bg-[#0B1E3D] text-white' : 'text-slate-400 hover:text-[#0B1E3D]'}`}
                    >
                        <List size={18} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* ============================= LEFT ============================= */}
                <div className="lg:col-span-8">
                    <div className="w-full">
                        {/* Top Sort & Filter Bar */}
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-[0_10px_28px_-18px_rgba(11,30,61,0.14)] sm:flex-row sm:items-center"
                        >
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 md:text-sm">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-[#D97706] ring-1 ring-amber-200/70">
                                    <SlidersHorizontal size={14} />
                                </span>
                                <span>
                                    {auctions?.length > 0 ? (
                                        <>
                                            Showing{' '}
                                            <strong className="font-bold text-[#0B1E3D]">{auctions.length}</strong>{' '}
                                            scheduled {auctions.length === 1 ? 'auction' : 'auctions'}
                                        </>
                                    ) : (
                                        'Upcoming schedule'
                                    )}
                                </span>
                            </div>

                            <div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
                                <span className="whitespace-nowrap text-xs font-semibold text-slate-600 md:text-sm">
                                    Sort by:
                                </span>
                                {filterConfig.map(({ label, key, options }) => (
                                    <div key={key} className="w-full sm:w-44">
                                        <FilterDropdown
                                            label={label}
                                            options={options.map((opt) =>
                                                typeof opt === 'string'
                                                    ? { label: opt, value: opt }
                                                    : opt
                                            )}
                                            value={filters[key]}
                                            onChange={(value) => updateFilter(key, value)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Auction Cards Grid / List */}
                        <div
                            className={`grid gap-6 ${view === 'list' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                                }`}
                        >
                            <AnimatePresence mode="popLayout">
                                {auctions?.length > 0 ? (
                                    auctions.map((item, index) => (
                                        <motion.div
                                            layout
                                            key={item._id || index}
                                            initial={{ opacity: 0, y: 14 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            transition={{
                                                duration: 0.24,
                                                delay: Math.min(index * 0.04, 0.24),
                                                ease: 'easeOut',
                                            }}
                                            whileHover={{ y: -3 }}
                                            className={`group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_32px_-18px_rgba(11,30,61,0.16)] transition-colors duration-200 hover:border-amber-300/90 hover:shadow-[0_20px_44px_-20px_rgba(11,30,61,0.22)] ${view === 'list'
                                                ? 'flex flex-col sm:flex-row'
                                                : 'flex flex-col'
                                                }`}
                                        >
                                            {/* IMAGE */}
                                            <div
                                                className={`relative shrink-0 overflow-hidden bg-slate-100 ${view === 'list'
                                                    ? 'h-52 w-full sm:h-auto sm:w-72 md:w-80'
                                                    : 'h-52 w-full'
                                                    }`}
                                            >
                                                <img
                                                    src={item.images?.[0]?.url || null}
                                                    alt={formatLabel(item.model) || 'Vehicle'}
                                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                />

                                                {/* Image Overlay */}
                                                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0B1E3D]/60 via-transparent to-black/15" />

                                                {/* Countdown Badge */}
                                                <div className="absolute top-3 left-3">
                                                    <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#0B1E3D]/90 px-3 py-1.5 text-[10px] font-semibold text-white shadow-md backdrop-blur-md md:text-xs">
                                                        <AuctionCountdown item={item} />
                                                    </div>
                                                </div>

                                                {/* Watchlist Heart Button */}
                                                <motion.button
                                                    type="button"
                                                    onClick={(e) => handleWatchlistClick(e, item)}
                                                    disabled={isPending}
                                                    whileHover={{ scale: 1.08 }}
                                                    whileTap={{ scale: 0.88 }}
                                                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                                                    className={`absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-sm backdrop-blur-md transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${item.isWatchlisted
                                                        ? 'bg-red-500 text-white shadow-red-500/30'
                                                        : 'bg-white/90 text-slate-600 hover:bg-white hover:text-red-500'
                                                        }`}
                                                >
                                                    <Heart
                                                        size={16}
                                                        fill={item.isWatchlisted ? 'currentColor' : 'none'}
                                                        strokeWidth={2.4}
                                                    />
                                                </motion.button>

                                                {/* Listing ID Pill */}
                                                <div className="absolute bottom-3 left-3">
                                                    <span className="inline-flex items-center rounded-lg border border-white/15 bg-[#0B1E3D]/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-300 uppercase backdrop-blur-md">
                                                        {item.listingId || '--'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* CONTENT */}
                                            <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
                                                {/* Top Content */}
                                                <div className="flex-1">
                                                    {/* Business Name + Verified Status */}
                                                    <div className="flex items-start justify-between gap-3">
                                                        <h3 className="line-clamp-1 text-base font-bold text-[#0B1E3D] transition-colors group-hover:text-[#D97706] md:text-lg">
                                                            {item.sellerInfo?.businessName || 'Business Name'}
                                                        </h3>

                                                        {item.status === 'approved' && (
                                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                                <CheckCircle size={12} />
                                                                Verified
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Location + Seller */}
                                                    <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs md:text-sm">
                                                        <div className="flex items-center gap-1.5 text-slate-600">
                                                            <MapPin size={14} className="shrink-0 text-[#D97706]" />
                                                            <span>
                                                                {formatLabel(item.emirate)}, {formatLabel(item.city)}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-1.5 text-slate-500">
                                                            <User size={14} className="shrink-0 text-slate-400" />
                                                            <span className="font-medium text-slate-700">
                                                                {item.sellerInfo?.fullName || '--'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Description */}
                                                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500 md:text-sm">
                                                        {item.sellerInfo?.businessDescription ||
                                                            'No business description available.'}
                                                    </p>
                                                </div>

                                                {/* Footer: Date/Time + CTA */}
                                                <div className="mt-4 border-t border-slate-100 pt-4">
                                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                        {/* Auction Date & Time */}
                                                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/75 bg-slate-50/90 px-3 py-2">
                                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#D97706] ring-1 ring-amber-200/70">
                                                                <Calendar size={14} />
                                                            </span>

                                                            <div className="leading-tight">
                                                                <p className="text-xs font-bold text-[#0B1E3D]">
                                                                    {new Date(item.auctionStartDateTime).toLocaleDateString(
                                                                        'en-GB',
                                                                        {
                                                                            timeZone: 'Asia/Dubai',
                                                                            day: '2-digit',
                                                                            month: 'short',
                                                                            year: 'numeric',
                                                                        }
                                                                    )}
                                                                </p>

                                                                <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                                                                    {new Date(item.auctionStartDateTime).toLocaleTimeString(
                                                                        'en-US',
                                                                        {
                                                                            timeZone: 'Asia/Dubai',
                                                                            hour: '2-digit',
                                                                            minute: '2-digit',
                                                                            hour12: true,
                                                                        }
                                                                    )}{' '}
                                                                    GST
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {/* CTA Button */}
                                                        <motion.button
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedVehicleId(item._id);
                                                                setPreviousPage('upcoming-auctions');
                                                                setCurrentPage('browse-auctions-detail');
                                                            }}
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.97 }}
                                                            transition={{ type: 'spring', stiffness: 430, damping: 24 }}
                                                            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] px-4.5 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgba(217,119,6,0.55)] transition-all duration-200 hover:from-[#0B1E3D] hover:to-[#132F5E] hover:shadow-[0_10px_24px_-8px_rgba(11,30,61,0.45)] sm:w-auto"
                                                        >
                                                            <span>View Auction</span>
                                                            <ArrowUpRight size={14} />
                                                        </motion.button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <motion.div
                                        key="empty-upcoming"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.24 }}
                                        className="col-span-full flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-xs"
                                    >
                                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B1E3D] text-amber-400 shadow-sm">
                                            <Calendar size={26} />
                                        </div>

                                        <h3 className="text-base font-bold text-[#0B1E3D] sm:text-lg">
                                            No Upcoming Auctions
                                        </h3>

                                        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
                                            There are currently no upcoming auctions available. Please check back later for new auctions.
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Clean Single-Layer Pagination */}
                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onPageChange={(nextPage) => setPage(nextPage)}
                        />
                    </div>
                </div>

                {/* ============================= RIGHT ============================= */}
                <div className="lg:col-span-4 flex flex-col gap-6">

                    {/* Upcoming Auction Prep Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24, ease: 'easeOut' }}
                        className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-100 bg-amber-50">
                                    <CalendarClock className="h-5 w-5 text-[#D97706]" />
                                </div>

                                <div>
                                    <h2 className="text-base font-bold text-[#0B1E3D]">
                                        Upcoming Auction Prep
                                    </h2>
                                    <p className="mt-0.5 text-[10px] text-slate-400">
                                        Get ready before bidding goes live
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-full border border-amber-100 bg-amber-50 px-2.5 py-1 text-[9px] font-bold tracking-wider text-[#D97706] uppercase">
                                Prep
                            </span>
                        </div>

                        {/* Tips List */}
                        <div className="space-y-3 px-4 py-5">
                            {upcomingTipsData.map((tip, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.2,
                                        delay: index * 0.05,
                                        ease: 'easeOut',
                                    }}
                                    whileHover={{ x: 2 }}
                                    className="group flex gap-3.5 rounded-xl border border-transparent p-3 transition-all duration-200 hover:border-amber-100 hover:bg-amber-50/40"
                                >
                                    {/* Icon */}
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-[#D97706] transition-all duration-200 group-hover:border-amber-100 group-hover:bg-white">
                                        <tip.icon className="h-5 w-5" />
                                    </div>

                                    {/* Content */}
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-bold text-slate-300">
                                                0{index + 1}
                                            </span>

                                            <h3 className="text-xs font-bold text-[#0B1E3D] md:text-sm">
                                                {tip.title}
                                            </h3>
                                        </div>

                                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500 md:text-xs">
                                            {tip.description}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Bottom Note */}
                        <div className="mx-5 mb-5 flex items-center gap-3 rounded-xl bg-[#0B1E3D] p-3">
                            <BellRing className="h-4 w-4 shrink-0 text-amber-400" />

                            <p className="text-[10px] leading-relaxed text-slate-300">
                                Shortlist early, verify vehicle reports, and join the room on time.
                            </p>
                        </div>
                    </motion.div>

                    {/* calender */}
                    <BuyerUpcomingAuctionsCalender />

                    {/* Manage Notification Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.26, ease: 'easeOut' }}
                        whileHover={{ y: -2 }}
                        className="group relative max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_14px_38px_-18px_rgba(11,30,61,0.16)] transition-colors duration-200 hover:border-amber-200/90"
                    >
                        {/* Top Navy-Amber Accent Line */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#0B1E3D]"
                        />

                        {/* Subtle Decorative Glow */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-400/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                        />

                        {/* Header Row: Animated Bell Badge + Live Tag */}
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <motion.div
                                whileHover={{ rotate: [0, -14, 14, -8, 8, 0] }}
                                transition={{ duration: 0.5, ease: 'easeInOut' }}
                                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1E3D] text-amber-400 shadow-xs ring-1 ring-amber-400/20"
                            >
                                <Bell className="h-5 w-5" />
                            </motion.div>

                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#B45309] uppercase">
                                <Sparkles className="h-3 w-3 text-[#D97706]" />
                                Smart Alerts
                            </span>
                        </div>

                        {/* Title & Description */}
                        <h3 className="text-lg font-bold tracking-tight text-[#0B1E3D]">
                            Never Miss an Auction
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                            Get notified about upcoming auctions that match your preferences.
                        </p>

                        {/* Quick Alert Tags */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                            {['Saved Makes', 'Lot Start', 'Price Drops'].map((tag) => (
                                <span
                                    key={tag}
                                    className="rounded-lg border border-slate-200/80 bg-slate-50/90 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>

                        {/* Action Button */}
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 430, damping: 24 }}
                            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0B1E3D] bg-[#0B1E3D] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-10px_rgba(11,30,61,0.5)] transition-all duration-200 hover:border-[#D97706] hover:bg-[#D97706] hover:shadow-[0_10px_24px_-10px_rgba(217,119,6,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                        >
                            <Bell size={16} className="shrink-0" />
                            <span>Manage Notifications</span>
                            <ArrowUpRight size={15} className="shrink-0 opacity-85" />
                        </motion.button>
                    </motion.div>
                </div>

            </div>
        </div>
    )
}

export default BuyerUpcomingAuctions;