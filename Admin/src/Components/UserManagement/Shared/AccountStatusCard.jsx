
import { motion } from 'framer-motion';
import { getStatusColor } from './statusColors';

const statusListVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.045,
    },
  },
};

const statusRowVariants = {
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

function AccountStatusCard({ fields = [] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="w-full min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 md:p-6"
    >
      <h3 className="mb-3.5 text-sm font-bold text-slate-900 sm:mb-4 md:text-base">
        Account Status
      </h3>

      <motion.div
        variants={statusListVariants}
        initial="hidden"
        animate="visible"
        className="space-y-2.5 sm:space-y-3"
      >
        {fields.map((f, i) => (
          <motion.div
            key={f.label || i}
            variants={statusRowVariants}
            whileHover={{ x: 2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="flex min-w-0 items-center justify-between gap-3"
          >
            <span className="min-w-0 break-words text-xs text-slate-500 sm:text-sm">
              {f.label}
            </span>

            {f.type === 'badge' && (
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-xs font-semibold capitalize ${getStatusColor(
                  f.value
                )}`}
              >
                {f.value || '--'}
              </span>
            )}

            {f.type === 'boolean' && (
              <span
                className={`inline-flex shrink-0 items-center gap-1 text-xs font-medium sm:text-sm ${f.value ? 'text-green-600' : 'text-slate-400'
                  }`}
              >
                {f.value ? '✓ Yes' : 'No'}
              </span>
            )}

            {f.type === 'text' && (
              <span className="max-w-[55%] truncate text-right text-xs font-semibold text-slate-900 sm:text-sm">
                {f.value || '--'}
              </span>
            )}
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default AccountStatusCard;