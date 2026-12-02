
import React from "react";
import { motion } from "framer-motion";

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

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 320,
      damping: 24,
    },
  },
};

function QuickActionsCard({ actions = [] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="w-full min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 md:p-6"
    >
      <h3 className="mb-3 text-[13px] font-bold text-slate-900 sm:text-sm md:mb-4 md:text-base">
        Quick Actions
      </h3>

      <motion.div
        variants={listVariants}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.label || i}
              type="button"
              variants={itemVariants}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              onClick={action.onClick}
              className={`flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors sm:gap-3 sm:px-4 sm:py-3 sm:text-sm ${
                action.variant === "danger"
                  ? "border-red-100 text-red-600 hover:bg-red-50"
                  : "border-slate-100 text-slate-700 hover:border-amber-200/70 hover:bg-amber-50 hover:text-[#D97706]"
              }`}
            >
              {Icon && (
                <Icon className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
              )}
              <span className="truncate">{action.label}</span>
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

export default QuickActionsCard;