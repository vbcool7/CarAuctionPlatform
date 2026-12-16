
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import {
    ChevronRight, ArrowLeft, CheckCircle, XCircle, Clock, AlertTriangle, ExternalLink, FileText, X, Loader2,
    Sparkles, RefreshCw
} from 'lucide-react';
import DisputeChat from './DisputeChat';
import PageLoader from '../../SharedComponents/PageLoader';
import { motion, AnimatePresence } from 'framer-motion';

import { formatLabel, formatPrice, fmtDate, fmtTime } from '../../utils/formatter';
import {
    useGetDisputeDetail, useStartDisputeReview, useAddDisputeNote, useResolveDispute,
} from '../../../hooks/useDispute';
import { useGenerateDisputeSummary } from '../../../hooks/useAi';

const STATUS_META = {
    open: { label: 'Open', cls: 'bg-blue-100 text-blue-700' },
    under_review: { label: 'Under Review', cls: 'bg-amber-100 text-amber-700' },
    resolved: { label: 'Resolved', cls: 'bg-green-100 text-green-700' },
    rejected: { label: 'Rejected', cls: 'bg-rose-100 text-rose-700' },
    closed: { label: 'Closed', cls: 'bg-slate-100 text-slate-600' },
    withdrawn: { label: 'Withdrawn', cls: 'bg-slate-100 text-slate-500' },
};

const OUTCOME_LABEL = {
    refund_buyer: 'Buyer refunded (order canceled)',
    release_seller: 'Released to seller',
};

// confirm modal
const ACTION_META = {
    refund_buyer: {
        label: 'Refund Buyer',
        title: 'Refund the buyer',
        desc: 'The full amount will be refunded to the buyer through Stripe, the order will be canceled, and the vehicle will be marked as unsold. This action cannot be reversed.',
        btn: 'bg-red-600 hover:bg-red-700 text-white',
    },
    release_seller: {
        label: 'Release to Seller',
        title: 'Release to seller',
        desc: 'The dispute will be resolved in favor of the seller, and the payout hold will be released.',
        btn: 'bg-green-600 hover:bg-green-700 text-white',
    },
    reject: {
        label: 'Reject Dispute',
        title: 'Reject dispute',
        desc: 'The complaint will be rejected, and the payout hold will be released.',
        btn: 'bg-rose-600 hover:bg-rose-700 text-white',
    },
    close: {
        label: 'Close Without Decision',
        title: 'Close without decision',
        desc: 'The dispute will be closed without any decision, and the payout hold will be released.',
        btn: 'bg-slate-700 hover:bg-slate-800 text-white',
    },
};

const humanize = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const roleLabel = (r) => (r === 'seller' ? 'Seller' : 'Buyer');
const errMsg = (err) => err?.response?.data?.message || 'Something went wrong';

function Row({ label, value }) {
    return (
        <div className="flex justify-between gap-4">
            <span className="text-slate-500 shrink-0">{label}</span>
            <span className="font-medium text-slate-700 text-right break-all">{value || '—'}</span>
        </div>
    );
}

function Card({ title, children }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-[#0B1E3D]">{title}</h3>
            {children}
        </div>
    );
}

function Evidence({ files }) {
    if (!files?.length) return <p className="text-[12px] text-slate-400">No evidence attached.</p>;
    return (
        <div className="flex flex-wrap gap-2">
            {files.map((f, i) => (
                <a
                    key={`${f.url}-${i}`}
                    href={f.url}
                    target="_blank"
                    rel="noreferrer"
                    title={f.name || 'Evidence'}
                    className="block w-20 h-20 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden hover:border-[#D97706]"
                >
                    {f.kind === 'pdf' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-slate-500 p-1">
                            <FileText size={22} />
                            <span className="text-[9px] leading-tight text-center break-all line-clamp-2">{f.name || 'PDF'}</span>
                        </div>
                    ) : (
                        <img src={f.url} alt={f.name || ''} className="w-full h-full object-cover" />
                    )}
                </a>
            ))}
        </div>
    );
}

const AI_LABELS = ['Summary', 'Complaint', 'Response', 'Evidence', 'Progress', 'Open questions'];

function AiSummaryText({ text }) {
    return (
        <div className="space-y-2 text-[13px] text-[#0B1E3D]">
            {text.split('\n').filter((l) => l.trim()).map((line, i) => {
                const label = AI_LABELS.find((l) => line.startsWith(`${l}:`));
                return (
                    <p key={i} className="wrap-break-word">
                        {label ? (
                            <><span className="font-semibold">{label}:</span>{line.slice(label.length + 1)}</>
                        ) : line}
                    </p>
                );
            })}
        </div>
    );
}

