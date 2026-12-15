
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Newspaper, Eye, Send, Loader2, Sparkles, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';

import { useDigestPreview, useSendDigestTest, useSendDigest } from '../../hooks/useSubscribers';

function DigestPanel() {
    const [testEmail, setTestEmail] = useState('');
    const preview = useDigestPreview();
    const test = useSendDigestTest();
    const send = useSendDigest();

    const data = preview.data?.data;
    const empty = data && !data.auctions && !data.blogs;
    const tooMany = data && data.recipients > data.maxRecipients;
    const message = send.data?.message || test.data?.message;
    const error = send.error?.response?.data?.message || test.error?.response?.data?.message
        || (preview.isError || send.isError || test.isError ? 'Something went wrong' : '');

    const onSend = () => {
        if (!window.confirm(`Send this digest to ${data.recipients} subscribers? This cannot be undone.`)) return;
        test.reset();
        send.mutate(undefined, { onSettled: () => preview.refetch() });
    };

    return (
        <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.24, ease: 'easeOut' }}
    className="mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_14px_40px_-18px_rgba(11,30,61,0.16)]"
>
    {/* Card Header */}
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-linear-to-r from-slate-50/90 via-white to-amber-50/35 p-4 sm:p-5">
        <div className="flex items-center gap-3">
           <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#1E3A5F] to-[#0F2442] text-amber-300 ring-1 ring-amber-400/20 shadow-xs">
    <Newspaper size={18} />
