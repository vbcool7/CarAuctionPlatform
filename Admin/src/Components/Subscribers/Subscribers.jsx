
import React, { useEffect, useState } from 'react';
import { Download, Loader2, UserCheck, UserMinus, Users, Mail, Inbox } from 'lucide-react';
import SearchBar from '../SharedComponents/SearchBar';
import FilterDropdown from '../SharedComponents/FilterDropdown';
import PageLoader from '../SharedComponents/PageLoader';
import DigestPanel from './DigestPanel';
import { motion } from 'framer-motion';

import { fmtDate, fmtTime, formatLabel } from '../utils/formatter';
import { getPaginationRange } from '../utils/getPaginationRange';
import { useGetSubscribers, useExportSubscribers } from '../../hooks/useSubscribers';

const statusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'Active', value: 'active' },
    { label: 'Unsubscribed', value: 'unsubscribed' },
];

function Subscribers({ setCurrentPage }) {
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState('');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    const { data, isLoading, isError, isPlaceholderData } = useGetSubscribers({
        page, status, search: debouncedSearch,
    });
    const exportCsv = useExportSubscribers();

    const rows = data?.subscribers ?? [];
    const stats = data?.stats ?? {};
    const totalPages = data?.pagination?.totalPages || 1;
    const total = data?.pagination?.total || 0;

    if (isLoading) {
        return (
            <PageLoader />
        )
    }
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load subscribers</p>;

    return (
        <div className="pb-6">

            {/* header */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex flex-col gap-4 pb-6 md:flex-row md:items-center md:justify-between"
            >
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#0B1E3D] md:text-2xl">
                        Subscribers
                    </h1>

                    <div className="mt-2 flex items-center text-[11px] md:text-[13px]">
                        <motion.span
                            whileHover={{ x: 1 }}
                            transition={{ duration: 0.14 }}
                            onClick={() => setCurrentPage('dashboard')}
                            className="cursor-pointer font-medium text-slate-500 transition-colors hover:text-[#D97706]"
                        >
                            Dashboard
                        </motion.span>
                        <span className="mx-2 text-slate-300">/</span>
                        <span className="font-semibold text-[#D97706]">Subscribers</span>
                    </div>
                </div>

                <motion.button
                    type="button"
                    onClick={() => exportCsv.mutate()}
                    disabled={exportCsv.isPending || !stats.active}
                    whileHover={
                        !(exportCsv.isPending || !stats.active)
                            ? { y: -1.5, scale: 1.02 }
                            : undefined
                    }
                    whileTap={
                        !(exportCsv.isPending || !stats.active)
                            ? { y: 0, scale: 0.97 }
                            : undefined
                    }
                    transition={{ type: 'spring', stiffness: 430, damping: 24 }}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-500/20 bg-linear-to-r from-[#D97706] to-[#B45309] px-4.5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(217,119,6,0.55)] transition-all duration-200 hover:from-[#0B1E3D] hover:to-[#132F5E] hover:shadow-[0_10px_24px_-8px_rgba(11,30,61,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                    {exportCsv.isPending ? (
                        <Loader2 size={16} className="animate-spin text-amber-200" />
                    ) : (
                        <motion.span
                            initial={false}
                            whileHover={{ y: 1.5 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            className="inline-flex"
                        >
                            <Download size={16} />
                        </motion.span>
                    )}
                    <span>{exportCsv.isPending ? 'Exporting...' : 'Export Active (CSV)'}</span>
                </motion.button>
            </motion.div>

            {exportCsv.isError && <p className="mb-3 text-sm text-red-600">Export failed. Please try again.</p>}

             <DigestPanel />

            {/* Subscriber Stats Strip */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: 0.04, ease: 'easeOut' }}
                className="mb-4 flex flex-wrap items-center gap-2.5"
            >
                <motion.div
                    whileHover={{ y: -1 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2 text-xs font-medium text-emerald-800 shadow-2xs"
                >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-600">
                        <UserCheck size={14} />
                    </span>
                    <span>Active:</span>
                    <span className="text-sm font-bold text-emerald-700">{stats.active ?? 0}</span>
                </motion.div>

                <motion.div
                    whileHover={{ y: -1 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 py-2 text-xs font-medium text-slate-600 shadow-2xs"
                >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-200/70 text-slate-600">
                        <UserMinus size={14} />
                    </span>
                    <span>Unsubscribed:</span>
                    <span className="text-sm font-bold text-[#0B1E3D]">{stats.unsubscribed ?? 0}</span>
                </motion.div>

                <div className="hidden items-center gap-1.5 rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-2 text-xs font-medium text-[#B45309] sm:inline-flex">
                    <Users size={13} className="text-[#D97706]" />
                    <span>Total:</span>
                    <span className="font-bold text-[#0B1E3D]">
                        {(stats.active ?? 0) + (stats.unsubscribed ?? 0) + (stats.pending ?? 0)}
                    </span>
                </div>
            </motion.div>

            {/* Search & Filter Toolbar */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.08, ease: 'easeOut' }}
                className="my-7 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_10px_28px_-18px_rgba(11,30,61,0.14)] transition-all focus-within:border-amber-300/80 sm:p-4"
            >
                <div className="min-w-55 flex-1">
                    <SearchBar
                        placeholder="Search by email..."
                        value={search}
                        onChange={(value) => setSearch(value)}
                    />
                </div>

                <div className="w-full sm:w-48">
                    <FilterDropdown
                        label="All Status"
                        options={statusOptions}
                        value={status}
                        onChange={(value) => {
                            setStatus(value);
                            setPage(1);
                        }}
                    />
                </div>
            </motion.div>

            {/* table */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.1, ease: 'easeOut' }}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_14px_40px_-18px_rgba(11,30,61,0.14)]"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="border-b border-slate-200 bg-linear-to-b from-slate-50 to-slate-100/70 text-[11px] font-bold uppercase tracking-wider text-[#0B1E3D]/75">
                            <tr>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Subscribed On</th>
                                <th className="px-6 py-4">Unsubscribed On</th>
                            </tr>
                        </thead>

                        <tbody
                            className={`divide-y divide-slate-100 transition-opacity duration-200 
                                ${isPlaceholderData ? 'opacity-50' : 'opacity-100'}`}
                        >
                            {rows.length > 0 ? (
                                rows.map((s, idx) => {
                                    const isActive = s.status === 'active';

                                    return (
                                        <motion.tr
                                            key={s._id}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.18,
                                                delay: Math.min(idx * 0.025, 0.25),
                                                ease: 'easeOut',
                                            }}
                                            className="group text-[13px] transition-colors hover:bg-amber-50/45"
                                        >
                                            {/* Email with subtle icon badge */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0B1E3D]/5 text-[#0B1E3D] transition-colors group-hover:bg-[#D97706]/15 group-hover:text-[#D97706]">
                                                        <Mail size={14} />
                                                    </span>
                                                    <span className="break-all font-semibold text-[#0B1E3D]">
                                                        {s.email}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Status Pill with live dot */}
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold
                                                        ${s.status === 'active'
                                                            ? 'border-emerald-200/90 bg-emerald-50/80 text-emerald-700'
                                                            : s.status === 'pending'
                                                                ? 'border-amber-200 bg-amber-50 text-amber-700'
                                                                : 'border-slate-200 bg-slate-100/80 text-slate-600'
                                                        }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full
                                                            ${s.status === 'active'
                                                                ? 'bg-emerald-500'
                                                                : s.status === 'pending'
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-slate-400'
                                                            }`}
                                                    />
                                                    {formatLabel(s.status)}
                                                </span>
                                            </td>

                                            {/* Subscribed Date & Time */}
                                            <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                                                <span className="font-medium text-slate-800">
                                                    {fmtDate(s.createdAt)}
                                                </span>
                                                <span className="mx-1.5 text-slate-300">•</span>
                                                <span className="text-xs text-slate-500">
                                                    {fmtTime(s.createdAt)}
                                                </span>
                                            </td>

                                            {/* Unsubscribed Date */}
                                            <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                                                {s.unsubscribedAt ? (
                                                    <span className="font-medium text-slate-600">
                                                        {fmtDate(s.unsubscribedAt)}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-300">—</span>
                                                )}
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-6 py-14 text-center">
                                        <div className="mx-auto flex max-w-xs flex-col items-center">
                                            <span className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                <Inbox size={20} />
                                            </span>
                                            <p className="text-sm font-semibold text-[#0B1E3D]">
                                                No Data Found
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Try adjusting your search email or status filter.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 bg-white">

                    <p className="hidden sm:block text-xs text-slate-500">
                        Page <span className="font-semibold text-[#0B1E3D]">{page}</span> of{' '}
                        <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
                        <span className="ml-2 text-slate-400">({total} subscribers)</span>
                    </p>

                    <div className="flex items-center gap-1.5 mx-auto sm:mx-0 sm:ml-auto">
                        <button
                            type="button"
                            onClick={() => setPage((p) => p - 1)}
                            disabled={page === 1}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                            Previous
                        </button>

                        {getPaginationRange(page, totalPages).map((num, idx) =>
                            num === '...' ? (
                                <span key={`dot-${idx}`} className="px-2 py-1.5 text-xs font-medium text-slate-400">...</span>
                            ) : (
                                <button
                                    type="button"
                                    key={num}
                                    onClick={() => setPage(num)}
                                    className={`min-w-8 h-8 px-2 rounded-lg text-xs font-semibold border transition-all ${page === num
                                        ? 'bg-[#D97706] text-white border-[#D97706] shadow-sm'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-amber-50 hover:text-[#D97706] hover:border-amber-200'}`}>
                                    {num}
                                </button>
                            )
                        )}

                        <button
                            type="button"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={page === totalPages}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Subscribers;