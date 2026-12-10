
import React, { useState } from 'react';
import { X, Sparkles, Loader2, ShieldAlert, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import EvidencePicker from './EvidencePicker';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

import { useGetDisputeCategories, useRaiseDispute } from '../../../hook/useDispute';
import { getDisputeIcon, checkEvidenceFiles } from '../../../utils/disputeIcons';
import { useSuggestDisputeCategory } from '../../../hook/useAi';

const MIN_DESC = 20;
const MAX_DESC = 2000;

function RaiseDisputeModal({ order, role, deadline, onClose, onRaised }) {

    const { data, isLoading, isError } = useGetDisputeCategories(role);

    const raise = useRaiseDispute();
    const suggest = useSuggestDisputeCategory();

    const [categoryId, setCategoryId] = useState('');
    const [description, setDescription] = useState('');
    const [files, setFiles] = useState([]);
    const [error, setError] = useState('');

    const categories = data?.categories || [];
    const busy = raise.isPending;

    const close = () => { if (!busy) onClose(); };

    const trimmedLength = description.trim().length;
const meetsMinDesc = trimmedLength >= MIN_DESC;

    const onSuggest = () => {
        suggest.mutate({ description: description.trim(), as: role }, {
            onSuccess: (res) => {
                const picks = (res?.data?.categories || []).filter((p) => categories.some((c) => c._id === p._id));
                if (picks.length === 0) {
                    toast.info('No clear match. Please choose a category yourself.');
                    return;
                }
                setCategoryId(picks[0]._id);
                setError('');
                toast.info(
                    picks.length > 1
                        ? `Suggested: ${picks[0].name} (or ${picks[1].name}). Please confirm.`
                        : `Suggested: ${picks[0].name}. Please confirm.`
                );
            },
            onError: (err) => toast.error(err?.response?.data?.message || 'Could not suggest a category'),
        });
    };

    const submit = (e) => {
        e.preventDefault();
        const desc = description.trim();

        if (!categoryId) return setError('Please select a category');
        if (desc.length < MIN_DESC) return setError(`Please describe the problem (at least ${MIN_DESC} characters)`);
        const fileErr = checkEvidenceFiles(files);
        if (fileErr) return setError(fileErr);

        setError('');
        raise.mutate({ orderId: order._id, categoryId, description: desc, files }, {
            onSuccess: (res) => {
                toast.success(res?.message || 'Dispute raised');
                onRaised?.(res?.dispute);
                onClose();
            },
            onError: (err) => setError(err?.response?.data?.message || 'Could not raise the dispute'),
        });
    };

    return (
        <motion.div
    role="dialog"
    aria-modal="true"
    aria-labelledby="raise-dispute-title"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    onClick={close}
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:p-4"
>
    <motion.form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="flex w-full sm:max-w-lg max-h-[92dvh] sm:max-h-[90vh] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/20"
    >
        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3.5 sm:px-6 sm:py-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-200/80 text-[#D97706]">
                    <ShieldAlert size={18} />
                </div>
                <div className="min-w-0">
                    <h3
                        id="raise-dispute-title"
                        className="text-sm sm:text-base font-semibold tracking-tight text-[#0B1E3D] truncate"
                    >
                        Raise a Dispute
                    </h3>
                    <p className="text-xs text-slate-500 truncate">
                        Order <span className="font-medium text-slate-700">{order?.orderId}</span>
                    </p>
                </div>
            </div>

            <motion.button
                type="button"
                whileHover={{ rotate: 90, scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                transition={{ duration: 0.16 }}
                onClick={close}
                disabled={busy}
                aria-label="Close modal"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
                <X size={18} />
            </motion.button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-5 scroll-smooth">
            {/* Info Banner */}
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-linear-to-br from-amber-50/90 to-amber-50/40 p-3 text-xs leading-relaxed text-amber-900">
                <Info className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5" />
                <p>
                    Use this for problems with the payment or the order. For any other question, please contact Support.{' '}
                    {role === 'buyer'
                        ? 'While a dispute is open, the seller’s payout is on hold.'
                        : 'While a dispute is open, your payout for this order is on hold.'}
                    {deadline && (
                        <span className="block mt-1 font-medium text-amber-950">
                            Deadline: {new Date(deadline).toLocaleDateString('en-GB')}
                        </span>
                    )}
                </p>
            </div>

            {/* Category Selector */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13px] font-medium text-slate-700">
                        Category <span className="text-red-500">*</span>
                    </label>
                    {categories.length > 0 && (
                        <span className="text-[11px] text-slate-400">
                            Select one
                        </span>
                    )}
                </div>

                {isLoading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="h-16 rounded-xl border border-slate-100 bg-slate-50 animate-pulse"
                            />
                        ))}
                    </div>
                )}

                {isError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                        Could not load categories. Please refresh and try again.
                    </div>
                )}

                {!isLoading && !isError && categories.length === 0 && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                        No dispute categories are available right now. Please contact Support.
                    </div>
                )}

                {!isLoading && !isError && categories.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {categories.map((c) => {
                            const Icon = getDisputeIcon(c.icon);
                            const active = categoryId === c._id;
                            return (
                                <motion.button
                                    key={c._id}
                                    type="button"
                                    disabled={busy}
                                    whileHover={{ y: active ? 0 : -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ duration: 0.14 }}
                                    onClick={() => setCategoryId(c._id)}
                                    className={`relative flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors disabled:opacity-50 cursor-pointer ${
                                        active
                                            ? 'border-[#D97706]/70 text-slate-900'
                                            : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                                    }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="dispute-modal-category-bg"
                                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                                            className="absolute inset-0 rounded-xl bg-amber-50/90 ring-1 ring-inset ring-[#D97706]/25"
                                        />
                                    )}

                                    <span
                                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                            active
                                                ? 'bg-amber-100 text-[#D97706]'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        <Icon size={16} />
                                    </span>

                                    <span className="relative z-10 min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-1.5">
                                            <span
                                                className={`block text-[13px] font-medium truncate ${
                                                    active ? 'text-[#B45309]' : 'text-slate-800'
                                                }`}
                                            >
                                                {c.name}
                                            </span>
                                            {active && (
                                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                                            )}
                                        </span>
                                        {c.description && (
                                            <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 line-clamp-2">
                                                {c.description}
                                            </span>
                                        )}
                                    </span>
                                </motion.button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Description & AI Category Suggestion */}
            <div>
                <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[13px] font-medium text-slate-700">
                        What happened? <span className="text-red-500">*</span>
                    </label>
                    <span
                        className={`text-[11px] tabular-nums transition-colors ${
                            meetsMinDesc ? 'text-emerald-600 font-medium' : 'text-slate-400'
                        }`}
                    >
                        {trimmedLength}/{MAX_DESC} (min {MIN_DESC})
                    </span>
                </div>

                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={MAX_DESC}
                    rows={4}
                    disabled={busy}
                    placeholder="Describe the problem clearly, with dates and amounts if relevant."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-150 focus:bg-white focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/20 resize-y min-h-26 disabled:opacity-50"
                />

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={onSuggest}
                        disabled={busy || suggest.isPending || !meetsMinDesc || categories.length < 2}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50/70 px-3 py-1.5 text-[12px] font-medium text-[#B45309] hover:border-[#D97706] hover:bg-amber-100/70 transition-colors disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
                    >
                        {suggest.isPending ? (
                            <Loader2 size={13} className="animate-spin text-[#D97706]" />
                        ) : (
                            <Sparkles size={13} className="text-[#D97706]" />
                        )}
                        <span>{suggest.isPending ? 'Suggesting...' : 'Suggest a category'}</span>
                    </motion.button>

                    {!meetsMinDesc && categories.length >= 2 && (
                        <span className="text-[11px] text-slate-400">
                            Type {MIN_DESC - trimmedLength} more chars for AI suggestion
                        </span>
                    )}
                </div>
            </div>

            {/* Evidence Picker */}
            <div>
                <EvidencePicker files={files} onChange={setFiles} disabled={busy} />
            </div>

            {/* Rule Note */}
            <p className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
                You can raise only one dispute per order. Once submitted, it cannot be edited, but you can withdraw it while it is open.
            </p>

            {/* Animated Error Alert */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                    >
                        <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        {/* Sticky Modal Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-4 py-3.5 sm:px-6 shrink-0">
            <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={close}
                disabled={busy}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
                Cancel
            </motion.button>

            <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                disabled={busy || categories.length === 0}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-b from-[#E5850B] to-[#D97706] px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-amber-900/15 hover:from-[#D97706] hover:to-[#B45309] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{busy ? 'Submitting...' : 'Submit Dispute'}</span>
            </motion.button>
        </div>
    </motion.form>
</motion.div>
    );
}

export default RaiseDisputeModal;