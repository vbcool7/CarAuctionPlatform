
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Paperclip, MessageSquareReply, Clock, HelpCircle, ExternalLink, Copy, Check,
} from 'lucide-react';

function TicketDetailModal({ ticket, statusLabel, formatDate, onClose }) {
    
    const [copiedId, setCopiedId] = useState(false);

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    useEffect(() => {
        if (!copiedId) return;
        const timer = setTimeout(() => setCopiedId(false), 1800);
        return () => clearTimeout(timer);
    }, [copiedId]);

    const handleCopyId = async () => {
        if (!ticket?.supportId) return;
        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(ticket.supportId);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = ticket.supportId;
                textarea.setAttribute('readonly', '');
                textarea.style.position = 'absolute';
                textarea.style.left = '-9999px';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
            setCopiedId(true);
        } catch {
            setCopiedId(false);
        }
    };

    return (
        <motion.div
            key="ticket-detail-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-0 sm:p-4"
        >
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="ticket-detail-subject"
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="flex w-full sm:max-w-lg max-h-[90dvh] sm:max-h-[85vh] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/20"
            >
                {/* Sticky Header */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-linear-to-r from-slate-50/90 via-white to-amber-50/30 px-4 py-4 sm:px-6 shrink-0">
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            {/* Copyable Support ID Badge */}
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.95 }}
                                onClick={handleCopyId}
                                title="Copy ticket ID"
                                aria-label={copiedId ? 'Copied ticket ID' : `Copy ticket ID ${ticket.supportId}`}
                                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset transition-colors cursor-pointer ${copiedId
                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/25'
                                        : 'bg-slate-100 text-slate-700 ring-slate-200/80 hover:bg-amber-50 hover:text-[#B45309] hover:ring-amber-300/70'
                                    }`}
                            >
                                <span>{ticket.supportId}</span>
                                <AnimatePresence mode="wait" initial={false}>
                                    {copiedId ? (
                                        <motion.span
                                            key="copied"
                                            initial={{ opacity: 0, scale: 0.6, rotate: -15 }}
                                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                            exit={{ opacity: 0, scale: 0.6 }}
                                            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                                            className="inline-flex items-center gap-0.5 text-emerald-600"
                                        >
                                            <Check size={11} strokeWidth={2.5} />
                                            <span className="text-[10px]">Copied</span>
                                        </motion.span>
                                    ) : (
                                        <motion.span
                                            key="copy"
                                            initial={{ opacity: 0, scale: 0.7 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.7 }}
                                            transition={{ duration: 0.14 }}
                                            className="inline-flex items-center text-slate-400"
                                        >
                                            <Copy size={11} />
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </motion.button>

                            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] ring-1 ring-inset ring-amber-300/60">
                                {statusLabel}
                            </span>
                        </div>

                        <h2
                            id="ticket-detail-subject"
                            className="mt-2 wrap-break-word text-base sm:text-lg font-bold tracking-tight text-[#0B1E3D] leading-snug"
                        >
                            {ticket.subject}
                        </h2>
                    </div>

                    <motion.button
                        type="button"
                        whileHover={{ rotate: 90, scale: 1.06 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ duration: 0.16 }}
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                        <X size={18} />
                    </motion.button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-5 scroll-smooth">
                    {/* Ticket Description & Timestamp */}
                    <div className="space-y-2.5">
                        <p className="whitespace-pre-wrap wrap-break-word text-xs sm:text-sm leading-relaxed text-slate-700">
                            {ticket.description}
                        </p>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                            <Clock size={12} className="shrink-0 text-slate-400" />
                            <span>{formatDate(ticket.createdAt)}</span>
                        </div>
                    </div>

                    {/* Attachments */}
                    {ticket.attachment?.length > 0 && (
                        <div className="space-y-2 pt-1">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Attachments ({ticket.attachment.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {ticket.attachment.map((file) => (
                                    <motion.a
                                        key={file._id}
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        whileHover={{ y: -1 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="group inline-flex max-w-full items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-[#B45309] hover:border-[#D97706] hover:bg-amber-100/70 transition-colors"
                                    >
                                        <Paperclip size={13} className="shrink-0 text-[#D97706]" />
                                        <span className="truncate">{file.fileName}</span>
                                        <ExternalLink
                                            size={12}
                                            className="shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                        />
                                    </motion.a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Support Replies */}
                    <div className="space-y-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-50 text-[#D97706] ring-1 ring-inset ring-amber-200/70">
                                    <MessageSquareReply size={13} />
                                </span>
                                <h3 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                                    Support Replies
                                </h3>
                            </div>
                            {ticket.replies?.length > 0 && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                                    {ticket.replies.length}
                                </span>
                            )}
                        </div>

                        <AnimatePresence initial={false}>
                            {ticket.replies?.length ? (
                                <div className="space-y-2.5">
                                    {ticket.replies.map((r, idx) => (
                                        <motion.div
                                            key={r._id}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                type: 'spring',
                                                stiffness: 400,
                                                damping: 28,
                                                delay: idx * 0.05,
                                            }}
                                            className="rounded-xl border border-amber-200/75 bg-linear-to-br from-amber-50/90 to-amber-50/40 p-3.5 shadow-2xs"
                                        >
                                            <p className="whitespace-pre-wrap wrap-break-word text-xs sm:text-sm leading-relaxed text-slate-800">
                                                {r.message}
                                            </p>
                                            <p className="mt-2 text-[11px] font-medium text-amber-900/60">
                                                {formatDate(r.createdAt)}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-xs sm:text-sm text-slate-500"
                                >
                                    No reply yet. Our support team will respond here soon.
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Sticky Footer Note */}
                <div className="flex items-start gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-6 text-[11px] sm:text-xs text-slate-500 shrink-0">
                    <HelpCircle size={14} className="shrink-0 text-slate-400 mt-0.5" />
                    <p className="leading-relaxed">
                        Need more help? Submit a new ticket and mention{' '}
                        <button
                            type="button"
                            onClick={handleCopyId}
                            className="font-semibold text-slate-700 hover:text-[#D97706] underline decoration-dotted underline-offset-2 transition-colors cursor-pointer"
                        >
                            {ticket.supportId}
                        </button>
                        .
                    </p>
                </div>
            </motion.div>
        </motion.div>
    );
}

export default TicketDetailModal;