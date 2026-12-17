
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    HiOutlineTruck, HiViewGrid, HiViewList, HiCamera, HiOutlineAdjustments, HiX,
} from 'react-icons/hi';
import { IoCarSportOutline, IoCashOutline, IoHammerOutline, IoPeopleOutline } from 'react-icons/io5';
import { ChevronRight, Settings, Fuel, GitBranch, Gauge } from "lucide-react";
import { PiCarFill } from 'react-icons/pi';
import { HiOutlineXCircle, HiOutlineExclamationCircle, HiOutlineChartBar } from 'react-icons/hi';

import AuctionBottomFeaturesBar from './SharedComponents/AuctionBottomFeaturesBar';
import SearchBar from './SharedComponents/SearchBar';
import FilterDropdown from './SharedComponents/FilterDropdown';
import AuctionSideFilter from './SharedComponents/AuctionSideFilter';
import Pagination from './Pagination';
import Loader from './Loader';
import { motion, AnimatePresence } from 'framer-motion';

import { formatDateTime, formatLabel, formatPrice } from '../utils/formatters';
import { useGetPublicAuctions, useGetPublicAuctionStats } from '../hook/useAuction';

const MAKE_LABELS = {
    toyota: 'Toyota', nissan: 'Nissan', honda: 'Honda', mercedes: 'Mercedes-Benz', bmw: 'BMW',
    land_rover: 'Land Rover', lexus: 'Lexus', mitsubishi: 'Mitsubishi', hyundai: 'Hyundai', kia: 'Kia',
    audi: 'Audi', ford: 'Ford', chevrolet: 'Chevrolet', porsche: 'Porsche', volkswagen: 'Volkswagen',
    gmc: 'GMC', jeep: 'Jeep', mazda: 'Mazda', tesla: 'Tesla', ferrari: 'Ferrari',
    lamborghini: 'Lamborghini', bentley: 'Bentley', other: 'Other',
};

const makeLabel = (v) =>
    MAKE_LABELS[v] || String(v || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const AnimatedStatisticsCard = ({ title, stats }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 290, damping: 24 }}
            whileHover={{ y: -2 }}
            className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors duration-200 hover:border-slate-300 hover:shadow-md sm:p-5"
        >
            <div className="mb-4 flex items-center gap-2">
                <h3 className="truncate text-sm font-bold tracking-tight text-[#0F172A] sm:text-base">
                    {title}
                </h3>
            </div>

            <div className="space-y-2.5">
                {stats.map((stat, idx) => (
                    <motion.div
                        key={stat.label || idx}
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                            type: 'spring',
                            stiffness: 310,
                            damping: 24,
                            delay: idx * 0.05,
                        }}
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.985 }}
                        className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-transparent bg-slate-50/60 px-2.5 py-2 transition-colors duration-200 hover:border-amber-200/70 hover:bg-amber-50/40"
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <motion.span
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-2xs ring-1 ring-slate-200/70"
                            >
                                {stat.icon}
                            </motion.span>

                            <span className="truncate text-xs font-medium text-slate-600 transition-colors group-hover:text-slate-700 sm:text-sm">
                                {stat.label}
                            </span>
                        </div>

                        <motion.span
                            initial={{ opacity: 0, scale: 0.92 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{
                                type: 'spring',
                                stiffness: 340,
                                damping: 22,
                                delay: idx * 0.05 + 0.06,
                            }}
                            className={`shrink-0 text-xs font-bold sm:text-sm ${stat.highlight
                                ? 'text-[#D97706]'
                                : 'text-[#0B1E3D]'
                                }`}
                        >
                            {stat.value}
                        </motion.span>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
};

