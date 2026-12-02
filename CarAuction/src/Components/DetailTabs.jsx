
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// vehicle info row
export const RowData = ({ label, value }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: "some" }}
    transition={{ type: "spring", stiffness: 320, damping: 26 }}
    className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 last:border-0 min-w-0"
  >
    <span className="text-slate-500 text-sm shrink-0">{label}</span>
    <span className="text-slate-800 text-sm font-medium text-right max-w-[55%] break-words">
      {value || "—"}
    </span>
  </motion.div>
);

// vehicle ratings
export const RatingBar = ({ label, value, max = 10 }) => {
  const progrressRating = Math.min((value / max) * 100, 100);

  const color =
    progrressRating >= 70
      ? "#10B981"
      : progrressRating >= 40
        ? "#D97706"
        : "#EF4444";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ type: "spring", stiffness: 310, damping: 25 }}
      className="flex items-center gap-3 min-w-0"
    >
      <span className="text-slate-500 text-sm w-28 shrink-0 truncate">
        {label}
      </span>
      <div className="flex-1 min-w-0 bg-slate-200 rounded-full h-2 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${progrressRating}%` }}
          viewport={{ once: true, amount: "some" }}
          transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.06 }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
      <span className="text-slate-900 text-sm font-semibold w-10 shrink-0 text-right">
        {value}/{max}
      </span>
    </motion.div>
  );
};

// badge
export const Badge = ({ children, color = "default" }) => {
  const colors = {
    default: "bg-slate-100 text-slate-600",
    success: "bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30",
    warning: "bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30",
    danger: "bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30",
  };
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0
      ${colors[color]}`}
    >
      {children}
    </motion.span>
  );
};

function DetailTabs({ tabs, defaultTab }) {
  const [activeTab, setActiveTab] = useState(
    defaultTab || tabs[0]?.key
  );

  const activeContent = tabs.find(
    (tab) => tab.key === activeTab
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ type: "spring", stiffness: 290, damping: 24 }}
      className="bg-white border border-slate-200 rounded-2xl shadow-sm min-w-0 overflow-hidden"
    >
      {/* Tab Bar */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative shrink-0 px-5 py-3.5 text-sm font-medium transition-colors cursor-pointer ${isActive
                  ? "text-[#D97706]"
                  : "text-slate-500 hover:text-[#D97706]"
                }`}
            >
              <span className="relative z-10">{tab.label}</span>

              {isActive && (
                <motion.span
                  layoutId="detailActiveTabIndicator"
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[#D97706]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-5 min-w-0">
        <AnimatePresence mode="wait">
          {activeContent && (
            <motion.div
              key={activeContent.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="min-w-0"
            >
              {activeContent.content}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default DetailTabs;