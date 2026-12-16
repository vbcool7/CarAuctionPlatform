
import React, { useMemo, useState } from 'react';
import {
    Activity, AlertTriangle, Database, Sparkles, Layers, Users, Info, TrendingUp
} from 'lucide-react';
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import FilterDropdown from '../SharedComponents/FilterDropdown';
import PageLoader from '../SharedComponents/PageLoader';
import { motion } from 'framer-motion';

import { useAiUsage } from '../../hooks/useAi';

const DAY_OPTIONS = [
    { label: 'Last 7 days', value: '7' },
    { label: 'Last 30 days', value: '30' },
    { label: 'Last 90 days', value: '90' },
];

const FEATURE_LABELS = {
    'vehicle-description': 'Listing Description (Seller)',
    'vehicle-description-staff': 'Listing Description (Staff)',
    'dispute-summary': 'Dispute Summary',
    'vehicle-review': 'Listing Check',
    'vehicle-chat': 'Vehicle Chatbot',
    'dispute-category': 'Dispute Category Suggest',
    'vehicle-qa': 'Old Chatbot (removed)',
    'ticket-reply': 'Ticket Reply Draft',
    'search-filters': 'Smart Search (Public)',
    'help-chat': 'FAQ Help Bot',
    'compare': 'Vehicle Compare'
};

const ERROR_LABELS = {
    AI_BUSY: { label: 'AI provider busy', hint: 'Gemini overloaded (503). Temporary.' },
    AI_NETWORK: { label: 'Network error', hint: 'Server could not reach Gemini.' },
    AI_RATE_LIMIT: { label: 'Rate limit', hint: 'Free tier limit reached (429).' },
    AI_TIMEOUT: { label: 'Timeout', hint: 'AI took longer than 25s.' },
    AI_BAD_JSON: { label: 'Invalid AI output', hint: 'AI returned broken JSON.' },
    AI_TRUNCATED: { label: 'Output cut off', hint: 'Response hit the token limit.' },
    AI_EMPTY: { label: 'Empty response', hint: 'AI returned nothing.' },
    AI_BLOCKED: { label: 'Blocked by AI', hint: 'Safety filter declined the request.' },
    AI_AUTH: { label: 'Auth / key problem', hint: 'Check GEMINI_API_KEY.' },
    AI_NOT_CONFIGURED: { label: 'Not configured', hint: 'API key missing.' },
    AI_BAD_REQUEST: { label: 'Request rejected', hint: 'Check model name / request.' },
    AI_UPSTREAM: { label: 'Provider error', hint: 'Unexpected Gemini error.' },
    UNKNOWN: { label: 'Unknown (old record)', hint: 'Saved without an error code.' },
};

const fmtWhen = (d) => (d ? new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—');

const humanize = (s) => String(s || '').replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const nf = (n) => Number(n || 0).toLocaleString('en-US');
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '—');
const bucketOf = (status) => (status === 'cached' ? 'cached' : status === 'error' ? 'error' : 'ok');

const GRAPH_RANGE_OPTIONS = [
    { label: 'Daily', value: 'daily' },
    { label: 'Last 7 days', value: '7' },
    { label: 'Last 30 days', value: '30' },
];

const pageContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.06,
            delayChildren: 0.04,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: 'spring', stiffness: 360, damping: 28 },
    },
};

