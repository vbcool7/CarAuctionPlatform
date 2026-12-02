
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.045,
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

function CheckListCard({ title, items = [], iconColor = 'green' }) {
  const Icon = iconColor === 'green' ? CheckCircle2 : XCircle;
  const colorClass = iconColor === 'green' ? 'text-green-600' : 'text-red-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 md:p-6"
    >
      <h3 className="mb-3.5 text-base font-bold text-slate-900 sm:mb-4 sm:text-lg">
        {title}
      </h3>

      <motion.div
        variants={listVariants}
        initial="hidden"
        animate="visible"
        className="space-y-2.5 sm:space-y-3"
      >
        {items.map((item, index) => (
          <motion.div
            key={item.label || index}
            variants={rowVariants}
            whileHover={{ x: 2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="flex min-w-0 items-start justify-between gap-3"
          >
            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
              <Icon
                size={16}
                className={`${colorClass} mt-0.5 shrink-0 sm:h-4.5 sm:w-4.5`}
              />
              <p className="min-w-0 wrap-break-word text-xs leading-relaxed text-slate-700 sm:text-sm">
                {item.label}
              </p>
            </div>

            {item.value !== undefined && (
              <span className="max-w-[45%] shrink-0 truncate text-right text-xs font-semibold text-slate-900 sm:text-sm">
                {item.value}
              </span>
            )}
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default CheckListCard;