</span>
            <div>
                <h3 className="text-sm font-bold tracking-tight text-[#0B1E3D] sm:text-base">
                    Weekly Digest
                </h3>
                <p className="text-xs text-slate-500">
                    New auctions and blogs since the last digest
                </p>
            </div>
        </div>

        <motion.button
            type="button"
            onClick={() => preview.refetch()}
            disabled={preview.isFetching}
            whileHover={!preview.isFetching ? { y: -1, scale: 1.02 } : undefined}
            whileTap={!preview.isFetching ? { y: 0, scale: 0.97 } : undefined}
            transition={{ type: 'spring', stiffness: 430, damping: 24 }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition-all hover:border-[#D97706] hover:bg-amber-50/60 hover:text-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
            {preview.isFetching ? (
                <Loader2 size={15} className="animate-spin text-[#D97706]" />
            ) : (
                <Eye size={15} className="text-[#D97706]" />
            )}
            <span>{preview.isFetching ? 'Loading...' : 'Preview'}</span>
        </motion.button>
    </div>

    {/* Digest Preview & Dispatch Body */}
    <AnimatePresence mode="wait">
        {data && (
            <motion.div
                key="digest-preview-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="space-y-4 p-4 sm:p-5"
            >
                {/* Metrics Pills Strip */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 font-medium text-slate-700">
                        <span className="font-bold text-[#0B1E3D]">{data.auctions}</span> auctions
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 font-medium text-slate-700">
                        <span className="font-bold text-[#0B1E3D]">{data.blogs}</span> blogs
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 font-medium text-[#B45309]">
                        <span className="font-bold text-[#0B1E3D]">{data.recipients}</span> confirmed subscribers
                    </span>

                    {data.today && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3 py-1.5 font-medium text-sky-800">
                            Today: <strong className="font-bold">{data.today.sent}</strong> sent,{' '}
                            <strong className="font-bold">{data.today.failed}</strong> failed
                            {!data.today.finished && (
                                <span className="text-amber-700">(not finished)</span>
                            )}
                        </span>
                    )}
                </div>

                {empty ? (
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/60 px-4 py-3 text-xs font-medium text-amber-800 sm:text-sm"
                    >
                        <Sparkles size={16} className="shrink-0 text-[#D97706]" />
                        <span>Nothing new to send.</span>
                    </motion.div>
                ) : (
                    <>
                        {/* Sandboxed Email HTML Preview */}
                        <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100/60 shadow-inner">
                            <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50 px-3.5 py-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                <span>Email Template Preview</span>
                                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-slate-200/70">
                                    Sandboxed
                                </span>
                            </div>
                            <iframe
                                title="Digest preview"
                                sandbox=""
                                srcDoc={data.html}
                                className="h-96 w-full bg-white"
                            />
                        </div>

                        {/* Test & Dispatch Controls */}
                        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 sm:flex-row sm:items-center">
                            <input
                                type="email"
                                value={testEmail}
                                onChange={(e) => setTestEmail(e.target.value)}
                                placeholder="Test email address"
                                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1E3D] placeholder:text-slate-400 outline-none transition-all focus:border-[#D97706] focus:ring-3 focus:ring-[#D97706]/15"
                            />

                            <motion.button
                                type="button"
                                disabled={!testEmail || test.isPending}
                                onClick={() => {
                                    send.reset();
                                    test.mutate(testEmail);
                                }}
                                whileHover={!( !testEmail || test.isPending ) ? { y: -1, scale: 1.02 } : undefined}
                                whileTap={!( !testEmail || test.isPending ) ? { y: 0, scale: 0.97 } : undefined}
                                transition={{ type: 'spring', stiffness: 430, damping: 24 }}
                                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition-all hover:border-[#0B1E3D] hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1E3D] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                            >
                                {test.isPending && <Loader2 size={15} className="animate-spin text-[#D97706]" />}
                                <span>{test.isPending ? 'Sending...' : 'Send test'}</span>
                            </motion.button>

                            <motion.button
                                type="button"
                                onClick={onSend}
                                disabled={send.isPending || !data.recipients || tooMany || !!data.today}
                                whileHover={
                                    !(send.isPending || !data.recipients || tooMany || !!data.today)
                                        ? { y: -1.5, scale: 1.02 }
                                        : undefined
                                }
                                whileTap={
                                    !(send.isPending || !data.recipients || tooMany || !!data.today)
                                        ? { y: 0, scale: 0.97 }
                                        : undefined
                                }
                                transition={{ type: 'spring', stiffness: 430, damping: 24 }}
                                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] px-4.5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(217,119,6,0.55)] transition-all duration-200 hover:from-[#0B1E3D] hover:to-[#132F5E] hover:shadow-[0_10px_24px_-8px_rgba(11,30,61,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:text-sm"
                            >
                                {send.isPending ? (
                                    <Loader2 size={15} className="animate-spin text-amber-200" />
                                ) : (
                                    <Send size={15} />
                                )}
                                <span>{send.isPending ? 'Starting...' : 'Send digest'}</span>
                            </motion.button>
                        </div>

                        {/* Recipient Limit Warning */}
                        <AnimatePresence>
                            {tooMany && (
                                <motion.div
                                    key="too-many-warning"
                                    initial={{ opacity: 0, y: 6, x: -6 }}
                                    animate={{ opacity: 1, y: 0, x: [0, -5, 5, -3, 0] }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.25, ease: 'easeOut' }}
                                    className="flex items-center gap-2 rounded-xl border border-red-200/80 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-600 sm:text-sm"
                                >
                                    <AlertTriangle size={15} className="shrink-0" />
                                    <span>
                                        More than {data.maxRecipients} subscribers. The free email plan cannot send this.
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </>
                )}
            </motion.div>
        )}
    </AnimatePresence>

    {/* Status Messages (Success & Error) */}
    {(message || error) && (
        <div className="space-y-2 border-t border-slate-100 px-4 py-3.5 sm:px-5">
            <AnimatePresence mode="wait">
                {message && (
                    <motion.div
                        key="digest-message"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/75 px-3.5 py-2.5 text-xs font-medium text-emerald-700 sm:text-sm"
                    >
                        <CheckCircle2 size={15} className="shrink-0" />
                        <span>{message}</span>
                    </motion.div>
                )}

                {error && (
                    <motion.div
                        key="digest-error"
                        initial={{ opacity: 0, y: 6, x: -6 }}
                        animate={{ opacity: 1, y: 0, x: [0, -5, 5, -3, 0] }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className="flex items-center gap-2 rounded-xl border border-red-200/80 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-600 sm:text-sm"
                    >
                        <AlertCircle size={15} className="shrink-0" />
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )}
</motion.div>
    );
}

export default DigestPanel;