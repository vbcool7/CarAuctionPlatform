
import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCompareSummary } from '../hook/useAi';

function CompareInsights({ ids }) {
    const { mutate, data, error, isPending } = useCompareSummary();
    if (ids.length < 2) return null;

    return (
        <AnimatePresence mode="wait">
            {data ? (
                <motion.div
                    key="insights-summary"
                    initial={{ opacity: 0, y: 10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.99 }}
                    transition={{ duration: 0.24, ease: 'easeOut' }}
                    className="rounded-2xl border border-amber-200/80 bg-linear-to-br from-amber-50/80 via-white to-slate-50/70 p-5 shadow-[0_12px_32px_-18px_rgba(11,30,61,0.16)]"
                >
                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-amber-200/60 pb-2.5">
                        <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-[#0B1E3D]">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1E3D] text-amber-400 shadow-2xs">
                                <Sparkles size={14} />
                            </span>
                            <span>Key Differences</span>
                        </h2>
                        <span className="rounded-full border border-amber-300/70 bg-amber-100/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                            AI Highlight
                        </span>
                    </div>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.28, delay: 0.06 }}
                        className="whitespace-pre-line text-sm leading-relaxed text-slate-700"
                    >
                        {data.data.summary}
                    </motion.p>

                    <p className="mt-3.5 text-[11px] text-slate-400">
                        AI can make mistakes. Check the table and the listing before bidding.
                    </p>
                </motion.div>
            ) : (
                <motion.div
                    key="insights-trigger"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="my-7 rounded-2xl border border-slate-200/90 bg-linear-to-r from-white via-amber-50/35 to-white p-4 shadow-[0_10px_28px_-18px_rgba(11,30,61,0.14)] sm:p-5"
                >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100/80 text-[#D97706] ring-1 ring-amber-200">
                                <Sparkles size={17} />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#0B1E3D]">
                                    Quick Spec Comparison
                                </p>
                                <p className="text-xs text-slate-500">
                                    Generate a concise summary of key differences across selected vehicles.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {error && (
                                <motion.span
                                    initial={{ opacity: 0, x: 6 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="text-xs font-medium text-red-600"
                                >
                                    {error.response?.data?.message || 'Something went wrong. Please try again.'}
                                </motion.span>
                            )}

                            <motion.button
                                type="button"
                                onClick={() => mutate({ ids })}
                                disabled={isPending}
                                whileHover={!isPending ? { y: -1, scale: 1.02 } : undefined}
                                whileTap={!isPending ? { scale: 0.97 } : undefined}
                                transition={{ duration: 0.14, ease: 'easeOut' }}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0B1E3D] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#143263] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isPending ? (
                                    <Loader2 size={15} className="animate-spin text-amber-400" />
                                ) : (
                                    <Sparkles size={15} className="text-amber-400" />
                                )}
                                <span>{isPending ? 'Comparing...' : 'Show key differences'}</span>
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default CompareInsights;