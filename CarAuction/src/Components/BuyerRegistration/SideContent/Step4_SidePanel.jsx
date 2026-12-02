
import React from 'react';
import { Lightbulb, CheckCircle2, Headset } from 'lucide-react';
import { FileText, FileCheck, ScanFace } from 'lucide-react';

import { motion } from 'framer-motion';

const tips = [
  "Ensure all document details are clearly visible",
  "Upload color images, not black & white",
  "File size must be less than 5MB",
  "Accepted formats: JPG, PNG, PDF",
  "Selfie should be clear and without filters"
];

const statusItems = [
  {
    title: "Identity Uploaded",
    status: "Not completed",
    color: "text-indigo-500",
    bg: "bg-indigo-100",
    icon: FileText
  },
  {
    title: "Address Uploaded",
    status: "Not completed",
    color: "text-emerald-500",
    bg: "bg-emerald-100",
    icon: FileCheck
  },
  {
    title: "Face Verification",
    status: "Not completed",
    color: "text-orange-500",
    bg: "bg-orange-100",
    icon: ScanFace
  },
];

function Step4_SidePanel() {

  return (
    <section className="w-full py-6 sm:py-10">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.05 },
          },
        }}
        className="w-full space-y-4 sm:space-y-5"
      >
        {/* 1st Card: Verification Tips */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="bg-white p-5 sm:p-7 rounded-2xl sm:rounded-3xl shadow-[0_14px_36px_-12px_rgba(11,30,61,0.11)]"
        >
          <div className="flex items-center gap-3 mb-5">
            <span className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0 shadow-2xs">
              <Lightbulb size={20} strokeWidth={2} />
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
              Verification <span className="text-[#D97706]">Tips</span>
            </h2>
          </div>

          <ul className="space-y-3.5">
            {tips.map((tip, index) => (
              <motion.li
                key={index}
                whileHover={{ x: 2 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed"
              >
                <CheckCircle2
                  size={16}
                  className="text-[#D97706] shrink-0 mt-0.5"
                  strokeWidth={2.2}
                />
                <span>{tip}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* 2nd Card: Verification Status */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="bg-white p-5 sm:p-7 rounded-2xl sm:rounded-3xl shadow-[0_14px_36px_-12px_rgba(11,30,61,0.11)]"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#0B1E3D] mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            <span>Checklist</span>
          </span>

          <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight mb-5">
            Verification <span className="text-[#D97706]">Status</span>
          </h2>

          <div className="space-y-4">
            {statusItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/80 shadow-2xs"
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-white ${item.color} flex items-center justify-center shrink-0 shadow-2xs`}
                >
                  <item.icon size={19} strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-[#0B1E3D] text-xs sm:text-sm truncate">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    {item.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 3rd Card: Need Help */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="p-5 sm:p-6 rounded-2xl bg-[#0B1E3D] text-white shadow-[0_12px_28px_-10px_rgba(11,30,61,0.28)]"
        >
          <h4 className="text-xs sm:text-sm font-extrabold text-white tracking-tight mb-1.5">
            Need Help?
          </h4>
          <p className="text-xs text-slate-300 mb-4 leading-relaxed">
            Our support team is here to help you with any issues during verification.
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all duration-200 cursor-pointer shadow-md shadow-[#D97706]/20"
          >
            <Headset size={16} />
            <span>Contact Support</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default Step4_SidePanel;