function AiUsage({ setCurrentPage }) {

    const [days, setDays] = useState('30');
    const [graphRange, setGraphRange] = useState('7');
    const { data, isLoading, isError, isPlaceholderData } = useAiUsage(Number(days));

    const rows = data?.usage;
    const errorRows = data?.errors || [];

    const { totals, features, roles } = useMemo(() => {
        const totals = { ok: 0, cached: 0, error: 0, tokens: 0 };
        const fMap = {};
        const rMap = {};

        for (const r of rows || []) {
            const b = bucketOf(r.status);
            const calls = Number(r.calls) || 0;
            const tokens = Number(r.tokens) || 0;

            totals[b] += calls;
            totals.tokens += tokens;

            const f = (fMap[r.feature] ||= { feature: r.feature, ok: 0, cached: 0, error: 0, tokens: 0 });
            f[b] += calls;
            f.tokens += tokens;

            const role = r.role || 'guest';
            const ro = (rMap[role] ||= { role, calls: 0, tokens: 0 });
            ro.calls += calls;
            ro.tokens += tokens;
        }

        return {
            totals,
            features: Object.values(fMap).sort((a, b) => (b.ok + b.error) - (a.ok + a.error)),
            roles: Object.values(rMap).sort((a, b) => b.calls - a.calls),
        };
    }, [rows]);

    // graph
    const dailyTrendData = useMemo(() => {
        const list = (data?.daily || []).map((d) => {
            const parsed = new Date(`${d.date}T00:00:00`);
            return {
                ...d,
                label: Number.isNaN(parsed.getTime())
                    ? d.date
                    : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            };
        });

        if (graphRange === 'daily') return list.slice(-1);
        if (graphRange === '7') return list.slice(-7);
        if (graphRange === '30') return list.slice(-30);
        return list;
    }, [data?.daily, graphRange]);

    if (isLoading) {
        return (
            <PageLoader
  title="Loading AI usage..."
  subtitle="Fetching token metrics and daily activity"
/>
        )
    }
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load AI usage</p>;

    const aiCalls = totals.ok + totals.error;
    const totalRoleCalls = roles.reduce((sum, r) => sum + (r.calls || 0), 0);

    const statsData = [
        { title: 'AI Calls', value: nf(aiCalls), subTitle: `Last ${days} days`, icon: Sparkles, theme: 'bg-purple-50', iconColor: 'text-purple-600' },
        { title: 'Errors', value: nf(totals.error), subTitle: `${pct(totals.error, aiCalls)} of AI calls`, icon: AlertTriangle, theme: 'bg-red-50', iconColor: 'text-red-500' },
        { title: 'Served from Cache', value: nf(totals.cached), subTitle: 'No AI call made', icon: Database, theme: 'bg-green-50', iconColor: 'text-green-600' },
        { title: 'Tokens Used', value: nf(totals.tokens), subTitle: totals.ok ? `${nf(Math.round(totals.tokens / totals.ok))} avg per call` : '—', icon: Activity, theme: 'bg-amber-50', iconColor: 'text-amber-500' },
    ];

    return (
        <motion.div
            variants={pageContainerVariants}
            initial="hidden"
            animate="visible"
            className="pb-8 space-y-6"
        >
            {/* Header */}
            <motion.div
                variants={itemVariants}
                className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2"
            >
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between pb-6">
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold text-[#0B1E3D]">AI Usage</h1>

                        <div className="mt-2 flex items-center text-[11px] md:text-[13px]">
                            <span
                                onClick={() => setCurrentPage('dashboard')}
                                className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors">
                                Dashboard
                            </span>
                            <span className="mx-2 text-slate-300">/</span>
                            <span className="font-medium text-[#D97706]">AI Usage</span>
                        </div>
                    </div>
                </div>

                <div className="w-full sm:w-48 shrink-0">
                    <FilterDropdown
                        label="Period"
                        options={DAY_OPTIONS}
                        value={days}
                        onChange={(v) => setDays(v || '7')}
                    />
                </div>
            </motion.div>

            {/* Main Content Wrapper */}
            <div className={`space-y-6 transition-opacity duration-200 ${isPlaceholderData ? 'opacity-50 pointer-events-none' : ''}`}>

                {/* KPI Stats Grid */}
                <motion.div
                    variants={itemVariants}
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                >
                    {statsData.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={stat.title}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 380,
                                    damping: 26,
                                    delay: index * 0.05,
                                }}
                                whileHover={{ y: -4 }}
                                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/85 bg-linear-to-b from-white to-slate-50/50 p-4 sm:p-5 shadow-sm transition-all duration-300 hover:border-amber-300/90 hover:shadow-xl hover:shadow-slate-900/5"
                            >
                                <Icon
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -right-3 -bottom-3 h-20 w-20 text-slate-900/3 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
                                />

                                {/* Top Row: Icon + Title */}
                                <div className="relative flex items-center gap-3">
                                    <div
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-2xs ring-1 ring-inset ring-black/5 transition-transform duration-200 group-hover:scale-105 ${stat.theme} ${stat.iconColor}`}
                                    >
                                        <Icon className="h-4.5 w-4.5" />
                                    </div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
                                        {stat.title}
                                    </span>
                                </div>

                                {/* Middle: Primary Metric */}
                                <div className="relative mt-4">
                                    <h4 className="text-2xl sm:text-[26px] font-extrabold text-[#0B1E3D] tracking-tight tabular-nums leading-none truncate">
                                        {stat.value}
                                    </h4>
                                </div>

                                {/* Bottom: Subtitle Footer */}
                                <div className="relative mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200/80 truncate max-w-full">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                        <span className="truncate">{stat.subTitle}</span>
                                    </span>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* AI Usage Graph */}
                <motion.div
                    variants={itemVariants}
                    className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5 shadow-xs"
                >
                    <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-inset ring-amber-200/80">
                                <TrendingUp className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <h3 className="text-sm font-bold text-slate-900 truncate">
                                    AI Calls Trend
                                </h3>
                                <p className="text-[11px] text-slate-500 truncate">
                                    Daily request volume and token activity
                                </p>
                            </div>
                        </div>

                        {/* Chhota Dropdown */}
                        <div className="w-full sm:w-36 shrink-0">
                            <select
                                aria-label="Trend view"
                                value={graphRange}
                                onChange={(e) => setGraphRange(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-[#0B1E3D] outline-none transition-colors hover:border-amber-300 focus:border-[#D97706] focus:bg-white cursor-pointer"
                            >
                                {GRAPH_RANGE_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="h-56 w-full sm:h-64">
                        {dailyTrendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={dailyTrendData}
                                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                                >
                                    <defs>
                                        <linearGradient id="aiCallsGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#D97706" stopOpacity={0.28} />
                                            <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />

                                    <XAxis
                                        dataKey="label"
                                        tick={{ fontSize: 11, fill: '#64748B' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fontSize: 11, fill: '#64748B' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <Tooltip
                                        formatter={(value, name) => [
                                            nf(value),
                                            name === 'calls' ? 'AI Calls' : 'Tokens',
                                        ]}
                                        contentStyle={{
                                            backgroundColor: '#0B1E3D',
                                            color: '#FFFFFF',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            border: 'none',
                                            boxShadow: '0 10px 25px -5px rgba(11, 30, 61, 0.25)',
                                            padding: '8px 12px',
                                        }}
                                        itemStyle={{ color: '#FBBF24' }}
                                        labelStyle={{ color: '#CBD5E1', marginBottom: 4, fontSize: 11 }}
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="calls"
                                        stroke="#D97706"
                                        strokeWidth={2.5}
                                        fill="url(#aiCallsGradient)"
                                        dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#0B1E3D', strokeWidth: 2 }}
                                        activeDot={{ r: 5.5, fill: '#D97706', stroke: '#FFFFFF', strokeWidth: 2 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
                                <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                                    Daily date points not available in usage rows
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                    Include a date/day field per usage record to plot daily updates.
                                </p>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Feature Breakdown & Role Distribution */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

                    {/* By Feature Card */}
                    <motion.div
                        variants={itemVariants}
                        className="xl:col-span-2 overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-xs"
                    >
                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-inset ring-amber-200/80">
                                    <Layers className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                    <h3 className="text-sm font-bold text-slate-900 truncate">
                                        Usage by Feature
                                    </h3>
                                    <p className="text-[11px] text-slate-500 truncate">
                                        Request volume, error rate, and token efficiency
                                    </p>
                                </div>
                            </div>
                            {features.length > 0 && (
                                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                                    {features.length} {features.length === 1 ? 'feature' : 'features'}
                                </span>
                            )}
                        </div>

                        {/* Desktop & Tablet Table (md and up) */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-50/90 border-b border-slate-200/70 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
                                    <tr>
                                        <th className="px-5 py-3.5">Feature</th>
                                        <th className="px-5 py-3.5 text-right">AI Calls</th>
                                        <th className="px-5 py-3.5 text-right">Errors</th>
                                        <th className="px-5 py-3.5 text-right">Cached</th>
                                        <th className="px-5 py-3.5 text-right">Tokens</th>
                                        <th className="px-5 py-3.5 text-right">Avg / Call</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-[13px] tabular-nums">
                                    {features.length > 0 ? (
                                        features.map((f) => {
                                            const calls = f.ok + f.error;
                                            const errRate = calls ? f.error / calls : 0;
                                            const isHighErr = errRate >= 0.2;
                                            return (
                                                <tr
                                                    key={f.feature}
                                                    className="group transition-colors hover:bg-amber-50/35"
                                                >
                                                    <td className="px-5 py-3.5 font-semibold text-slate-800 group-hover:text-[#0B1E3D]">
                                                        {FEATURE_LABELS[f.feature] || humanize(f.feature)}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right font-medium text-slate-700">
                                                        {nf(calls)}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${isHighErr
                                                                ? 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15'
                                                                : f.error > 0
                                                                    ? 'bg-amber-50 text-amber-700'
                                                                    : 'text-slate-600'
                                                                }`}
                                                        >
                                                            {nf(f.error)}{' '}
                                                            <span className="text-[11px] opacity-75">
                                                                ({pct(f.error, calls)})
                                                            </span>
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right text-slate-600">
                                                        {f.cached ? (
                                                            <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                                                {nf(f.cached)}
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-400">—</span>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right font-medium text-slate-700">
                                                        {nf(f.tokens)}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right text-slate-600">
                                                        {f.ok ? nf(Math.round(f.tokens / f.ok)) : '—'}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                                                No AI usage recorded in this period.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Stacked Cards (below md) */}
                        <div className="md:hidden divide-y divide-slate-100">
                            {features.length > 0 ? (
                                features.map((f) => {
                                    const calls = f.ok + f.error;
                                    const errRate = calls ? f.error / calls : 0;
                                    const isHighErr = errRate >= 0.2;
                                    return (
                                        <div key={f.feature} className="p-4 space-y-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {FEATURE_LABELS[f.feature] || humanize(f.feature)}
                                                </span>
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${isHighErr
                                                        ? 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15'
                                                        : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                >
                                                    {nf(f.error)} err ({pct(f.error, calls)})
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 xs:grid-cols-4 gap-2 rounded-xl bg-slate-50/80 p-2.5 text-xs tabular-nums">
                                                <div>
                                                    <span className="block text-[10px] uppercase text-slate-400 font-semibold">
                                                        Calls
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {nf(calls)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-[10px] uppercase text-slate-400 font-semibold">
                                                        Cached
                                                    </span>
                                                    <span className="font-semibold text-emerald-700">
                                                        {f.cached ? nf(f.cached) : '—'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-[10px] uppercase text-slate-400 font-semibold">
                                                        Tokens
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {nf(f.tokens)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-[10px] uppercase text-slate-400 font-semibold">
                                                        Avg/Call
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {f.ok ? nf(Math.round(f.tokens / f.ok)) : '—'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="px-4 py-10 text-center text-sm text-slate-500">
                                    No AI usage recorded in this period.
                                </p>
                            )}
                        </div>
                    </motion.div>

                    {/* By Role Card with Animated Share Bars */}
                    <motion.div
                        variants={itemVariants}
                        className="rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5 shadow-xs space-y-4"
                    >
                        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-inset ring-amber-200/80">
                                <Users className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <h3 className="font-bold text-slate-900 text-sm truncate">
                                    Requests by Role
                                </h3>
                                <p className="text-[11px] text-slate-500 truncate">
                                    Call & token share per user role
                                </p>
                            </div>
                        </div>

                        {roles.length > 0 ? (
                            <div className="space-y-4">
                                {roles.map((r, idx) => {
                                    const share =
                                        totalRoleCalls > 0 ? Math.round((r.calls / totalRoleCalls) * 100) : 0;

                                    const barStyles = [
                                        'bg-gradient-to-r from-[#E5850B] to-[#D97706]',
                                        'bg-gradient-to-r from-amber-500 to-amber-400',
                                        'bg-gradient-to-r from-slate-600 to-slate-500',
                                        'bg-gradient-to-r from-teal-600 to-teal-500',
                                    ];
                                    const barClass = barStyles[idx % barStyles.length];

                                    return (
                                        <div key={r.role} className="space-y-1.5">
                                            <div className="flex items-center justify-between gap-2 text-[13px]">
                                                <span className="font-semibold text-slate-800 truncate">
                                                    {humanize(r.role)}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums shrink-0">
                                                    <strong className="font-semibold text-slate-900">
                                                        {nf(r.calls)}
                                                    </strong>
                                                    <span>· {nf(r.tokens)} tok</span>
                                                    <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-[#B45309] ring-1 ring-inset ring-amber-200/70">
                                                        {share}%
                                                    </span>
                                                </span>
                                            </div>

                                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${share}%` }}
                                                    transition={{
                                                        duration: 0.55,
                                                        delay: 0.15 + idx * 0.06,
                                                        ease: [0.22, 1, 0.36, 1],
                                                    }}
                                                    className={`h-full rounded-full ${barClass}`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="py-6 text-center text-xs text-slate-400">
                                No role usage data in this period.
                            </p>
                        )}
                    </motion.div>

                    {/* Error Reasons */}
                    <motion.div
                        variants={itemVariants}
                        className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-xs"
                    >
                        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 ring-1 ring-inset ring-red-200/80">
                                <AlertTriangle className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <h3 className="text-sm font-bold text-slate-900 truncate">Error Reasons</h3>
                                <p className="text-[11px] text-slate-500 truncate">Why AI calls failed in this period</p>
                            </div>
                        </div>

                        {errorRows.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {errorRows.map((e) => {
                                    const meta = ERROR_LABELS[e.code] || { label: humanize(e.code), hint: '' };
                                    return (
                                        <div key={`${e.feature}-${e.code}`} className="flex items-center justify-between gap-4 px-5 py-3.5">
                                            <div className="min-w-0">
                                                <p className="text-[13px] font-semibold text-slate-800 truncate">
                                                    {FEATURE_LABELS[e.feature] || humanize(e.feature)}
                                                    <span className="ml-2 rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-medium text-red-700">
                                                        {meta.label}
                                                    </span>
                                                </p>
                                                {meta.hint && <p className="text-[11px] text-slate-500 mt-0.5 truncate">{meta.hint}</p>}
                                            </div>
                                            <div className="shrink-0 text-right tabular-nums">
                                                <p className="text-sm font-bold text-slate-900">{nf(e.count)}</p>
                                                <p className="text-[10px] text-slate-400">Last: {fmtWhen(e.lastAt)}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="px-5 py-10 text-center text-sm text-slate-500">No errors in this period.</p>
                        )}
                    </motion.div>
                </div>

                {/* Footer Footnote */}
                <motion.div
                    variants={itemVariants}
                    className="flex items-start gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500"
                >
                    <Info className="h-3.5 w-3.5 shrink-0 text-slate-400 mt-0.5" />
                    <p>
                        AI Calls = successful + failed requests to the AI provider. Cached results did not call the AI. Records older than 90 days are removed automatically.
                    </p>
                </motion.div>
            </div>
        </motion.div>
    );
}

export default AiUsage;