const RankedListCard = ({
    title,
    items = [],
    labelKey = 'make',
    countKey = 'count',
    titleCase,
}) => {
    const maxCount = Math.max(
        1,
        ...(items?.map((item) => Number(item?.[countKey]) || 0) ?? [1])
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 290, damping: 24, delay: 0.06 }}
            whileHover={{ y: -2 }}
            className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow duration-200 hover:shadow-md"
        >
            <div className="p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold tracking-tight text-[#0B1E3D] sm:text-base">
                        {title}
                    </h3>
                    {items?.length > 0 && (
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                            Top {items.length}
                        </span>
                    )}
                </div>

                <div className="space-y-2.5">
                    {items?.length > 0 ? (
                        items.map((item, i) => {
                            const rawLabel = item?.[labelKey] ?? '';
                            const formattedLabel = titleCase ? titleCase(rawLabel) : rawLabel;
                            const initial =
                                String(formattedLabel || rawLabel || '?')
                                    .trim()
                                    .slice(0, 1)
                                    .toUpperCase() || '?';
                            const numericCount = Number(item?.[countKey]) || 0;
                            const widthPercent = Math.max(
                                10,
                                Math.min(100, Math.round((numericCount / maxCount) * 100))
                            );
                            const isTopOne = i === 0;
                            const isTopThree = i < 3;

                            return (
                                <motion.div
                                    key={rawLabel || i}
                                    initial={{ opacity: 0, x: -8 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, amount: 'some' }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 320,
                                        damping: 24,
                                        delay: i * 0.05,
                                    }}
                                    whileHover={{ x: 2 }}
                                    className="group min-w-0 rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 transition-colors duration-200 hover:border-amber-200/80 hover:bg-amber-50/40"
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        {/* Rank Badge */}
                                        <span
                                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold ${isTopOne
                                                    ? 'bg-[#D97706] text-white shadow-2xs'
                                                    : isTopThree
                                                        ? 'bg-[#0B1E3D] text-amber-300'
                                                        : 'bg-slate-200/80 text-slate-600'
                                                }`}
                                        >
                                            {i + 1}
                                        </span>

                                        {/* Avatar Initial */}
                                        <motion.div
                                            whileHover={{ scale: 1.08, rotate: 4 }}
                                            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-2xs ${isTopOne
                                                    ? 'bg-amber-100 text-[#B45309] ring-1 ring-amber-300/70'
                                                    : 'bg-white text-[#0B1E3D] ring-1 ring-slate-200'
                                                }`}
                                        >
                                            {initial}
                                        </motion.div>

                                        {/* Label */}
                                        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700 transition-colors group-hover:text-[#0B1E3D] sm:text-sm">
                                            {formattedLabel}
                                        </span>

                                        {/* Count Pill */}
                                        <span
                                            className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${isTopOne
                                                    ? 'bg-amber-100/80 text-[#B45309]'
                                                    : 'bg-white text-[#0B1E3D] ring-1 ring-slate-200/80'
                                                }`}
                                        >
                                            {item?.[countKey]}
                                        </span>
                                    </div>

                                    {/* Proportional Volume Bar */}
                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                                        <motion.div
                                            initial={{ scaleX: 0 }}
                                            whileInView={{ scaleX: widthPercent / 100 }}
                                            viewport={{ once: true, amount: 'some' }}
                                            transition={{
                                                type: 'spring',
                                                stiffness: 240,
                                                damping: 26,
                                                delay: i * 0.06 + 0.1,
                                            }}
                                            className={`h-full origin-left rounded-full ${isTopOne
                                                    ? 'bg-linear-to-r from-[#D97706] to-amber-400'
                                                    : 'bg-[#0B1E3D]/75 group-hover:bg-[#D97706]'
                                                }`}
                                        />
                                    </div>
                                </motion.div>
                            );
                        })
                    ) : (
                        <p className="py-2 text-xs text-slate-400">No data available.</p>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

const tabs = [
    { key: 'all', label: 'All Ended', status: 'ended' },
    { key: 'sold', label: 'Sold', status: 'sold' },
    { key: 'unsold', label: 'Not Sold', status: 'unsold' },
    { key: 'not-met', label: 'Reserve Not Met', status: 'reserve-not-met' },
];

const filterConfig = [
    {
        label: 'Sort By',
        key: 'sortBy',
        options: [
            { label: 'Recently Ended', value: 'recently_ended' },
            { label: 'Price: Low to High', value: 'price_low' },
            { label: 'Price: High to Low', value: 'price_high' },
        ],
    },
];

const getStatusBadge = (status) => {
    if (status === 'sold') {
        return {
            bg: 'bg-emerald-600', text: 'Sold'
        };
    }

    if (status === 'unsold') {
        return {
            bg: 'bg-red-600', text: 'Not Sold'
        };
    }

    if (status === 'reserve-not-met') {
        return {
            bg: 'bg-amber-500', text: 'Reserve Not Met'
        };
    }

    if (status === 'canceled') {
        return {
            bg: 'bg-slate-600', text: 'Cancelled'
        };
    }

    return {
        bg: 'bg-slate-500', text: 'Ended'
    };
};

// sidebar filter
const dayRange = (dateStr) => {
    if (!dateStr) return {};
    const from = new Date(dateStr); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(to.getDate() + 1);
    return { from: from.toISOString(), to: to.toISOString() };
};

const fmt = (v) => (v == null ? '--' : Number(v).toLocaleString());
const compact = (n) => {
    if (n == null) return '--';
    if (n >= 1e6) return `AED ${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `AED ${(n / 1e3).toFixed(1)}K`;
    return `AED ${n}`;
};

function EndedAuctions() {

    const navigate = useNavigate();

    const [sidebarFilters, setSidebarFilters] = useState({});
    const [view, setView] = useState('grid');
    const [activeTab, setActiveTab] = useState('all');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filters, setFilters] = useState({ sortBy: 'recently_ended' });
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const status = tabs.find((t) => t.key === activeTab).status;
    const endRange = dayRange(sidebarFilters.endDate);

    const { data, isLoading, isError } = useGetPublicAuctions({
        status, page, limit: 10, search: debouncedSearch, sort: filters.sortBy,
        category: sidebarFilters.vehicleType,
        make: sidebarFilters.make,
        fuelType: sidebarFilters.fuelType,
        emirate: sidebarFilters.emirate,
        minPrice: sidebarFilters.minPrice,
        maxPrice: sidebarFilters.maxPrice,
        endFrom: endRange.from,
        endTo: endRange.to,
    });
    const { data: s } = useGetPublicAuctionStats('ended');

    const endedVehicles = data?.data ?? [];
    const totalPages = data?.pagination?.totalPages || 1;

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [filters, debouncedSearch, activeTab]);

    const updateFilter = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    if (isLoading) return <Loader />
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load ended auctions</p>;

    const stats = [
        { label: 'Total Ended Auctions', value: fmt(s?.auctions), icon: <IoHammerOutline className="text-blue-600" />, bgColor: 'bg-blue-50' },
        { label: 'Sold Vehicles', value: fmt(s?.sold), icon: <IoCarSportOutline className="text-emerald-600" />, bgColor: 'bg-emerald-50' },
        { label: 'Total Bids', value: fmt(s?.totalBids), icon: <IoPeopleOutline className="text-purple-600" />, bgColor: 'bg-purple-50' },
        { label: 'Total Sales Value', value: compact(s?.salesValue), icon: <IoCashOutline className="text-orange-600" />, bgColor: 'bg-orange-50' },
    ];

    const finished = (s?.sold || 0) + (s?.unsold || 0) + (s?.reserveNotMet || 0);

    const statisticsStats = [
        { icon: <PiCarFill className="text-green-500" size={18} />, label: 'Sold Vehicles', value: fmt(s?.sold) },
        { icon: <HiOutlineXCircle className="text-green-500" size={18} />, label: 'Not Sold', value: fmt(s?.unsold) },
        { icon: <HiOutlineExclamationCircle className="text-green-500" size={18} />, label: 'Reserve Not Met', value: fmt(s?.reserveNotMet) },
        {
            icon: <HiOutlineChartBar className="text-green-500" size={18} />,
            label: 'Sell-through Rate',
            value: finished ? `${Math.round(((s?.sold || 0) / finished) * 100)}%` : '--',
            highlight: true,
        },
    ];

    const topMakes = s?.topMakes ?? [];
    const titleCase = (v) => String(v || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    return (
        <section className="w-full overflow-x-clip bg-slate-50/40">
            <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-5 lg:px-6">

                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 290, damping: 24 }}
                    className="mb-6 w-full min-w-0 sm:mb-8"
                >
                    <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.05 }}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-100/90 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-700 uppercase shadow-2xs sm:gap-2 sm:px-3 sm:text-[11px]"
                    >
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.12 }}
                            className="h-2 w-2 shrink-0 rounded-full bg-slate-600"
                        />
                        <span className="truncate">Auction Archive</span>
                    </motion.div>

                    <div className="mt-2 flex items-center gap-2.5 sm:mt-2.5 sm:gap-3">
                        <motion.span
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 22, delay: 0.08 }}
                            className="h-6 w-1 shrink-0 origin-top rounded-full bg-[#D97706] sm:h-8"
                        />

                        <motion.h1
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
                            className="min-w-0 truncate text-xl font-extrabold tracking-tight text-[#0B1E3D] sm:text-3xl"
                        >
                            Ended Auctions
                        </motion.h1>
                    </div>

                    <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 280, damping: 26, delay: 0.15 }}
                        className="mt-1 pl-3.5 text-xs leading-relaxed text-slate-500 sm:mt-1.5 sm:pl-4 sm:text-sm md:text-[15px]"
                    >
                        Browse vehicles from completed auctions.
                    </motion.p>
                </motion.div>

                {/* Stats Grid — Navy Header + Crisp White Card with Motion */}
                <div className="grid grid-cols-2 gap-3.5 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{
                                type: 'spring',
                                stiffness: 280,
                                damping: 22,
                                mass: 0.9,
                                delay: index * 0.07,
                            }}
                            whileHover="hovered"
                            whileTap={{ scale: 0.975 }}
                            className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_30px_-18px_rgba(11,30,61,0.18)] transition-colors duration-200 hover:border-[#D97706] hover:shadow-[0_20px_42px_-18px_rgba(11,30,61,0.26)]"
                        >
                            {/* Top Navy Header Strip */}
                            <div className="relative flex items-center justify-between gap-2 bg-[#0B1E3D] px-3.5 py-2.5 text-white sm:px-4">
                                <span className="inline-flex min-w-0 items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-200 uppercase">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                                    <span className="truncate">{stat.label}</span>
                                </span>

                                <motion.div
                                    variants={{
                                        hovered: { scale: 1.15, rotate: -10 },
                                    }}
                                    transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm shadow-2xs ${stat.bgColor}`}
                                >
                                    {stat.icon}
                                </motion.div>

                                {/* Amber Sweep Bar Under Navy Header */}
                                <motion.span
                                    variants={{
                                        hovered: { scaleX: 1, opacity: 1 },
                                    }}
                                    initial={{ scaleX: 0, opacity: 0 }}
                                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-linear-to-r from-[#D97706] via-amber-400 to-amber-300"
                                />
                            </div>

                            {/* Body: Primary Metric Value + Footer Metadata */}
                            <motion.div
                                variants={{
                                    hovered: { y: -2 },
                                }}
                                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                className="flex flex-1 flex-col justify-between p-4 sm:p-5"
                            >
                                <motion.p
                                    initial={{ opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 'some' }}
                                    transition={{
                                        duration: 0.35,
                                        ease: [0.22, 1, 0.36, 1],
                                        delay: index * 0.07 + 0.1,
                                    }}
                                    className="truncate text-2xl font-extrabold tracking-tight text-[#0B1E3D] tabular-nums sm:text-3xl"
                                >
                                    {stat.value}
                                </motion.p>

                                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                                    <span className="truncate font-medium text-slate-400">
                                        Auction Summary
                                    </span>

                                    <motion.span
                                        variants={{
                                            hovered: { x: 3 },
                                        }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                        className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309] ring-1 ring-inset ring-amber-200/80 transition-colors group-hover:bg-[#D97706] group-hover:text-white group-hover:ring-[#D97706]"
                                    >
                                        Live Data
                                    </motion.span>
                                </div>
                            </motion.div>
                        </motion.div>
                    ))}
                </div>

                {/* Two-column layout */}
                <div className="mt-10 flex flex-col gap-6 md:mt-14 lg:flex-row lg:items-start">

                    {/* =========================== Left =========================== */}
                    <div className="w-full min-w-0 space-y-4 lg:w-[70%]">

                        {/* Tabs */}
                        <div className="overflow-x-auto border-b border-slate-200">
                            <div className="flex min-w-max gap-6">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold whitespace-nowrap transition-colors ${activeTab === tab.key
                                            ? 'border-[#D97706] text-[#D97706]'
                                            : 'border-transparent text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Search + Filters + Mobile Filter Btn + Desktop View Toggle */}
                        <div className="mt-4 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                            <div className="relative w-full min-w-0 sm:flex-1">
                                {SearchBar && (
                                    <SearchBar
                                        placeholder="Search by make, model, year or listing ID..."
                                        value={search}
                                        onChange={(value) => setSearch(value)}
                                    />
                                )}
                            </div>

                            <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
                                {filterConfig.map(({ label, key, options }) => (
                                    <div key={key} className="min-w-0 flex-1 sm:flex-initial">
                                        {FilterDropdown && (
                                            <FilterDropdown
                                                label={label}
                                                options={options}
                                                value={filters[key]}
                                                onChange={(value) => updateFilter(key, value)}
                                            />
                                        )}
                                    </div>
                                ))}

                                {/* Mobile & Tablet Filter Button */}
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                                    onClick={() => setMobileFilterOpen(true)}
                                    className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#0B1E3D] shadow-2xs transition-colors hover:border-[#D97706] hover:bg-amber-50/60 hover:text-[#D97706] lg:hidden"
                                >
                                    <HiOutlineAdjustments size={18} className="text-[#D97706]" />
                                    <span>Filters</span>
                                </motion.button>

                                {/* View Toggle — hidden on mobile, visible from md up */}
                                <div className="hidden h-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs md:flex">
                                    <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.94 }}
                                        onClick={() => setView('grid')}
                                        aria-label="Grid view"
                                        className={`cursor-pointer px-3 py-2 transition-colors ${view === 'grid'
                                            ? 'bg-amber-50 text-[#D97706]'
                                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                                            }`}
                                    >
                                        <HiViewGrid size={20} />
                                    </motion.button>

                                    <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.94 }}
                                        onClick={() => setView('list')}
                                        aria-label="List view"
                                        className={`cursor-pointer border-l border-slate-200 px-3 py-2 transition-colors ${view === 'list'
                                            ? 'bg-amber-50 text-[#D97706]'
                                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                                            }`}
                                    >
                                        <HiViewList size={20} />
                                    </motion.button>
                                </div>
                            </div>
                        </div>

                        {/* List / Grid */}
                        <div className="mt-2 space-y-4">
                            {endedVehicles.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                                    className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-2xs"
                                >
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
                                        <HiOutlineTruck className="text-[#D97706]" size={28} />
                                    </div>

                                    <h3 className="text-base font-bold text-[#0F172A]">
                                        No Ended Auctions Found
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        There are currently no ended auctions available.
                                    </p>
                                </motion.div>
                            ) : (
                                <div
                                    className={
                                        view === 'grid'
                                            ? 'grid grid-cols-1 gap-4 md:grid-cols-2'
                                            : 'space-y-4'
                                    }
                                >
                                    {endedVehicles.map((vehicle, index) => {
                                        const statusInfo = getStatusBadge?.(vehicle.auctionStatus) || {
                                            bg: 'bg-slate-600',
                                            text: vehicle.auctionStatus || 'Ended',
                                        };
                                        const isSold = vehicle.auctionStatus === 'sold';
                                        const isGrid = view === 'grid';

                                        return (
                                            <motion.div
                                                key={vehicle._id || index}
                                                initial={{ opacity: 0, y: 14 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true, amount: 'some' }}
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 290,
                                                    damping: 24,
                                                    delay: Math.min(index * 0.04, 0.2),
                                                }}
                                                whileHover={{ y: -3 }}
                                                className={`flex w-full min-w-0 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all duration-300 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-200/60 ${isGrid ? 'flex-col' : 'flex-col md:flex-row'
                                                    }`}
                                            >
                                                {/* Left: Image Section */}
                                                <div
                                                    className={`group relative shrink-0 overflow-hidden rounded-xl bg-slate-100 ${isGrid
                                                        ? 'h-48 w-full'
                                                        : 'h-52 w-full sm:h-56 md:h-48 md:w-64 lg:h-52 lg:w-72'
                                                        }`}
                                                >
                                                    <img
                                                        src={vehicle.image}
                                                        alt={`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    />

                                                    {/* Status Badge */}
                                                    <div
                                                        className={`absolute top-3 left-3 flex items-center gap-1.5 rounded-full ${statusInfo.bg} px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase shadow-md`}
                                                    >
                                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                                        {statusInfo.text}
                                                    </div>

                                                    {/* Photo Count */}
                                                    <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                                                        <HiCamera size={14} /> {vehicle.imageCount ?? 0} Photos
                                                    </div>
                                                </div>

                                                {/* Right: Content Section */}
                                                <div className="flex min-w-0 flex-1 flex-col justify-between">
                                                    <div className="min-w-0">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h3 className="truncate text-lg font-bold text-[#0F172A] sm:text-xl">
                                                                {`${vehicle.year} ${formatLabel(vehicle.make)} ${formatLabel(vehicle.model)}`}
                                                            </h3>
                                                            <span className="shrink-0 rounded border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-400">
                                                                {vehicle.listingId || 'NA'}
                                                            </span>
                                                        </div>

                                                        {/* Quick Specs */}
                                                        <div className="mt-2.5 mb-4 flex flex-wrap gap-2 text-[11px] text-slate-600">
                                                            <div className="flex min-w-0 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
                                                                <Settings size={12} className="shrink-0 text-[#D97706]" />
                                                                <span className="truncate">{formatLabel(vehicle.transmission)}</span>
                                                            </div>
                                                            <div className="flex min-w-0 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
                                                                <Gauge size={12} className="shrink-0 text-[#D97706]" />
                                                                <span className="truncate">{formatLabel(vehicle.bodyType)}</span>
                                                            </div>
                                                            <div className="flex min-w-0 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
                                                                <Fuel size={12} className="shrink-0 text-[#D97706]" />
                                                                <span className="truncate">{formatLabel(vehicle.fuelType)}</span>
                                                            </div>
                                                            <div className="flex min-w-0 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
                                                                <GitBranch size={12} className="shrink-0 text-[#D97706]" />
                                                                <span className="truncate">{formatLabel(vehicle.drivetrain)}</span>
                                                            </div>
                                                        </div>

                                                        {/* Meta Info Row */}
                                                        <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                                                            <div className="min-w-0">
                                                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    End Date
                                                                </p>
                                                                <p className="mt-0.5 truncate text-xs font-bold text-[#0F172A]">
                                                                    {formatDateTime?.(
                                                                        vehicle.soldOn || vehicle.auctionEndDateTime
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Location
                                                                </p>
                                                                <p className="mt-0.5 truncate text-xs font-bold text-[#0F172A]">
                                                                    {formatLabel(vehicle.emirate)}
                                                                </p>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Bidders
                                                                </p>
                                                                <p className="mt-0.5 truncate text-xs font-bold text-[#0F172A]">
                                                                    {vehicle.totalBids ?? 0}
                                                                </p>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Views
                                                                </p>
                                                                <p className="mt-0.5 truncate text-xs font-bold text-[#0F172A]">
                                                                    {vehicle.views ?? 0}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Footer */}
                                                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                                                        <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-100 bg-slate-50/70">
                                                            <div className="min-w-0 flex-1 p-3">
                                                                <p className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">
                                                                    {isSold ? 'Sold Price' : 'Highest Bid'}
                                                                </p>
                                                                <p
                                                                    className={`truncate text-sm font-bold ${isSold ? 'text-emerald-600' : 'text-rose-600'
                                                                        }`}
                                                                >
                                                                    {isSold
                                                                        ? formatPrice(vehicle.soldPrice)
                                                                        : vehicle.currentBid != null
                                                                            ? formatPrice(vehicle.currentBid)
                                                                            : 'No bids'}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <motion.button
                                                            type="button"
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.96 }}
                                                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                                                            onClick={() => navigate(`/ended-auction-detail/${vehicle._id}`)}
                                                            className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#0B1E3D] px-5 py-3 text-sm font-bold whitespace-nowrap text-white shadow-md transition-all hover:bg-[#1e3a6a] hover:shadow-lg sm:w-auto"
                                                        >
                                                            <span>View Details</span>
                                                            <ChevronRight size={16} />
                                                        </motion.button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <Pagination
                                    page={page}
                                    totalPages={totalPages}
                                    setPage={setPage}
                                />
                            )}
                        </div>
                    </div>

                    {/* =========================== Mobile / Tablet Statistics + Top Makes =========================== */}
                    <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">

                        {/* Auction Statistics */}
                        <AnimatedStatisticsCard
                            title="Auction Statistics"
                            stats={statisticsStats}
                        />

                        {/* Top Selling Makes */}
                        <RankedListCard
                            title="Top Selling Makes"
                            items={topMakes}
                            titleCase={makeLabel}
                        />
                    </div>

                    {/* =========================== Right (Desktop Sidebar) =========================== */}
                    <div className="hidden w-full min-w-0 space-y-4 lg:block lg:w-[30%]">
                        {AuctionSideFilter && (
                            <AuctionSideFilter variant="ended" onApply={setSidebarFilters} />
                        )}

                        {/* Auction Statistics */}
                        <AnimatedStatisticsCard
                            title="Auction Statistics"
                            stats={statisticsStats}
                        />

                        <RankedListCard
                            title="Top Selling Makes"
                            items={topMakes}
                            titleCase={makeLabel}
                        />
                    </div>
                </div>
            </div>

            {/* =========================== Mobile / Tablet Filter Drawer =========================== */}
            <AnimatePresence>
                {mobileFilterOpen && (
                    <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setMobileFilterOpen(false)}
                            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
                        />

                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
                            className="relative z-10 flex h-full w-full max-w-sm flex-col bg-slate-50 shadow-2xl"
                        >
                            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                                <div className="flex items-center gap-2">
                                    <HiOutlineAdjustments size={20} className="text-[#D97706]" />
                                    <h2 className="text-base font-bold text-[#0B1E3D]">
                                        Filter Ended Auctions
                                    </h2>
                                </div>

                                <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.92 }}
                                    onClick={() => setMobileFilterOpen(false)}
                                    aria-label="Close filters"
                                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                                >
                                    <HiX size={18} />
                                </motion.button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4">
                                {AuctionSideFilter && (
                                    <AuctionSideFilter
                                        variant="ended"
                                        onApply={(appliedFilters) => {
                                            setSidebarFilters(appliedFilters);
                                            setMobileFilterOpen(false);
                                        }}
                                    />
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {AuctionBottomFeaturesBar && <AuctionBottomFeaturesBar />}
        </section>
    );
}

export default EndedAuctions;