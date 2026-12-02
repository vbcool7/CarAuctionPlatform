
import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Gavel, Award, Target } from 'lucide-react';

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.05,
    },
  },
};

const rowVariants = {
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

function ListingPerformanceSummary({ stats }) {
  const rows = [
    {
      label: 'Total Views',
      value: Number(stats?.totalViews || 0).toLocaleString(),
      icon: <Eye size={18} className="shrink-0" />,
    },
    {
      label: 'Total Bids',
      value: Number(stats?.totalBids || 0).toLocaleString(),
      icon: <Gavel size={18} className="shrink-0" />,
    },
    {
      label: 'Vehicles Sold',
      value: Number(stats?.sold || 0).toLocaleString(),
      icon: <Award size={18} className="shrink-0" />,
    },
    {
      label: 'Sell-through Rate',
      value: stats?.sellThrough != null ? `${stats.sellThrough}%` : '--',
      icon: <Target size={18} className="shrink-0" />,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 md:p-6"
    >
      <h3 className="mb-4 text-sm font-bold text-slate-900 sm:mb-6 sm:text-base">
        Performance Summary
      </h3>

      <motion.div
        variants={listVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4 sm:space-y-5 md:space-y-6"
      >
        {rows.map((r) => (
          <motion.div
            key={r.label}
            variants={rowVariants}
            whileHover={{ x: 2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="flex min-w-0 items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2.5 text-slate-600 sm:gap-3">
              {r.icon}
              <span className="truncate text-xs font-medium sm:text-sm">
                {r.label}
              </span>
            </div>
            <span className="shrink-0 text-xs font-bold text-slate-900 sm:text-sm">
              {r.value}
            </span>
          </motion.div>
        ))}
      </motion.div>

      <p className="mt-4 wrap-break-word text-[11px] leading-relaxed text-slate-400">
        Sell-through = sold / (sold + unsold + reserve not met).
      </p>
    </motion.div>
  );
}

export default ListingPerformanceSummary;