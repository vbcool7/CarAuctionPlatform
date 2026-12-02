import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, ChevronLeft, ChevronRight, Gavel } from "lucide-react";
import { formatPrice } from "../utils/formatters";
import { useGetPublicAuctionBids } from "../hook/useBid";

const formatBidTime = (createdAt) => {
    if (!createdAt) return "--";

    return new Date(createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
};

function BiddingHistoryTab({ vehicle }) {
    const [page, setPage] = useState(1);
    const limit = 10;

    const { data, isLoading, isFetching } = useGetPublicAuctionBids(
        vehicle?._id,
        page,
        limit
    );

    const bids = data?.data || [];
    const pagination = data?.pagination;

    if (isLoading) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="rounded-2xl border border-slate-200/75 bg-slate-50/55 px-4 py-10 text-center"
            >
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                    Loading bids...
                </p>
            </motion.div>
        );
    }

    if (bids.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/50 px-4 py-10 text-center"
            >
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-white text-[#D97706] shadow-2xs">
                    <Gavel size={16} />
                </div>
                <p className="text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                    No bids have been placed yet.
                </p>
                <p className="mt-1 text-xs text-slate-400">
                    Bid activity will appear here in real time.
                </p>
            </motion.div>
        );
    }

    return (
        <div className="min-w-0 space-y-3.5 sm:space-y-4">
            {/* Header Summary Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="h-3.5 w-1 shrink-0 rounded-full bg-[#D97706]" />
                    <h3 className="truncate text-xs font-bold tracking-wider text-[#0B1E3D] uppercase sm:text-sm">
                        Bid Activity Log
                    </h3>
                </div>

                <motion.span
                    key={`${page}-${bids.length}`}
                    initial={{ scale: 0.92, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                    className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600"
                >
                    {pagination?.totalItems ?? bids.length}{" "}
                    {(pagination?.totalItems ?? bids.length) === 1 ? "Bid" : "Bids"}
                </motion.span>
            </div>

            {/* Bids Container */}
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/75 bg-white shadow-2xs">
                {/* Desktop / Tablet Column Header */}
                <div className="hidden grid-cols-12 items-center gap-3 border-b border-slate-200/70 bg-slate-50/75 px-4 py-2.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:grid">
                    <span className="col-span-5">Bidder</span>
                    <span className="col-span-4 text-center">Bid Amount</span>
                    <span className="col-span-3 text-right">Time</span>
                </div>

                {/* Rows */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`bids-page-${page}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ type: "spring", stiffness: 320, damping: 26 }}
                        className="divide-y divide-slate-100 p-2 sm:p-0 sm:divide-y sm:divide-slate-100"
                    >
                        {bids.map((bid, index) => {
                            const isTopBid = index === 0 && page === 1;
                            const bidderLabel = bid.label || `Bidder #${index + 1}`;
                            const initial =
                                bidderLabel.trim().slice(0, 1).toUpperCase() || "B";

                            return (
                                <motion.div
                                    layout
                                    key={bid._id || index}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 340,
                                        damping: 26,
                                        delay: Math.min(index * 0.03, 0.2),
                                    }}
                                    whileHover={{ x: 2 }}
                                    className={`mb-2 flex min-w-0 flex-col gap-2 rounded-xl border p-3 transition-colors duration-200 last:mb-0 sm:mb-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-3 sm:rounded-none sm:border-0 sm:px-4 sm:py-3 ${isTopBid
                                            ? "border-amber-200/90 bg-amber-50/60 sm:bg-amber-50/55"
                                            : "border-slate-200/60 bg-slate-50/55 hover:bg-slate-50 sm:bg-white sm:hover:bg-slate-50/80"
                                        }`}
                                >
                                    {/* Bidder */}
                                    <div className="col-span-5 flex min-w-0 items-center gap-2.5">
                                        <span
                                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isTopBid
                                                    ? "bg-[#D97706] text-white shadow-2xs"
                                                    : "bg-slate-100 text-[#0B1E3D]"
                                                }`}
                                        >
                                            {initial}
                                        </span>

                                        <div className="flex min-w-0 items-center gap-1.5">
                                            {isTopBid && (
                                                <Crown
                                                    size={14}
                                                    className="shrink-0 text-[#D97706]"
                                                />
                                            )}
                                            <span className="truncate text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                                                {bidderLabel}
                                            </span>
                                            {isTopBid && (
                                                <span className="shrink-0 rounded-full bg-amber-100/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[#B45309] uppercase">
                                                    Leading
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Amount & Mobile Time */}
                                    <div className="col-span-4 flex min-w-0 items-center justify-between gap-2 sm:justify-center">
                                        <span className="text-[11px] font-medium text-slate-400 sm:hidden">
                                            Bid Amount
                                        </span>
                                        <span
                                            className={`truncate rounded-lg px-2 py-0.5 text-xs font-bold sm:px-2.5 sm:py-1 sm:text-sm ${isTopBid
                                                    ? "bg-white text-[#B45309] ring-1 ring-amber-200/80"
                                                    : "text-[#0B1E3D]"
                                                }`}
                                        >
                                            {formatPrice(bid.amount)}
                                        </span>
                                    </div>

                                    {/* Time */}
                                    <div className="col-span-3 flex items-center justify-between gap-2 sm:justify-end">
                                        <span className="text-[11px] font-medium text-slate-400 sm:hidden">
                                            Time
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-400 sm:text-right sm:text-xs">
                                            {formatBidTime(bid.createdAt)}
                                        </span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 25 }}
                    className="flex flex-wrap items-center justify-between gap-2 pt-1"
                >
                    <p className="text-xs font-medium text-slate-500">
                        Page{" "}
                        <span className="font-bold text-[#0B1E3D]">{pagination.page}</span>{" "}
                        of{" "}
                        <span className="font-bold text-[#0B1E3D]">
                            {pagination.totalPages}
                        </span>
                    </p>

                    <div className="flex items-center gap-2">
                        <motion.button
                            type="button"
                            whileHover={page > 1 && !isFetching ? { y: -1 } : {}}
                            whileTap={page > 1 && !isFetching ? { scale: 0.96 } : {}}
                            transition={{ type: "spring", stiffness: 420, damping: 22 }}
                            disabled={page === 1 || isFetching}
                            onClick={() => setPage((prev) => prev - 1)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200/85 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={14} />
                            <span>Previous</span>
                        </motion.button>

                        <motion.button
                            type="button"
                            whileHover={
                                page < pagination.totalPages && !isFetching ? { y: -1 } : {}
                            }
                            whileTap={
                                page < pagination.totalPages && !isFetching
                                    ? { scale: 0.96 }
                                    : {}
                            }
                            transition={{ type: "spring", stiffness: 420, damping: 22 }}
                            disabled={page >= pagination.totalPages || isFetching}
                            onClick={() => setPage((prev) => prev + 1)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200/85 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <span>Next</span>
                            <ChevronRight size={14} />
                        </motion.button>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

export default BiddingHistoryTab;