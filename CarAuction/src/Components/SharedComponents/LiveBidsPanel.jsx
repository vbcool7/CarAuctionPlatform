
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatPrice } from '../../utils/formatters';

function LiveBidsPanel({ bids = [] }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 290, damping: 24 }}
            className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/75 bg-white px-3 py-5 shadow-2xs"
        >
            {/* Header */}
            <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="h-4 w-1 shrink-0 rounded-full bg-[#D97706]" />
                    <h3 className="truncate text-sm font-bold tracking-tight text-[#0B1E3D]">
                        Live Bidding History
                    </h3>
                    <span className="relative ml-0.5 flex h-2 w-2 shrink-0">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                </div>

                <motion.span
                    key={bids.length}
                    initial={{ scale: 0.9, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600"
                >
                    {bids.length} {bids.length === 1 ? 'Bid' : 'Bids'}
                </motion.span>
            </div>

            <AnimatePresence mode="wait">
                {bids.length === 0 ? (
                    <motion.div
                        key="empty-bids"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                        className="rounded-xl border border-dashed border-slate-200/80 bg-slate-50/50 px-4 py-8 text-center"
                    >
                        <p className="text-sm font-medium text-slate-600">No bids yet</p>
                        <p className="mt-1 text-xs text-slate-400">
                            Be the first to place a bid on this vehicle.
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="bids-list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="max-h-90 space-y-2 overflow-y-auto pr-0.5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
                    >
                        <AnimatePresence initial={false}>
                            {bids.map((bid, i) => {
                                const isHighest = i === 0;
                                const bidderName = bid.label || 'Bidder';
                                const initial = bidderName.trim().slice(0, 1).toUpperCase() || 'B';
                                const formattedTime = bid.createdAt
                                    ? new Date(bid.createdAt).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })
                                    : '--';

                                return (
                                    <motion.div
                                        layout
                                        key={bid._id || i}
                                        initial={{ opacity: 0, y: -10, scale: 0.985 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, x: -12 }}
                                        transition={{
                                            type: 'spring',
                                            stiffness: 340,
                                            damping: 26,
                                            delay: Math.min(i * 0.03, 0.2),
                                        }}
                                        whileHover={{ x: 2 }}
                                        className={`flex min-w-0 items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition-colors duration-200 ${isHighest
                                                ? 'border-amber-200/90 bg-amber-50/60'
                                                : 'border-slate-200/60 bg-slate-50/60 hover:border-slate-300/80 hover:bg-white'
                                            }`}
                                    >
                                        {/* Left: Avatar + Bidder + Timestamp */}
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <span
                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isHighest
                                                        ? 'bg-[#D97706] text-white shadow-2xs'
                                                        : 'bg-white text-[#0B1E3D] ring-1 ring-slate-200/80'
                                                    }`}
                                            >
                                                {initial}
                                            </span>

                                            <div className="min-w-0">
                                                <div className="flex min-w-0 items-center gap-1.5">
                                                    <span className="truncate text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                                                        {bidderName}
                                                    </span>
                                                    {isHighest && (
                                                        <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.2 text-[9px] font-bold tracking-wide text-[#B45309] uppercase">
                                                            Highest
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="text-[11px] text-slate-400">
                                                    {formattedTime}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Right: Bid Amount */}
                                        <span
                                            className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold sm:text-[13px] ${isHighest
                                                    ? 'bg-white text-[#B45309] ring-1 ring-amber-200/80'
                                                    : 'text-[#0B1E3D]'
                                                }`}
                                        >
                                            {formatPrice(bid.amount)}
                                        </span>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default LiveBidsPanel;