function AllDisputesDetail({ disputeId, setCurrentPage, setSelectedPaymentId }) {

    const { data, isLoading, isError } = useGetDisputeDetail(disputeId);
    const dispute = data?.dispute;

    const startReview = useStartDisputeReview();
    const addNote = useAddDisputeNote();
    const resolve = useResolveDispute();

    const [noteText, setNoteText] = useState('');
    const [modalAction, setModalAction] = useState(null);   // refund_buyer | release_seller | reject | close
    const [resolveNote, setResolveNote] = useState('');
    const [summary, setSummary] = useState(null);

    const aiSummary = useGenerateDisputeSummary();

    const backBtn = (
        <button
            onClick={() => setCurrentPage('all-disputes')}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-[#D97706] hover:bg-amber-50 hover:text-[#D97706]">
            <ArrowLeft size={16} />
            <span>Back to Disputes</span>
        </button>
    );

    if (isLoading) {
        return(
            <PageLoader
  title="Loading dispute details..."
  subtitle="Fetching active and resolved auction disputes"
/>
        )
    }

    if (isError || !dispute) {
        return (
            <div className="p-6">
                <p className="text-sm text-slate-500">Dispute not found.</p>
                {backBtn}
            </div>
        );
    }

    const status = STATUS_META[dispute.status] || STATUS_META.closed;
    const { actions, order, payout } = dispute;
    const busy = startReview.isPending || addNote.isPending || resolve.isPending;

    const openPayment = () => {
        if (!order?._id) return;
        setSelectedPaymentId(order._id);
        setCurrentPage('all-payments-detail');
    };

    // review start
    const onStartReview = () => {
        startReview.mutate(dispute._id, {
            onSuccess: (r) => {
                setSummary(null);
                toast.success(r?.message || 'Review started')
            },
            onError: (err) => toast.error(errMsg(err)),
        });
    };

    // add note
    const onAddNote = () => {
        const note = noteText.trim();
        if (note.length < 3) return toast.error('Note is too short');
        addNote.mutate({ id: dispute._id, note }, {
            onSuccess: () => {
                setNoteText('');
                setSummary(null);
                toast.success('Note added');
            },
            onError: (err) => toast.error(errMsg(err)),
        });
    };

    const closeModal = () => {
        if (resolve.isPending) return;
        setModalAction(null);
        setResolveNote('');
    };

    // resolve 
    const onConfirmResolve = () => {
        const note = resolveNote.trim();
        if (note.length < 3) return toast.error('Resolution note is required (both parties will see it)');
        resolve.mutate({ id: dispute._id, action: modalAction, note }, {
            onSuccess: (r) => {
                toast.success(r?.message || 'Dispute updated');
                setModalAction(null);
                setResolveNote('');
                setSummary(null);
            },
            onError: (err) => toast.error(errMsg(err)),
        });
    };

    // AI summary
    const saved = dispute.aiSummary
        ? { text: dispute.aiSummary.text, at: dispute.aiSummary.generatedAt, outdated: dispute.aiSummary.outdated }
        : null;
    const shownSummary = summary?.forId === dispute._id ? { ...summary, outdated: false } : saved;

    const onSummarize = (force = false) => {
        aiSummary.mutate({ id: dispute._id, force }, {
            onSuccess: (r) => {
                setSummary({ forId: dispute._id, text: r.data.summary, at: r.data.generatedAt });
                if (r.data.cached) toast.success('Summary is already up to date');
            },
            onError: (err) => toast.error(errMsg(err)),
        });
    };

    // btns based on actions
    const resolveButtons = [];
    if (actions?.canResolve) {
        if (actions.canRefund) resolveButtons.push('refund_buyer');
        resolveButtons.push('release_seller', 'reject');
    }
    if (actions?.canClose) resolveButtons.push('close');

    const modalMeta = modalAction ? ACTION_META[modalAction] : null;

    const initials = (name) => (name || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

    return (
        <div className="pb-6">

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex flex-col gap-4 sm:gap-5 md:flex-row md:items-center md:justify-between pb-5 sm:pb-6"
            >
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold text-[#0B1E3D] truncate">
                        Dispute Details
                    </h1>

                    <nav
                        aria-label="Breadcrumb"
                        className="mt-2 flex flex-wrap items-center gap-y-1 text-[11px] sm:text-xs md:text-[13px]"
                    >
                        <span
                            onClick={() => setCurrentPage("dashboard")}
                            className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors whitespace-nowrap"
                        >
                            Dashboard
                        </span>

                        <span className="mx-1 text-slate-300 shrink-0">
                            <ChevronRight size={15} />
                        </span>

                        <span className="text-slate-500 whitespace-nowrap">
                            Dispute Management
                        </span>

                        <span className="mx-1 text-slate-300 shrink-0">
                            <ChevronRight size={15} />
                        </span>

                        <span
                            onClick={() => setCurrentPage("all-disputes")}
                            className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors whitespace-nowrap"
                        >
                            All Disputes
                        </span>

                        <span className="mx-1 text-slate-300 shrink-0">
                            <ChevronRight size={15} />
                        </span>

                        <span className="font-medium text-[#D97706] truncate max-w-[180px] sm:max-w-none">
                            {dispute.disputeId}
                        </span>
                    </nav>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: "spring", stiffness: 400, damping: 24 }}
                        onClick={() => setCurrentPage("all-disputes")}
                        className="group inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100/90 hover:bg-amber-50 px-3.5 py-2 text-[13px] font-medium text-[#0B1E3D] hover:text-[#D97706] shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer"
                    >
                        <ArrowLeft
                            size={15}
                            className="shrink-0 text-slate-500 group-hover:text-[#D97706] group-hover:-translate-x-0.5 transition-all duration-200"
                        />
                        <span className="whitespace-nowrap">Back</span>
                    </motion.button>

                    {order?._id && (
                        <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            transition={{ type: "spring", stiffness: 400, damping: 24 }}
                            onClick={openPayment}
                            className="group inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1E3D]/90 hover:bg-[#D97706] px-4 py-2 text-[13px] font-semibold text-white shadow-sm hover:shadow-[0_10px_24px_-6px_rgba(217,119,6,0.45)] transition-all duration-200 cursor-pointer"
                        >
                            <span className="whitespace-nowrap">View Payment</span>
                            <ExternalLink
                                size={15}
                                className="shrink-0 text-amber-300 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                            />
                        </motion.button>
                    )}
                </div>
            </motion.div>

            {/* alerts */}
            {dispute.isStale && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                    <AlertTriangle size={18} className="mt-0.5 text-red-500 shrink-0" />
                    <p className="text-sm text-red-700">
                        <span className="font-semibold">Overdue.</span> This dispute has been open for {dispute.daysOpen} days. The payout is still on hold.
                    </p>
                </div>
            )}

            {/* Resolution */}
            {dispute.resolution && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="group mb-5 sm:mb-6 flex items-start gap-3 sm:gap-3.5 rounded-xl border border-slate-200/80 hover:border-amber-200/80 bg-slate-50/90 p-3.5 sm:p-4 shadow-2xs hover:shadow-sm transition-[box-shadow,border-color] duration-300"
                >
                    <span className="mt-0.5 w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-300">
                        <CheckCircle size={16} />
                    </span>

                    <div className="min-w-0 flex-1 text-xs sm:text-sm text-slate-700">
                        <p className="font-semibold text-[#0B1E3D]">
                            {STATUS_META[dispute.status]?.label || humanize(dispute.status)}
                            {dispute.resolution.outcome
                                ? ` · ${OUTCOME_LABEL[dispute.resolution.outcome] || humanize(dispute.resolution.outcome)}`
                                : ""}
                        </p>

                        {dispute.resolution.note && (
                            <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-slate-600 wrap-break-word">
                                {dispute.resolution.note}
                            </p>
                        )}

                        <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                            {dispute.resolution.by?.name ? `${dispute.resolution.by.name} · ` : ""}
                            {fmtDate(dispute.resolution.at)}, {fmtTime(dispute.resolution.at)}
                        </p>
                    </div>
                </motion.div>
            )}

            {/* Summary Strip */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="group/strip mb-5 sm:mb-6 rounded-2xl border border-slate-200/80 hover:border-amber-200/80 bg-white p-4 sm:p-5 shadow-sm hover:shadow-md transition-[box-shadow,border-color] duration-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-100"
            >
                {/* Column 1: Dispute ID & Status */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.04 }}
                    className="min-w-0 pt-1 sm:pt-0"
                >
                    <p className="text-[11px] font-medium text-slate-500">Dispute ID</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0B1E3D] truncate" title={dispute.disputeId}>
                        {dispute.disputeId}
                    </p>
                    <span
                        className={`mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${status.cls}`}
                    >
                        {status.label}
                    </span>
                </motion.div>

                {/* Column 2: Category & Order Amount */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.08 }}
                    className="min-w-0 pt-4 sm:pt-0 sm:pl-6"
                >
                    <p className="text-[11px] font-medium text-slate-500">Category</p>
                    <p
                        className="mt-0.5 text-sm font-semibold text-[#0B1E3D] truncate"
                        title={dispute.category?.name || ""}
                    >
                        {dispute.category?.name || "—"}
                    </p>

                    <p className="mt-3 text-[11px] font-medium text-slate-500">Order Amount</p>
                    <p className="mt-0.5 text-sm font-bold text-[#0B1E3D] tabular-nums truncate">
                        {formatPrice(dispute.amount)}
                    </p>
                </motion.div>

                {/* Column 3: Raised On & Open For */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.12 }}
                    className="min-w-0 pt-4 sm:pt-0 lg:pl-6"
                >
                    <p className="text-[11px] font-medium text-slate-500">Raised On</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0B1E3D] tabular-nums">
                        {fmtDate(dispute.createdAt)}, {fmtTime(dispute.createdAt)}
                    </p>

                    <p className="mt-3 text-[11px] font-medium text-slate-500">Open For</p>
                    <p
                        className={`mt-0.5 text-sm font-semibold tabular-nums ${dispute.isStale ? "text-red-600" : "text-[#0B1E3D]"
                            }`}
                    >
                        {dispute.daysOpen != null ? `${dispute.daysOpen} day(s)` : "—"}
                    </p>
                </motion.div>

                {/* Column 4: Reviewed By & Review Started */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.16 }}
                    className="min-w-0 pt-4 sm:pt-0 sm:pl-6"
                >
                    <p className="text-[11px] font-medium text-slate-500">Reviewed By</p>
                    <p
                        className="mt-0.5 text-sm font-semibold text-[#0B1E3D] truncate"
                        title={dispute.reviewedBy?.name || ""}
                    >
                        {dispute.reviewedBy?.name || "—"}
                    </p>

                    <p className="mt-3 text-[11px] font-medium text-slate-500">Review Started</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0B1E3D] tabular-nums">
                        {dispute.reviewStartedAt
                            ? `${fmtDate(dispute.reviewStartedAt)}, ${fmtTime(dispute.reviewStartedAt)}`
                            : "—"}
                    </p>
                </motion.div>
            </motion.div>

            {/* 3-column grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 space-y-6 pb-6">

                {/* ============================ LEFT ============================ */}
                <div className="space-y-5 sm:space-y-6 min-w-0">

                    {/* Raised By */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.04 }}
                    >
                        <Card title={`Raised By (${roleLabel(dispute.raisedBy?.role)})`}>
                            <div className="mb-3.5 pb-3 border-b border-slate-100 flex items-center gap-3 min-w-0">
                                <span className="w-9 h-9 shrink-0 rounded-xl bg-[#0B1E3D] text-[#F59E0B] flex items-center justify-center text-xs font-bold shadow-2xs">
                                    {initials(dispute.raisedBy?.name)}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-[#0B1E3D] truncate">
                                        {dispute.raisedBy?.name || "—"}
                                    </p>
                                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-[#D97706]">
                                        {roleLabel(dispute.raisedBy?.role)}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2.5 text-xs sm:text-[13px] divide-y divide-slate-100/80">
                                <div className="pt-0 first:pt-0">
                                    <Row label="Name" value={dispute.raisedBy?.name} />
                                </div>
                                <div className="pt-2.5">
                                    <Row label="Email" value={dispute.raisedBy?.email} />
                                </div>
                                <div className="pt-2.5">
                                    <Row label="User Type" value={formatLabel(dispute.raisedBy?.type)} />
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* Against */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.08 }}
                    >
                        <Card title={`Against (${roleLabel(dispute.against?.role)})`}>
                            <div className="mb-3.5 pb-3 border-b border-slate-100 flex items-center gap-3 min-w-0">
                                <span className="w-9 h-9 shrink-0 rounded-xl bg-amber-50 text-[#D97706] border border-amber-200/70 flex items-center justify-center text-xs font-bold">
                                    {initials(dispute.against?.name)}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-[#0B1E3D] truncate">
                                        {dispute.against?.name || "—"}
                                    </p>
                                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-[#0B1E3D]">
                                        {roleLabel(dispute.against?.role)}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2.5 text-xs sm:text-[13px] divide-y divide-slate-100/80">
                                <div className="pt-0 first:pt-0">
                                    <Row label="Name" value={dispute.against?.name} />
                                </div>
                                <div className="pt-2.5">
                                    <Row label="Email" value={dispute.against?.email} />
                                </div>
                                <div className="pt-2.5">
                                    <Row label="User Type" value={formatLabel(dispute.against?.type)} />
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* Order & Payout */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.12 }}
                    >
                        <Card title="Order & Payout">
                            {order ? (
                                <div className="space-y-2.5 text-xs sm:text-[13px] divide-y divide-slate-100/80">
                                    <div className="pt-0 first:pt-0">
                                        <Row label="Order ID" value={order.orderId} />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row label="Listing ID" value={dispute.listingId} />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row
                                            label="Sale Type"
                                            value={order.source === "auction" ? "Auction" : "Buy Now"}
                                        />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row label="Order Status" value={formatLabel(order.status)} />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row label="Handover" value={formatLabel(order.handoverStatus)} />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row
                                            label="Paid On"
                                            value={
                                                order.paidAt
                                                    ? `${fmtDate(order.paidAt)}, ${fmtTime(order.paidAt)}`
                                                    : null
                                            }
                                        />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row
                                            label="Payout"
                                            value={
                                                payout
                                                    ? `${payout.payoutId} (${formatLabel(payout.status)})`
                                                    : null
                                            }
                                        />
                                    </div>
                                    <div className="pt-2.5">
                                        <Row
                                            label="Payout Hold"
                                            value={
                                                payout ? (payout.disputeHold ? "On hold" : "No hold") : null
                                            }
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-xl bg-slate-50/90 px-3.5 py-5 text-center">
                                    <p className="text-xs sm:text-sm font-medium text-slate-500">
                                        Order record not found.
                                    </p>
                                </div>
                            )}
                        </Card>
                    </motion.div>

                    {/* Vehicle Info */}
                    {dispute.vehicleTitle && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.16 }}
                            whileHover={{ y: -2 }}
                        >
                            <Card title="Vehicle">
                                <div className="group/veh flex items-center gap-3.5 rounded-xl bg-slate-50/80 hover:bg-amber-50/45 p-2.5 transition-colors duration-200 min-w-0">
                                    <div className="w-22 sm:w-24 h-15 sm:h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 shadow-2xs">
                                        {dispute.vehicleImage ? (
                                            <img
                                                src={dispute.vehicleImage}
                                                alt={dispute.vehicleTitle}
                                                className="w-full h-full object-cover group-hover/veh:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-slate-400">
                                                No Photo
                                            </div>
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-100/80 text-[#B45309] mb-1">
                                            Showroom Listing
                                        </span>
                                        <p
                                            className="text-sm font-semibold text-[#0B1E3D] group-hover/veh:text-[#D97706] transition-colors truncate"
                                            title={dispute.vehicleTitle}
                                        >
                                            {dispute.vehicleTitle}
                                        </p>
                                        <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                                            {dispute.listingId}
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </div>

                {/* ============================ MIDDLE ============================ */}
                <div className="space-y-5 sm:space-y-6 min-w-0">

                    {/* Complaint */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.04 }}
                    >
                        <Card title="Complaint">
                            <div className="rounded-xl bg-slate-50/75 p-3.5 sm:p-4">
                                <p className="text-xs sm:text-[13px] leading-relaxed text-[#0B1E3D] whitespace-pre-wrap wrap-break-word">
                                    {dispute.description || "—"}
                                </p>
                            </div>

                            <div className="mt-4 pt-3.5 border-t border-slate-100">
                                <div className="mb-2.5 flex items-center justify-between gap-2">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                        Evidence
                                    </p>
                                    {Array.isArray(dispute.evidence) && dispute.evidence.length > 0 && (
                                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-[#D97706] tabular-nums">
                                            {dispute.evidence.length} {dispute.evidence.length === 1 ? "file" : "files"}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <Evidence files={dispute.evidence} />
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* Response */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.08 }}
                    >
                        <Card title={`Response from ${roleLabel(dispute.against?.role)}`}>
                            {dispute.response ? (
                                <>
                                    <div className="rounded-xl bg-amber-50/35 border border-amber-200/50 p-3.5 sm:p-4">
                                        <p className="text-xs sm:text-[13px] leading-relaxed text-[#0B1E3D] whitespace-pre-wrap wrap-break-word">
                                            {dispute.response.description}
                                        </p>
                                        <p className="mt-2 text-[11px] font-medium text-slate-500 tabular-nums">
                                            {fmtDate(dispute.response.at)}, {fmtTime(dispute.response.at)}
                                        </p>
                                    </div>

                                    <div className="mt-4 pt-3.5 border-t border-slate-100">
                                        <div className="mb-2.5 flex items-center justify-between gap-2">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                                Evidence
                                            </p>
                                            {Array.isArray(dispute.response.evidence) &&
                                                dispute.response.evidence.length > 0 && (
                                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#0B1E3D] tabular-nums">
                                                        {dispute.response.evidence.length}{" "}
                                                        {dispute.response.evidence.length === 1 ? "file" : "files"}
                                                    </span>
                                                )}
                                        </div>
                                        <div className="min-w-0">
                                            <Evidence files={dispute.response.evidence} />
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-xl bg-slate-50/90 px-3.5 py-5 text-center">
                                    <p className="text-xs sm:text-[13px] font-medium text-slate-500">
                                        The other party has not responded yet.
                                    </p>
                                </div>
                            )}
                        </Card>
                    </motion.div>

                    {/* Timeline */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26, delay: 0.12 }}
                    >
                        <Card title="Timeline">
                            {dispute.timeline?.length > 0 ? (
                                <div className="relative space-y-4 before:content-[''] before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-px before:bg-slate-200/80">
                                    {dispute.timeline.map((t, i) => {
                                        const bad = ["rejected", "withdrawn"].includes(t.status);
                                        const good = ["resolved", "closed"].includes(t.status);

                                        return (
                                            <motion.div
                                                key={`${t.status}-${i}`}
                                                initial={{ opacity: 0, x: -6 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 340,
                                                    damping: 26,
                                                    delay: Math.min(i * 0.04, 0.28),
                                                }}
                                                className="relative flex items-start gap-3.5 min-w-0"
                                            >
                                                <span
                                                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ring-4 ring-white ${bad
                                                        ? "bg-red-50 text-red-600"
                                                        : good
                                                            ? "bg-emerald-50 text-emerald-600"
                                                            : "bg-amber-50 text-[#D97706]"
                                                        }`}
                                                >
                                                    {bad ? (
                                                        <XCircle size={16} />
                                                    ) : good ? (
                                                        <CheckCircle size={16} />
                                                    ) : (
                                                        <Clock size={16} />
                                                    )}
                                                </span>

                                                <div className="flex-1 min-w-0 pt-0.5">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="text-xs sm:text-[14px] font-semibold text-[#0B1E3D]">
                                                            {humanize(t.status)}
                                                        </p>
                                                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                                                            {humanize(t.by)}
                                                        </span>
                                                    </div>

                                                    <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                                                        {fmtDate(t.at)}, {fmtTime(t.at)}
                                                    </p>

                                                    {t.note && (
                                                        <p className="mt-1.5 rounded-lg bg-slate-50/90 px-2.5 py-2 text-xs text-slate-600 leading-relaxed wrap-break-word">
                                                            {t.note}
                                                        </p>
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-xl bg-slate-50/90 px-3.5 py-5 text-center">
                                    <p className="text-xs sm:text-sm font-medium text-slate-500">
                                        No timeline available.
                                    </p>
                                </div>
                            )}
                        </Card>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    >

                        <Card title="Actions">
                            {actions?.canStartReview || resolveButtons.length > 0 ? (
                                <div className="space-y-2.5">
                                    {actions.canStartReview && (
                                        <motion.button
                                            type="button"
                                            disabled={busy}
                                            onClick={onStartReview}
                                            whileHover={busy ? {} : { y: -1.5, scale: 1.01 }}
                                            whileTap={busy ? {} : { scale: 0.98 }}
                                            transition={{ type: "spring", stiffness: 380, damping: 24 }}
                                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] py-2.5 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm hover:shadow-[0_8px_20px_-6px_rgba(217,119,6,0.45)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all duration-200"
                                        >
                                            {startReview.isPending && (
                                                <Loader2 size={15} className="animate-spin shrink-0" />
                                            )}
                                            <span>{startReview.isPending ? "Starting..." : "Start Review"}</span>
                                        </motion.button>
                                    )}

                                    {resolveButtons.map((a, idx) => (
                                        <motion.button
                                            key={a}
                                            type="button"
                                            disabled={busy}
                                            onClick={() => {
                                                setModalAction(a);
                                                setResolveNote("");
                                            }}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                type: "spring",
                                                stiffness: 360,
                                                damping: 24,
                                                delay: Math.min(idx * 0.04, 0.2),
                                            }}
                                            whileHover={busy ? {} : { y: -1.5, scale: 1.01 }}
                                            whileTap={busy ? {} : { scale: 0.98 }}
                                            className={`w-full rounded-xl py-2.5 px-4 text-xs sm:text-sm font-semibold shadow-2xs hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all duration-200 ${a === "close"
                                                ? "border border-slate-200/90 bg-white text-[#0B1E3D] hover:border-amber-200/80 hover:bg-amber-50/40"
                                                : ACTION_META[a].btn
                                                }`}
                                        >
                                            {ACTION_META[a].label}
                                        </motion.button>
                                    ))}

                                    {(dispute.status === "open" ||
                                        (actions.canResolve &&
                                            !actions.canRefund &&
                                            dispute.viewerRole !== "admin")) && (
                                            <div className="pt-1 space-y-1.5">
                                                {dispute.status === "open" && (
                                                    <p className="rounded-lg bg-amber-50/60 px-2.5 py-2 text-[11px] leading-relaxed text-[#92400E]">
                                                        You must click &ldquo;Start Review&rdquo; before resolving or rejecting a dispute.
                                                    </p>
                                                )}
                                                {actions.canResolve &&
                                                    !actions.canRefund &&
                                                    dispute.viewerRole !== "admin" && (
                                                        <p className="rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-500">
                                                            Only an admin can issue a refund to the buyer.
                                                        </p>
                                                    )}
                                            </div>
                                        )}
                                </div>
                            ) : (
                                <div className="rounded-xl bg-slate-50/90 px-3.5 py-4 text-center">
                                    <p className="text-xs sm:text-[13px] font-medium text-slate-500">
                                        No further actions are available for this dispute.
                                    </p>
                                </div>
                            )}
                        </Card>
                    </motion.div>
                </div>

                {/* ============================ RIGHT ============================ */}
                <div className="space-y-6">

                    {/* AI summary */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    >
                        <Card title="AI Summary">
                            <AnimatePresence mode="wait">
                                {shownSummary ? (
                                    <motion.div
                                        key="ai-summary-content"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.3, ease: "easeOut" }}
                                        className="space-y-4"
                                    >
                                        {/* Summary Surface Panel */}
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.99 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.25, ease: "easeOut" }}
                                            className="relative rounded-2xl bg-slate-50/95 p-4 sm:p-5 shadow-2xs overflow-hidden"
                                        >
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <motion.span
                                                    initial={{ opacity: 0, x: -6 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: 0.08, duration: 0.25 }}
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-[#D97706]"
                                                >
                                                    <motion.span
                                                        animate={{ rotate: [0, 14, -8, 0] }}
                                                        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                                                        className="inline-flex"
                                                    >
                                                        <Sparkles size={12} />
                                                    </motion.span>
                                                    <span>AI Brief</span>
                                                </motion.span>
                                                {shownSummary.outdated && (
                                                    <motion.span
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ type: "spring", stiffness: 400, damping: 24 }}
                                                        className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600"
                                                    >
                                                        <AlertTriangle size={11} /> Outdated
                                                    </motion.span>
                                                )}
                                                <span className="text-xs text-slate-400 truncate">
                                                    {fmtTime(shownSummary.at)}
                                                </span>
                                            </div>

                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: 0.12, duration: 0.3 }}
                                                className="text-sm text-slate-700 leading-relaxed"
                                            >
                                                <AiSummaryText text={shownSummary.text} />
                                            </motion.div>
                                        </motion.div>

                                        {/* Disclaimer & Regenerate Row */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.14, duration: 0.25 }}
                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1"
                                        >
                                            <p className="text-xs text-slate-400 leading-relaxed">
                                                Generated {fmtDate(shownSummary.at)}, {fmtTime(shownSummary.at)}. AI can make mistakes and does not recommend a decision. Check it against the complaint and timeline.
                                            </p>

                                            <motion.button
                                                type="button"
                                                disabled={aiSummary.isPending}
                                                onClick={() => onSummarize(true)}
                                                whileHover={aiSummary.isPending ? {} : { scale: 1.03, y: -1 }}
                                                whileTap={aiSummary.isPending ? {} : { scale: 0.97 }}
                                                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                                                className="group relative overflow-hidden shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1E3D] shadow-2xs hover:bg-amber-50/80 hover:text-[#D97706] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200"
                                            >
                                                {aiSummary.isPending ? (
                                                    <Loader2 size={13} className="animate-spin text-[#D97706]" />
                                                ) : (
                                                    <RefreshCw
                                                        size={13}
                                                        className="text-[#D97706] transition-transform duration-300 group-hover:-rotate-90"
                                                    />
                                                )}
                                                <span>{aiSummary.isPending ? "Regenerating..." : "Regenerate"}</span>
                                            </motion.button>
                                        </motion.div>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="ai-summary-empty"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.3, ease: "easeOut" }}
                                        className="rounded-2xl bg-slate-50/95 p-4 sm:p-5"
                                    >
                                        <div className="flex items-start gap-3 mb-4">
                                            <motion.div
                                                animate={{ y: [0, -2, 0] }}
                                                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] shadow-2xs"
                                            >
                                                <Sparkles size={16} />
                                            </motion.div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold text-[#0B1E3D]">
                                                    Instant Case Overview
                                                </p>
                                                <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                                                    Get a short, neutral summary of the complaint, response and timeline.
                                                </p>
                                            </div>
                                        </div>

                                        <motion.button
                                            type="button"
                                            disabled={aiSummary.isPending}
                                            onClick={() => onSummarize(false)}
                                            whileHover={aiSummary.isPending ? {} : { scale: 1.02, y: -1 }}
                                            whileTap={aiSummary.isPending ? {} : { scale: 0.98 }}
                                            transition={{ type: "spring", stiffness: 360, damping: 22 }}
                                            className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#0B1E3D] via-[#15315E] to-[#0B1E3D] py-2.5 px-4 text-sm font-semibold text-white shadow-md shadow-[#0B1E3D]/20 hover:shadow-lg hover:shadow-[#D97706]/25 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-shadow duration-300"
                                        >
                                            {/* Subtle AI Shimmer Sweep */}
                                            {!aiSummary.isPending && (
                                                <motion.span
                                                    aria-hidden="true"
                                                    initial={{ x: "-120%" }}
                                                    animate={{ x: "220%" }}
                                                    transition={{
                                                        repeat: Infinity,
                                                        repeatDelay: 2.8,
                                                        duration: 1.4,
                                                        ease: "easeInOut",
                                                    }}
                                                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-[#F59E0B]/30 to-transparent skew-x-12"
                                                />
                                            )}

                                            {/* Active Generating Pulse Glow */}
                                            {aiSummary.isPending && (
                                                <motion.span
                                                    aria-hidden="true"
                                                    initial={{ opacity: 0.4 }}
                                                    animate={{ opacity: [0.4, 0.85, 0.4] }}
                                                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                                                    className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#D97706]/25 via-[#F59E0B]/30 to-[#D97706]/25"
                                                />
                                            )}

                                            <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-md bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white shadow-2xs">
                                                {aiSummary.isPending ? (
                                                    <Loader2 size={12} className="animate-spin" />
                                                ) : (
                                                    <Sparkles
                                                        size={12}
                                                        className="transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                                                    />
                                                )}
                                            </span>

                                            <span className="relative z-10">
                                                {aiSummary.isPending ? "Summarizing..." : "Summarize with AI"}
                                            </span>
                                        </motion.button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Card>
                    </motion.div>

                    {/* Internal Notes */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    >
                        <Card title="Internal Notes">
                            <p className="mb-3.5 rounded-lg bg-slate-50/90 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
                                This information is visible only to admins and managers, not to buyers or sellers.
                            </p>

                            {dispute.adminNotes?.length > 0 ? (
                                <div className="mb-4 space-y-2.5 max-h-72 overflow-y-auto pr-0.5">
                                    {dispute.adminNotes.map((n, i) => (
                                        <motion.div
                                            key={n._id || i}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                type: "spring",
                                                stiffness: 340,
                                                damping: 26,
                                                delay: Math.min(i * 0.04, 0.24),
                                            }}
                                            className="rounded-xl border border-slate-200/70 hover:border-amber-200/80 bg-slate-50/80 hover:bg-amber-50/25 p-3 sm:p-3.5 transition-colors duration-200 min-w-0"
                                        >
                                            <p className="text-xs sm:text-[13px] leading-relaxed text-[#0B1E3D] whitespace-pre-wrap wrap-break-word">
                                                {n.note}
                                            </p>
                                            <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                                                <span className="font-medium text-slate-600">
                                                    {n.by?.name || humanize(n.by?.role) || "Staff"}
                                                </span>{" "}
                                                · {fmtDate(n.at)}, {fmtTime(n.at)}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="mb-4 rounded-xl bg-slate-50/90 px-3.5 py-4 text-center">
                                    <p className="text-xs sm:text-[13px] font-medium text-slate-500">
                                        No notes yet.
                                    </p>
                                </div>
                            )}

                            <div className="space-y-2.5">
                                <textarea
                                    value={noteText}
                                    onChange={(e) => setNoteText(e.target.value)}
                                    maxLength={1000}
                                    rows={3}
                                    placeholder="Add an internal note..."
                                    className="w-full rounded-xl border border-slate-200/90 bg-white p-3 text-xs sm:text-[13px] leading-relaxed text-[#0B1E3D] placeholder:text-slate-400 outline-none focus:border-[#D97706] focus:ring-2 focus:ring-amber-500/15 transition-all duration-200 resize-y min-h-[76px]"
                                />

                                <div className="flex items-center justify-between gap-2 px-0.5 text-[11px] text-slate-400 tabular-nums">
                                    <span>
                                        {noteText.trim().length < 3 && noteText.length > 0
                                            ? "At least 3 characters required"
                                            : "Staff-only note"}
                                    </span>
                                    <span>{noteText.length}/1000</span>
                                </div>

                                <motion.button
                                    type="button"
                                    disabled={busy || noteText.trim().length < 3}
                                    onClick={onAddNote}
                                    whileHover={busy || noteText.trim().length < 3 ? {} : { y: -1.5, scale: 1.01 }}
                                    whileTap={busy || noteText.trim().length < 3 ? {} : { scale: 0.98 }}
                                    transition={{ type: "spring", stiffness: 380, damping: 24 }}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D97706] bg-white hover:bg-[#D97706] py-2.5 px-4 text-xs sm:text-sm font-semibold text-[#D97706] hover:text-white shadow-2xs hover:shadow-[0_8px_20px_-6px_rgba(217,119,6,0.4)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-[#D97706] cursor-pointer transition-all duration-200"
                                >
                                    {addNote.isPending && (
                                        <Loader2 size={15} className="animate-spin shrink-0" />
                                    )}
                                    <span>{addNote.isPending ? "Adding..." : "Add Note"}</span>
                                </motion.button>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            </div>

            {/* dispute chat */}
            <DisputeChat disputeId={dispute._id} status={dispute.status} />

            {/* resolve confirm modal */}
            {modalMeta && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="text-base font-semibold text-[#0B1E3D]">{modalMeta.title}</h3>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-slate-400 hover:text-slate-600">
                                <X size={18} />
                            </button>
                        </div>

                        <p className="mt-2 text-[13px] text-slate-600">{modalMeta.desc}</p>

                        <label className="mt-4 block text-[12px] font-medium text-slate-700">
                            Resolution note <span className="text-red-500">*</span>
                            <span className="ml-1 font-normal text-slate-400">(Visible to both buyer and seller)</span>
                        </label>
                        <textarea
                            value={resolveNote}
                            onChange={(e) => setResolveNote(e.target.value)}
                            maxLength={1000}
                            rows={4}
                            className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-[13px] outline-none focus:border-[#D97706]"
                        />

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={resolve.isPending}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={onConfirmResolve}
                                disabled={resolve.isPending || resolveNote.trim().length < 3}
                                className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${modalMeta.btn}`}>
                                {resolve.isPending ? 'Please wait...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AllDisputesDetail;