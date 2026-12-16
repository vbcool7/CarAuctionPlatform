
import React, { useEffect, useState } from 'react';
import "react-datepicker/dist/react-datepicker.css";
import {
    Calendar, Download, Users, Gavel, Wallet, TrendingUp, ArrowUp, Info, User, Car, Truck, Shield, Server, CreditCard, Mail, Database, Activity
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, AreaChart, Area, YAxis, XAxis, CartesianGrid, Tooltip, } from 'recharts';
import CustomDropdown from '../SharedComponents/CustomDropDown';
import SummaryDonutCard from '../SharedComponents/SummaryDonutCard';
import PageLoader from '../SharedComponents/PageLoader';
import { motion, animate } from "framer-motion";

import { useGetAllAuctionStats } from '../../hooks/useAuction';
import { useGetAdminDashboardStats } from '../../hooks/useAdmin';
import { formatLabel, formatPrice } from '../utils/formatter';

// Data for each sparkline
const data = [
    { value: 10 }, { value: 15 }, { value: 8 }, { value: 20 },
    { value: 12 }, { value: 25 }, { value: 18 }, { value: 30 }
];

// shared
const listVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.08,
            staggerChildren: 0.08,
        },
    },
};

const rowVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: "spring",
            stiffness: 280,
            damping: 22,
        },
    },
};

// stats fun
const AnimatedValue = ({ value }) => {
    const [display, setDisplay] = useState(value);

    useEffect(() => {
        const raw = String(value ?? 0);
        const match = raw.match(/^(.*?)([-+]?\d[\d,]*(?:\.\d+)?)(.*)$/);

        if (!match) {
            setDisplay(raw);
            return;
        }

        const [, prefix, numStr, suffix] = match;
        const target = parseFloat(numStr.replace(/,/g, ""));
        const decimals = (numStr.split(".")[1] || "").length;
        const hasComma = numStr.includes(",");

        if (isNaN(target)) {
            setDisplay(raw);
            return;
        }

        const controls = animate(0, target, {
            duration: 1.1,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
                const fixed = latest.toFixed(decimals);
                const [intPart, decPart] = fixed.split(".");
                const formattedInt = hasComma
                    ? Number(intPart).toLocaleString()
                    : intPart;
                setDisplay(
                    `${prefix}${formattedInt}${decPart ? `.${decPart}` : ""}${suffix}`
                );
            },
        });

        return () => controls.stop();
    }, [value]);

    return <span>{display}</span>;
};

const statsGridVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.1,
            staggerChildren: 0.14,
        },
    },
};

const statCardVariants = {
    hidden: { opacity: 0, y: 38, scale: 0.9 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 240,
            damping: 18,
        },
    },
};

