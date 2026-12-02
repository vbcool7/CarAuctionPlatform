
import React from 'react';
import { Plus, Download } from 'lucide-react';
import { motion } from 'framer-motion';

function UserManagementHeader({ activeTab, setCurrentPage, onAddNew }) {
    return (
  <>
    {/* Header */}
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="flex w-full min-w-0 flex-col gap-4 pb-5 sm:gap-5 sm:pb-6 md:flex-row md:items-center md:justify-between"
    >
      {/* Left */}
      <div className="min-w-0">
        <h1 className="truncate text-lg font-bold tracking-tight text-[#0B1E3D] sm:text-xl md:text-2xl">
          User Management
        </h1>

        <div className="mt-1.5 flex min-w-0 flex-wrap items-center text-[11px] sm:mt-2 sm:text-xs md:text-[13px]">
          <motion.span
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setCurrentPage("dashboard")}
            className="cursor-pointer truncate text-slate-500 transition-colors hover:text-[#D97706]"
          >
            Dashboard
          </motion.span>
          <span className="mx-1.5 shrink-0 text-slate-300 sm:mx-2">/</span>
          <span className="truncate font-medium text-[#D97706]">
            User Management
          </span>
        </div>
      </div>

      {/* Right */}
      <div className="flex w-full min-w-0 flex-col items-stretch gap-2.5 sm:w-auto sm:shrink-0 sm:flex-row sm:items-center sm:gap-3">
        <motion.button
          type="button"
          onClick={onAddNew}
          whileHover="hover"
          whileTap={{ scale: 0.96 }}
          variants={{
            hover: {
              y: -2,
              scale: 1.02,
              transition: { type: "spring", stiffness: 360, damping: 18 },
            },
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-medium text-white shadow-lg shadow-amber-500/20 transition-shadow duration-300 hover:shadow-xl sm:w-auto sm:px-5 sm:text-sm md:py-2.5"
        >
          <motion.span
            variants={{
              hover: { rotate: 90, scale: 1.1 },
            }}
            transition={{ type: "spring", stiffness: 380, damping: 16 }}
            className="inline-flex shrink-0"
          >
            <Plus size={16} className="sm:h-[18px] sm:w-[18px]" />
          </motion.span>
          <span className="whitespace-nowrap">Add New User</span>
        </motion.button>

                    <motion.button
                        type="button"
                        whileHover="hover"
                        whileTap={{ scale: 0.96 }}
                        variants={{
                            hover: {
                                y: -2,
                                scale: 1.02,
                                transition: { type: "spring", stiffness: 360, damping: 18 },
                            },
                        }}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#0B1E3D] shadow-sm transition-colors duration-300 hover:border-[#D97706] hover:bg-amber-50 sm:w-auto sm:px-5 sm:text-sm md:py-2.5"
                    >
                        <motion.span
                            variants={{
                                hover: { y: 2 },
                            }}
                            transition={{ type: "spring", stiffness: 400, damping: 16 }}
                            className="inline-flex shrink-0"
                        >
                            <Download size={16} className="sm:h-[18px] sm:w-[18px]" />
                        </motion.span>
                        <span className="whitespace-nowrap">Export</span>
                    </motion.button>
      </div>
    </motion.div>

    {/* Tabs */}
    <div className="scrollbar-hide mb-5 flex w-full min-w-0 items-center gap-5 overflow-x-auto border-b border-slate-200 sm:mb-6 sm:gap-7 md:gap-8">
      {["buyers", "sellers", "manager"].map((tab) => {
        const isActive = activeTab === tab;
        return (
          <motion.button
            key={tab}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setCurrentPage(tab)}
            className={`relative shrink-0 cursor-pointer pb-2.5 text-xs font-medium whitespace-nowrap capitalize transition-colors sm:pb-3 sm:text-sm ${
              isActive
                ? "font-semibold text-[#D97706]"
                : "text-slate-500 hover:text-[#0B1E3D]"
            }`}
          >
            {tab}

            {isActive && (
              <motion.span
                layoutId="userManagementActiveTab"
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 28,
                }}
                className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#D97706]"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  </>
);
}

export default UserManagementHeader;