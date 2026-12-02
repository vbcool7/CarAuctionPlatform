
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetUpcomingAuctionDatesUserSide } from '../hook/useAuction';

function UpcomingAuctionCalender() {
    
    const [calMonth, setCalMonth] = useState(new Date());
    const [direction, setDirection] = useState(1);

    const { data, isLoading } = useGetUpcomingAuctionDatesUserSide();

    const upcomingDates = data?.data ?? [];

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        return { firstDay, daysInMonth };
    };

    const { firstDay, daysInMonth } = getDaysInMonth(calMonth);

    const today = new Date().getDate();

    const isCurrentMonth =
        calMonth.getMonth() === new Date().getMonth() &&
        calMonth.getFullYear() === new Date().getFullYear();

    const monthLabel = calMonth.toLocaleString('en-AE', {
        month: 'long',
        year: 'numeric',
    });

    const handlePrevMonth = () => {
        setDirection(-1);
        setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1));
    };

    const handleNextMonth = () => {
        setDirection(1);
        setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1));
    };

    const monthKey = `${calMonth.getFullYear()}-${calMonth.getMonth()}`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 290, damping: 24 }}
            className="w-full min-w-0"
        >
            {/* ── Auction Calendar ── */}
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                    <h4 className="truncate text-sm font-bold tracking-tight text-slate-900">
                        Auction Calendar
                    </h4>

                    {isLoading && (
                        <span className="h-2 w-2 shrink-0 animate-ping rounded-full bg-[#D97706]" />
                    )}
                </div>

                {/* Month Nav */}
                <div className="mb-3 flex items-center justify-between gap-2">
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.1, x: -1 }}
                        whileTap={{ scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        onClick={handlePrevMonth}
                        aria-label="Previous month"
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/80 text-sm font-bold text-slate-500 transition-colors hover:border-amber-200 hover:bg-amber-50 hover:text-[#D97706]"
                    >
                        ‹
                    </motion.button>

                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                            key={monthKey}
                            initial={{ opacity: 0, x: direction * 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: direction * -10 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                            className="truncate text-center text-xs font-semibold text-slate-700 sm:text-sm"
                        >
                            {monthLabel}
                        </motion.span>
                    </AnimatePresence>

                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.1, x: 1 }}
                        whileTap={{ scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        onClick={handleNextMonth}
                        aria-label="Next month"
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/80 text-sm font-bold text-slate-500 transition-colors hover:border-amber-200 hover:bg-amber-50 hover:text-[#D97706]"
                    >
                        ›
                    </motion.button>
                </div>

                {/* Day Headers */}
                <div className="mb-1.5 grid grid-cols-7 gap-1">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                        <div
                            key={d}
                            className="text-center text-[10px] font-bold tracking-wider text-slate-400 uppercase"
                        >
                            {d}
                        </div>
                    ))}
                </div>

                {/* Day Grid */}
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={monthKey}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                        className="grid grid-cols-7 gap-1.5"
                    >
                        {Array.from({ length: firstDay }).map((_, i) => (
                            <div key={`empty-${i}`} className="h-7" />
                        ))}

                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;

                            const isToday = isCurrentMonth && day === today;

                            // API se current calendar date ka auction count
                            const dateString = [
                                calMonth.getFullYear(),
                                String(calMonth.getMonth() + 1).padStart(2, '0'),
                                String(day).padStart(2, '0'),
                            ].join('-');

                            const auctionDate = upcomingDates.find(
                                (item) => item.date === dateString
                            );

                            const hasAuction = !!auctionDate;

                            return (
                                <motion.button
                                    key={day}
                                    type="button"
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 380,
                                        damping: 22,
                                        delay: Math.min(i * 0.01, 0.25),
                                    }}
                                    whileHover={{ scale: 1.12 }}
                                    whileTap={{ scale: 0.92 }}
                                    className={`relative flex h-7 w-full cursor-pointer items-center justify-center rounded-full text-[11px] font-medium transition-colors ${isToday
                                            ? 'bg-[#D97706] font-bold text-white shadow-xs'
                                            : hasAuction
                                                ? 'bg-amber-50 font-bold text-[#D97706] ring-1 ring-[#D97706]/30 hover:bg-amber-100'
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1E3D]'
                                        }`}
                                >
                                    {hasAuction && (
                                        <motion.span
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                                            className="absolute -top-1 -right-1 z-10 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#0B1E3D] px-1 text-[8px] leading-none font-bold text-white shadow-2xs"
                                        >
                                            {auctionDate.count}
                                        </motion.span>
                                    )}

                                    <span>{day}</span>
                                </motion.button>
                            );
                        })}
                    </motion.div>
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

export default UpcomingAuctionCalender;