// stats fun
const StatCard = ({ title, value, trend, icon: Icon, color, chartColor }) => (
    <motion.div
        variants={statCardVariants}
        whileHover={{
            y: -8,
            scale: 1.02,
            transition: { type: "spring", stiffness: 320, damping: 18 },
        }}
        whileTap={{ scale: 0.98 }}
        className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-gray-100 bg-linear-to-br from-white via-white to-slate-50/80 p-5 shadow-sm transition-all duration-300 hover:border-amber-300 hover:shadow-xl"
    >
        {/* Soft ambient corner glow */}
        <span
            aria-hidden="true"
            style={{ backgroundColor: chartColor }}
            className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full opacity-[0.09] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.18]"
        />

        {/* Hover glossy light sweep */}
        <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-amber-100/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />

        <div className="relative z-10 flex min-w-0 items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
                <span className="inline-block max-w-full truncate rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                    {title}
                </span>
                <h3 className="mt-2.5 truncate text-xl font-extrabold text-[#0B1E3D] sm:text-2xl">
                    <AnimatedValue value={value} />
                </h3>
            </div>

            <motion.div
                whileHover={{ rotate: 12, scale: 1.15 }}
                transition={{ type: "spring", stiffness: 350, damping: 14 }}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-4 ring-white shadow-sm sm:h-12 sm:w-12 ${color}`}
            >
                <Icon className="h-5 w-5 md:h-6 md:w-6" />
            </motion.div>
        </div>

        <div className="relative z-10 mt-4 flex min-w-0 items-center justify-between gap-2 border-t border-dashed border-gray-200 pt-3">
            <p className="flex min-w-0 flex-1 items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <ArrowUp className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5" />
                <span className="truncate">{trend}</span>
            </p>

            <div className="hidden h-8 w-16 shrink-0 md:flex">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke={chartColor}
                            strokeWidth={2}
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    </motion.div>
);

const sectionReveal = {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: "some" },
    transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
};

const RANGE_MAP = {
    "This Week": "this_week",
    "One Week Ago": "last_week",
    "Two Weeks Ago": "two_weeks_ago",
};

// system
const overview = [
    { id: 1, icon: Server, title: "Server Status", status: "Healthy", theme: "bg-green-50 text-green-700", },
    { id: 2, icon: CreditCard, title: "Payment Gateway", status: "Online", theme: "bg-yellow-50 text-yellow-700", },
    { id: 3, icon: Mail, title: "Email Service", status: "Operational", theme: "bg-blue-50 text-blue-700", },
    { id: 4, icon: Database, title: "Storage Usage", status: "72%", theme: "bg-orange-50 text-orange-700", },
    { id: 5, icon: Activity, title: "Active Sessions", status: "1,234", theme: "bg-red-50 text-red-700", }
];

const getActivityStyle = (type) => {
    if (type?.includes("payment") || type?.includes("payout")) {
        return { icon: Wallet, theme: "bg-green-50 text-green-600" };
    }

    if (type?.includes("auction") || type?.includes("bid")) {
        return { icon: Gavel, theme: "bg-purple-50 text-purple-600" };
    }

    if (type?.includes("vehicle")) {
        return { icon: Car, theme: "bg-blue-50 text-blue-600" };
    }

    return { icon: User, theme: "bg-orange-50 text-orange-600" };
};

const getCategoryStyle = (name) => {
    const category = name?.toLowerCase();

    if (category === "suv" || category === "sedan") {
        return { icon: Car, color: "bg-blue-500", theme: "bg-blue-50 text-blue-700" };
    }

    if (category?.includes("truck") || category === "van" || category === "pickup_truck") {
        return { icon: Truck, color: "bg-green-500", theme: "bg-green-50 text-green-700" };
    }

    return { icon: Shield, color: "bg-purple-500", theme: "bg-purple-50 text-purple-700" };
};

const formatActivityTime = (date) => {
    if (!date) return "";

    return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Dubai",
    }).format(new Date(date));
};

function Dashboard() {

    const [selectedWeek, setSelectedWeek] = useState("This Week");
    const options = Object.keys(RANGE_MAP);

    const range = RANGE_MAP[selectedWeek];

    const dashboardQuery = useGetAdminDashboardStats(range);
    const dashboard = dashboardQuery.data?.data;

    const { data: allAuctionStats } = useGetAllAuctionStats();
    const statsData = allAuctionStats?.data;
    const summary = dashboard?.summary;

    if (dashboardQuery.isLoading) {
        return (
            <PageLoader
                title="Loading dashboard..."
                subtitle="Fetching auction overview and key metrics"
            />
        )
    }

    if (dashboardQuery.isError) {
        return (
            <p className="p-10 text-center text-red-500">
                Failed to load dashboard data
            </p>
        );
    }

    return (
        <div className="space-y-8 pb-6">

            {/* header */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex w-full flex-col items-start justify-between gap-4 md:flex-row md:items-center md:gap-0"
            >
                <div className="flex flex-col">
                    <h1 className="text-xl font-bold md:text-2xl">Dashboard</h1>
                    <p className="p-px text-xs text-gray-600 md:text-sm">
                        Welcome back, Admin! Here's what's happening with BidDrive today.
                    </p>
                </div>

                <div className="flex w-full flex-col gap-3 md:flex md:w-auto md:flex-row">
                    <motion.div
                        whileTap={{ scale: 0.98 }}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-[13px] font-semibold text-gray-700 transition-colors hover:bg-gray-50 md:flex-none"
                    >
                        <Calendar className="h-4 w-4" />
                        <span className="whitespace-nowrap">May 14 - May 20, 2024</span>
                    </motion.div>

                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-[13px] font-semibold whitespace-nowrap text-gray-700 transition-colors hover:bg-gray-50 md:flex-none"
                    >
                        <Download className="h-4 w-4" />
                        Export
                    </motion.button>
                </div>
            </motion.div>

            {/* stats */}
            <motion.div
                variants={statsGridVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4"
            >
                <StatCard
                    title="Total Users"
                    value={summary?.totalUsers ?? 0}
                    trend="Registered buyers & sellers"
                    icon={Users}
                    color="bg-blue-50 text-blue-600"
                    chartColor="#2563eb"
                />
                <StatCard
                    title="Total Auctions"
                    value={summary?.totalAuctions ?? 0}
                    trend="Approved vehicle listings"
                    icon={Gavel}
                    color="bg-purple-50 text-purple-600"
                    chartColor="#7c3aed"
                />
                <StatCard
                    title="Revenue (AED)"
                    value={formatPrice(summary?.revenue) ?? 0}
                    trend={`${summary?.trends?.revenuePercent ?? 0}% from previous week`}
                    icon={Wallet}
                    color="bg-green-50 text-green-600"
                    chartColor="#059669"
                />
                <StatCard
                    title="Active Bids"
                    value={summary?.activeBids ?? 0}
                    trend="Currently active bids"
                    icon={TrendingUp}
                    color="bg-orange-50 text-orange-600"
                    chartColor="#d97706"
                />
            </motion.div>

            {/* charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                {/* =============== sales graph  =============== */}
                <motion.div
                    {...sectionReveal}
                    className="flex w-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                    {/* Sales Overview header */}
                    <div className="mb-4 flex w-full flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-1.5">
                            <h2 className="text-base font-bold text-gray-900">Sales Overview</h2>
                            <Info size={14} className="text-gray-400" />
                        </div>

                        <div className="mt-3 md:mt-0">
                            <CustomDropdown
                                selected={selectedWeek}
                                onChange={setSelectedWeek}
                                options={options}
                            />
                        </div>
                    </div>

                    <div className="relative h-50 w-full shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={dashboard?.salesOverview ?? []}
                                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#f3f4f6"
                                />

                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: "#9ca3af" }}
                                    dy={8}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    width={45}
                                    tickMargin={4}
                                    tickFormatter={(value) =>
                                        value >= 1_000_000
                                            ? `${(value / 1_000_000).toFixed(1)}M`
                                            : value >= 1_000
                                                ? `${(value / 1_000).toFixed(0)}K`
                                                : value
                                    }
                                    tick={{ fontSize: 12, fill: "#9ca3af" }}
                                />

                                <Tooltip
                                    content={({ active, payload, label }) => {
                                        if (active && payload && payload.length) {
                                            return (
                                                <div className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-xs text-white shadow-xl">
                                                    <p className="mb-1 font-medium text-gray-400">{label}</p>
                                                    <div className="flex items-center gap-1.5 font-semibold">
                                                        <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                                                        <span>
                                                            AED {Number(payload[0].value).toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#2563eb"
                                    strokeWidth={2.5}
                                    fillOpacity={1}
                                    fill="url(#colorValue)"
                                    dot={false}
                                    activeDot={{
                                        r: 6,
                                        fill: "#2563eb",
                                        strokeWidth: 2.5,
                                        stroke: "#ffffff",
                                    }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* =============== auction performance =============== */}
                <motion.div {...sectionReveal}>
                    <SummaryDonutCard
                        title="Auction Performance"
                        centerLabel="Total"
                        showPercentage={true}
                        segments={[
                            {
                                name: "Live",
                                value: statsData?.liveAuctions ?? 0,
                                color: "#10B981",
                            },
                            {
                                name: "Upcoming",
                                value: statsData?.upcomingAuctions ?? 0,
                                color: "#3B82F6",
                            },
                            {
                                name: "Completed",
                                value: statsData?.completedAuctions ?? 0,
                                color: "#34D399",
                            },
                            {
                                name: "Canceled",
                                value: statsData?.canceledAuctions ?? 0,
                                color: "#EF4444",
                            },
                        ]}
                    />
                </motion.div>
            </div>

            {/* bottom section */}
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>

                {/* Recent Activities */}
                <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 240, damping: 20 }}
                    whileHover={{
                        y: -4,
                        transition: { type: "spring", stiffness: 320, damping: 22 },
                    }}
                    className="w-full min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:border-amber-200/80 hover:shadow-lg md:p-5"
                >
                    <h2 className="mb-5 text-[14px] font-bold text-gray-900 md:mb-6 md:text-base">
                        Recent Activities
                    </h2>

                    {dashboard?.recentActivities?.length ? (
                        <motion.div
                            variants={listVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: "some" }}
                            className="space-y-3 md:space-y-4"
                        >
                            {dashboard.recentActivities.map((activity) => {
                                const { icon: Icon, theme } = getActivityStyle(activity.type);

                                return (
                                    <motion.div
                                        key={activity.id}
                                        variants={rowVariants}
                                        whileHover="hover"
                                        className="group flex min-w-0 items-center justify-between gap-3 overflow-x-hidden rounded-xl p-1.5 transition-colors hover:bg-slate-50/90"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <motion.div
                                                variants={{
                                                    hover: { scale: 1.12, rotate: -6 },
                                                }}
                                                transition={{ type: "spring", stiffness: 380, damping: 16 }}
                                                className={`shrink-0 rounded-full p-2 shadow-2xs ${theme}`}
                                            >
                                                <Icon className="h-4 w-4" />
                                            </motion.div>

                                            <div className="min-w-0">
                                                <p className="truncate text-[13px] font-medium text-gray-700">
                                                    {activity.title}
                                                </p>
                                                {activity.message && (
                                                    <p className="truncate text-[11px] text-gray-500">
                                                        {activity.message}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <span className="shrink-0 text-end text-[10px] text-gray-500">
                                            {formatActivityTime(activity.createdAt)}
                                        </span>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    ) : (
                        <p className="text-sm text-gray-500">No recent activities.</p>
                    )}
                </motion.div>

                {/* Top Performing Categories */}
                <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 240, damping: 20 }}
                    whileHover={{
                        y: -4,
                        transition: { type: "spring", stiffness: 320, damping: 22 },
                    }}
                    className="w-full min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:border-amber-200/80 hover:shadow-lg md:p-5"
                >
                    <h2 className="mb-5 text-[15px] font-bold text-gray-900 md:mb-6 md:text-lg">
                        Top Performing Categories
                    </h2>

                    {dashboard?.categories?.length ? (
                        <motion.div
                            variants={listVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: "some" }}
                            className="space-y-6"
                        >
                            {dashboard.categories.map((category) => {
                                const { icon: Icon, color, theme } = getCategoryStyle(category.name);

                                return (
                                    <motion.div
                                        key={category.name}
                                        variants={rowVariants}
                                        whileHover="hover"
                                        className="group flex min-w-0 items-center gap-2 overflow-x-hidden rounded-xl p-1.5 transition-colors hover:bg-slate-50/90 md:gap-4"
                                    >
                                        <motion.div
                                            variants={{
                                                hover: { scale: 1.12, rotate: -6 },
                                            }}
                                            transition={{ type: "spring", stiffness: 380, damping: 16 }}
                                            className={`shrink-0 rounded-full p-2 shadow-2xs ${theme}`}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </motion.div>

                                        <span className="w-16 shrink-0 truncate text-[13px] font-medium text-slate-700 md:text-sm">
                                            {formatLabel(category.name)}
                                        </span>

                                        <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-100">
                                            <motion.div
                                                initial={{ width: "0%" }}
                                                animate={{
                                                    width: `${Math.min(100, Math.max(0, Number(category.percentage) || 0))}%`,
                                                }}
                                                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                                                className={`h-full rounded-full ${color}`}
                                            />
                                        </div>

                                        <span className="w-10 shrink-0 text-right text-[13px] font-bold text-slate-900 md:text-sm">
                                            {category.percentage}%
                                        </span>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    ) : (
                        <p className="text-sm text-gray-500">No category data available.</p>
                    )}
                </motion.div>

                {/* =============== system overview =============== */}
                <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 240, damping: 20 }}
                    whileHover={{
                        y: -4,
                        transition: { type: "spring", stiffness: 320, damping: 22 },
                    }}
                    className="w-full min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:border-amber-200/80 hover:shadow-lg md:p-5"
                >
                    <h2 className="mb-5 text-[15px] font-bold text-gray-900 md:mb-6 md:text-lg">
                        System Overview
                    </h2>

                    <motion.div
                        variants={listVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: "some" }}
                        className="space-y-3"
                    >
                        {overview.map((item) => {
                            const Icon = item.icon;
                            return (
                                <motion.div
                                    key={item.id}
                                    variants={rowVariants}
                                    whileHover="hover"
                                    className="group flex min-w-0 items-center justify-between gap-2 rounded-xl p-1.5 transition-colors hover:bg-slate-50/90"
                                >
                                    <div className="flex min-w-0 items-center gap-2 md:gap-4">
                                        <motion.div
                                            variants={{
                                                hover: { scale: 1.12, rotate: -6 },
                                            }}
                                            transition={{ type: "spring", stiffness: 380, damping: 16 }}
                                            className={`shrink-0 rounded-full p-2 shadow-2xs ${item.theme}`}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </motion.div>
                                        <span className="truncate text-[13px] font-medium text-gray-700 md:text-sm">
                                            {item.title}
                                        </span>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-md px-3 py-1 text-[11px] font-semibold md:text-xs ${item.theme}`}
                                    >
                                        {item.status}
                                    </span>
                                </motion.div>
                            );
                        })}
                    </motion.div>

                    <motion.button
                        type="button"
                        whileHover={{
                            y: -1,
                            transition: { type: "spring", stiffness: 400, damping: 20 },
                        }}
                        whileTap={{ scale: 0.97 }}
                        className="mt-6 w-full cursor-pointer rounded-lg border border-amber-200/70 bg-amber-50/40 py-3 text-[13px] font-semibold text-[#D97706] transition-colors hover:border-amber-300 hover:bg-amber-50 md:text-sm"
                    >
                        View System Logs
                    </motion.button>
                </motion.div>
            </div>
        </div>
    )
}

export default Dashboard;