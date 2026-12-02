
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatLabel } from "../utils/formatter";

function FilterDropdown({ label, options, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = options.find((o) => o.value === value)?.label || label;

  return (
    <div className="relative min-w-0" ref={dropdownRef}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full min-w-37 cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-sm text-slate-500 transition-colors hover:bg-slate-50 ${isOpen
            ? "border-[#D97706] ring-2 ring-amber-500/15"
            : "border-slate-300"
          }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="truncate">{formatLabel(selectedLabel)}</span>
        </div>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 22 }}
          className="shrink-0 text-slate-500"
        >
          <ChevronDown size={14} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            style={{ originY: 0 }}
            className="absolute top-full left-0 z-50 mt-1 max-h-60 w-full overflow-x-hidden overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
          >
            {options.map((opt) => (
              <motion.div
                key={opt.value}
                whileHover={{ x: 2 }}
                transition={{ type: "spring", stiffness: 450, damping: 28 }}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`cursor-pointer truncate px-4 py-2 text-sm transition-colors hover:bg-amber-50 hover:text-amber-700 ${value === opt.value
                    ? "bg-amber-50 font-medium text-amber-700"
                    : "text-slate-600"
                  }`}
              >
                {formatLabel(opt.label)}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FilterDropdown;