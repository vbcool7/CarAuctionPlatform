
import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AboutMainImg from '../assets/Images/AboutMainImg.png';
import { X, GitCompareArrows, Plus, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Breadcrumbs from './Breadcrumbs';
import Loader from './Loader';
import CompareInsights from './CompareInsights';
import { useCompare } from './CompareBar';

import { usePublicAuctionDetails } from '../hook/useVehicle';

const text = (value) => {
    if (value === null || value === undefined || value === '') return '—';
    const s = String(value).replace(/_/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
};

const makeName = (make = '') => (make.length <= 3
    ? make.toUpperCase()
    : make.split(/[_\s-]+/).map(text).join(' '));

const title = (v) => `${v.year} ${makeName(v.make)} ${v.model}`;

const price = (v) => {
    const fixed = /buy|fixed/i.test(v.priceType || '');
    const [label, amount] = fixed ? ['Buy now', v.buyNowPrice]
        : v.currentBid ? ['Current bid', v.currentBid]
            : ['Starting bid', v.startingBidPrice];
    return amount ? `AED ${Number(amount).toLocaleString('en-AE')} (${label})` : '—';
};

const detailPath = (v) => {
    const kind = ['live', 'upcoming'].includes(v.auctionStatus) ? v.auctionStatus : 'ended';
    return `/${kind}-auction-detail/${v._id}`;
};

const ROWS = [
    ['Price', price],
    ['Auction status', (v) => text(v.auctionStatus)],
    ['Year', (v) => v.year],
    ['Mileage', (v) => (v.mileage != null ? `${Number(v.mileage).toLocaleString('en-AE')} km` : '—')],
    ['Trim', (v) => text(v.trim)],
    ['Body type', (v) => text(v.bodyType)],
    ['Engine', (v) => text(v.engineSize)],
    ['Cylinders', (v) => text(v.cylinders)],
    ['Transmission', (v) => text(v.transmission)],
    ['Fuel', (v) => text(v.fuelType)],
    ['Color', (v) => text(v.exteriorColor)],
    ['Emirate', (v) => text(v.emirate)],
    ['Title status', (v) => text(v.titleStatus)],
    ['Accident history', (v) => text(v.accidentHistory)],
    ['Overall condition', (v) => text(v.overallCondition)],
    ['Mechanical', (v) => text(v.mechanicalCondition)],
    ['Exterior', (v) => text(v.exteriorCondition)],
    ['Repainted', (v) => text(v.repainted)],
    ['Tires', (v) => text(v.tiresCondition)],
    ['Keys', (v) => text(v.numberOfKeys)],
];

const breadcrumbItems = [
    { label: 'Home', path: '/' },
    { label: 'Vehicle List', path: '/vehicle-list' },
    { label: 'Compare Vehicles' },
];

function ComparePage() {
    const [onlyDiff, setOnlyDiff] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const ids = [...new Set((searchParams.get('ids') || '').split(',').filter(Boolean))].slice(0, 3);
    const results = usePublicAuctionDetails(ids);
    const { remove } = useCompare();

    const removeOne = (id) => {
        remove(id);
        const rest = ids.filter((x) => x !== id);
        setSearchParams(rest.length ? { ids: rest.join(',') } : {}, { replace: true });
    };

    if (!ids.length) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-16 text-center">
                <p className="text-slate-600">No vehicles selected.</p>
                <Link to="/vehicle-list" className="mt-3 inline-block font-semibold text-[#D97706]">Go to vehicle list</Link>
            </div>
        );
    }

    if (results.some((r) => r.isLoading)) {
        return <Loader />;
    }

    const columns = ids.map((id, i) => ({ id, v: results[i].data?.data }));
    const loaded = columns.filter((c) => c.v);

    const visibleRows = onlyDiff
        ? ROWS.filter(([, get]) => new Set(loaded.map((c) => String(get(c.v)))).size > 1)
        : ROWS;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="min-h-screen bg-slate-50/70 pb-14"
        >

            {/* Top Showroom Banner */}
            <div className="relative overflow-hidden border-t border-amber-400/20 bg-[#0B1E3D] text-white">
                <img
                    src={AboutMainImg}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#081326]/92 via-[#0B1E3D]/70 to-[#081326]/30"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#081326]/55 via-transparent to-transparent"
                />

                <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-5 lg:px-6">
                    <div className="mb-5 [&_a]:text-slate-200 [&_a:hover]:text-amber-300 [&_li]:text-slate-300 [&_span]:text-slate-200">
                        <Breadcrumbs items={breadcrumbItems} />
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.28, ease: 'easeOut' }}
                        >
                            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#0B1E3D]/75 px-3 py-1 text-[11px] font-semibold tracking-wide text-amber-300 backdrop-blur-xs">
                                <GitCompareArrows size={13} />
                                HEAD-TO-HEAD VEHICLE COMPARISON
                            </div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-xs sm:text-3xl">
                                Compare Vehicles Side-by-Side
                            </h1>
                            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-200 sm:text-sm">
                                Evaluate pricing, mileage, trim, and auction status at a glance before placing your next bid.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.28, delay: 0.06, ease: 'easeOut' }}
                            className="flex flex-wrap items-center gap-2.5"
                        >
                            <button
                                type="button"
                                onClick={() => setOnlyDiff((prev) => !prev)}
                                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold backdrop-blur-xs transition ${onlyDiff
                                        ? 'border-amber-400 bg-amber-500/25 text-amber-200 shadow-xs'
                                        : 'border-white/20 bg-[#0B1E3D]/65 text-slate-100 hover:border-white/35 hover:bg-[#0B1E3D]/85'
                                    }`}
                            >
                                <SlidersHorizontal size={14} className="text-amber-400" />
                                {onlyDiff ? 'Showing Differences Only' : 'Show Differences Only'}
                            </button>

                            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                                <Link
                                    to="/vehicle-list"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-950/40 transition hover:bg-amber-600"
                                >
                                    <Plus size={15} />
                                    Add / Change Vehicles
                                </Link>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Overlapping Main Comparison Board */}
            <div className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 sm:px-5 lg:px-6">
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_50px_-20px_rgba(11,30,61,0.18)]">
                    <div className="overflow-x-auto">

                        <table className="w-full min-w-140 table-fixed border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 bg-linear-to-b from-slate-50 to-white">
                                    <th className="w-44 p-5 text-left align-top">
                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E3D] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                            Overview
                                        </span>
                                        <p className="mt-3 text-sm font-bold text-[#0B1E3D]">
                                            {columns.length} {columns.length === 1 ? 'Vehicle' : 'Vehicles'}
                                        </p>
                                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                            {onlyDiff
                                                ? `${visibleRows.length} differing specs`
                                                : `${ROWS.length} key specifications`}
                                        </p>
                                    </th>

                                    <AnimatePresence initial={false}>
                                        {columns.map(({ id, v }, idx) => (
                                            <motion.th
                                                key={id}
                                                layout
                                                initial={{ opacity: 0, y: 12 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.94 }}
                                                transition={{
                                                    duration: 0.22,
                                                    delay: idx * 0.05,
                                                    ease: 'easeOut',
                                                }}
                                                className="group relative border-l border-slate-200/80 bg-white p-4 text-left align-top"
                                            >
                                                <motion.button
                                                    type="button"
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => removeOne(id)}
                                                    aria-label="Remove vehicle"
                                                    title="Remove vehicle"
                                                    className="absolute top-6 right-6 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-slate-500 shadow-sm backdrop-blur-xs transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <X size={14} />
                                                </motion.button>

                                                {v ? (
                                                    <div className="flex flex-col">
                                                        <div className="relative mb-3 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200/70">
                                                            {v.images?.[0]?.url ? (
                                                                <img
                                                                    src={v.images[0].url}
                                                                    alt={title(v)}
                                                                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                                                                />
                                                            ) : (
                                                                <div className="flex aspect-[16/10] w-full items-center justify-center text-xs text-slate-400">
                                                                    No image
                                                                </div>
                                                            )}

                                                            <div
                                                                aria-hidden="true"
                                                                className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-[#0B1E3D]/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                                            />
                                                        </div>

                                                        <Link
                                                            to={detailPath(v)}
                                                            className="inline-flex items-start justify-between gap-1.5 text-sm font-bold leading-snug text-[#0B1E3D] transition hover:text-[#D97706]"
                                                        >
                                                            <span className="line-clamp-2">{title(v)}</span>
                                                            <ArrowUpRight
                                                                size={15}
                                                                className="mt-0.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D97706]"
                                                            />
                                                        </Link>
                                                    </div>
                                                ) : (
                                                    <div className="flex aspect-[16/10] items-center justify-center rounded-xl bg-red-50/70 p-3 text-center">
                                                        <span className="text-xs font-medium text-red-600">
                                                            This vehicle could not be loaded.
                                                        </span>
                                                    </div>
                                                )}
                                            </motion.th>
                                        ))}
                                    </AnimatePresence>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleRows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={columns.length + 1}
                                            className="py-12 text-center text-sm text-slate-500"
                                        >
                                            All compared specifications are identical across these vehicles.
                                        </td>
                                    </tr>
                                ) : (
                                    visibleRows.map(([label, get], rowIdx) => {
                                        const different =
                                            new Set(loaded.map((c) => String(get(c.v)))).size > 1;

                                        return (
                                            <motion.tr
                                                key={label}
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{
                                                    duration: 0.16,
                                                    delay: Math.min(rowIdx * 0.02, 0.2),
                                                    ease: 'easeOut',
                                                }}
                                                className={`border-t border-slate-100 transition-colors ${different
                                                    ? 'bg-amber-50/60 hover:bg-amber-50/90'
                                                    : 'hover:bg-slate-50/80'
                                                    }`}
                                            >
                                                <td className="p-4 text-xs font-semibold text-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        {different ? (
                                                            <span
                                                                title="Values differ"
                                                                className="h-2 w-2 shrink-0 rounded-full bg-[#D97706] ring-3 ring-amber-500/15"
                                                            />
                                                        ) : (
                                                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                                                        )}
                                                        <span>{label}</span>
                                                    </div>
                                                </td>

                                                {columns.map(({ id, v }) => (
                                                    <td
                                                        key={id}
                                                        className={`border-l border-slate-100/90 break-words p-4 text-sm ${different
                                                            ? 'font-semibold text-[#0B1E3D]'
                                                            : 'text-slate-700'
                                                            }`}
                                                    >
                                                        {v ? get(v) : '—'}
                                                    </td>
                                                ))}
                                            </motion.tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Bottom Legend Bar */}
                <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D97706] ring-3 ring-amber-500/15" />
                        <span>Amber highlighted rows show key differences between vehicles.</span>
                    </div>
                    <span className="text-slate-400">
                        Details are as listed by the seller.
                    </span>
                </div>

                {/* AI comparison */}
                <CompareInsights key={ids.join(',')} ids={ids} />
            </div>
        </motion.div>
    );
}

export default ComparePage;