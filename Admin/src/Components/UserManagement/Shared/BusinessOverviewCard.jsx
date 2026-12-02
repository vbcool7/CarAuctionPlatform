
import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const overviewListVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.04,
            staggerChildren: 0.045,
        },
    },
};

const overviewRowVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 320,
            damping: 24,
        },
    },
};

function BusinessOverviewCard({ fields = [] }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="w-full min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 md:p-6"
        >
            <h3 className="mb-3.5 text-sm font-bold text-slate-900 sm:mb-4 md:text-base">
                Business Overview
            </h3>

            <motion.div
                variants={overviewListVariants}
                initial="hidden"
                animate="visible"
                className="divide-y divide-slate-100/80"
            >
                {fields.map((item, i) => (
                    <motion.div
                        key={item.label || i}
                        variants={overviewRowVariants}
                        whileHover={{ x: 2 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        className="flex min-w-0 items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 sm:py-3"
                    >
                        <span className="min-w-0 wrap-break-word text-xs text-slate-500 sm:text-sm">
                            {item.label}
                        </span>

                        {item.isRating ? (
                            <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-900 sm:text-sm">
                                <Star
                                    className="h-3.5 w-3.5 shrink-0 text-yellow-400"
                                    fill="#FACC15"
                                />
                                <span>
                                    {item.value} ({item.count})
                                </span>
                            </span>
                        ) : (
                            <span className="max-w-[55%] truncate text-right text-xs font-semibold text-slate-900 sm:text-sm">
                                {item.value || '--'}
                            </span>
                        )}
                    </motion.div>
                ))}
            </motion.div>
        </motion.div>
    );
}

export default BusinessOverviewCard;