import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function getPaginationRange(currentPage, totalPages, delta = 2) {
    if (totalPages <= 1) return [1];

    const range = [];
    const rangeWithDots = [];

    for (
        let i = Math.max(2, currentPage - delta);
        i <= Math.min(totalPages - 1, currentPage + delta);
        i++
    ) {
        range.push(i);
    }

    if (range[0] > 2) {
        rangeWithDots.push(1, '...');
    } else {
        rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (range[range.length - 1] < totalPages - 1) {
        rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
        rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
}

export default function Pagination({
    page,
    totalPages,
    onPageChange,
    totalItems,
    pageSize,
    className = '',
    delta = 1,
}) {
    if (!totalPages || totalPages <= 1) return null;

    const handleSelectPage = (nextPage) => {
        const clamped = Math.max(1, Math.min(totalPages, nextPage));
        if (clamped !== page) {
            onPageChange(clamped);
        }
    };

    const items = getPaginationRange(page, totalPages, delta);

    const startItem =
        typeof totalItems === 'number' && typeof pageSize === 'number' && totalItems > 0
            ? (page - 1) * pageSize + 1
            : null;

    const endItem =
        typeof totalItems === 'number' && typeof pageSize === 'number' && totalItems > 0
            ? Math.min(page * pageSize, totalItems)
            : null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_10px_28px_-18px_rgba(11,30,61,0.14)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-3.5 ${className}`}
        >
            {/* Top / Left Info */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-xs text-slate-500 sm:justify-start sm:border-none sm:pb-0">
                {startItem !== null && endItem !== null && (
                    <span className="font-medium text-slate-500 tabular-nums">
                        Showing{' '}
                        <strong className="font-bold text-[#0B1E3D]">
                            {startItem}–{endItem}
                        </strong>{' '}
                        of <strong className="font-bold text-[#0B1E3D]">{totalItems}</strong>
                    </span>
                )}

                <span className="ml-auto inline-flex items-center gap-1.5 sm:ml-0">
                    {startItem !== null && endItem !== null && (
                        <span className="mr-1 hidden text-slate-300 md:inline">•</span>
                    )}
                    <span>Page</span>
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-amber-200/80 bg-amber-50/80 px-1.5 font-bold text-[#0B1E3D] tabular-nums sm:h-7 sm:min-w-7 sm:rounded-lg sm:px-2">
                        {page}
                    </span>
                    <span>of</span>
                    <span className="font-bold text-[#0B1E3D] tabular-nums">{totalPages}</span>
                </span>
            </div>

            {/* Bottom / Right Controls */}
            <div className="flex items-center justify-between gap-1.5 sm:justify-end sm:gap-2">
                {/* Previous */}
                <motion.button
                    type="button"
                    onClick={() => handleSelectPage(page - 1)}
                    disabled={page <= 1}
                    whileTap={page > 1 ? { scale: 0.95 } : undefined}
                    aria-label="Previous page"
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0B1E3D] transition-all duration-200 hover:border-[#0B1E3D] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:px-3.5"
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                </motion.button>

                {/* Page Numbers */}
                <div className="no-scrollbar flex max-w-[175px] items-center gap-1 overflow-x-auto px-0.5 sm:max-w-none">
                    {items.map((num, idx) =>
                        num === '...' ? (
                            <span
                                key={`dot-${idx}`}
                                className="flex h-8 w-5 shrink-0 items-center justify-center text-xs font-semibold text-slate-400 sm:h-9 sm:w-7"
                            >
                                ...
                            </span>
                        ) : (
                            <motion.button
                                type="button"
                                key={num}
                                onClick={() => handleSelectPage(num)}
                                whileTap={{ scale: 0.92 }}
                                aria-current={page === num ? 'page' : undefined}
                                className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-all duration-200 sm:h-9 sm:w-9 ${page === num
                                        ? 'border-[#0B1E3D] bg-[#0B1E3D] text-amber-300 shadow-xs'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#D97706] hover:bg-amber-50/40 hover:text-[#0B1E3D]'
                                    }`}
                            >
                                {num}
                            </motion.button>
                        )
                    )}
                </div>

                {/* Next */}
                <motion.button
                    type="button"
                    onClick={() => handleSelectPage(page + 1)}
                    disabled={page >= totalPages}
                    whileTap={page < totalPages ? { scale: 0.95 } : undefined}
                    aria-label="Next page"
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0B1E3D] transition-all duration-200 hover:border-[#0B1E3D] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:px-3.5"
                >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                </motion.button>    
            </div>
        </motion.div>
    );
}