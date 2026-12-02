
import React from 'react';
import { ShieldCheck, Gavel, Bell, MessageSquareText, Headset, Bookmark } from 'lucide-react';

import { motion } from 'framer-motion';

function Step2_SidePanel() {

  const benefits = [
    { icon: ShieldCheck, title: "Secure Account", desc: "Verification helps us keep your account safe and secure.", color: "text-emerald-500", bg: "bg-emerald-50" },
    { icon: Gavel, title: "Fair Bidding", desc: "Only verified users can place bids on our platform.", color: "text-indigo-500", bg: "bg-indigo-50" },
    { icon: Bell, title: "Important Updates", desc: "Receive auction updates, notifications and account alerts.", color: "text-blue-500", bg: "bg-blue-50" },
    { icon: MessageSquareText, title: "24/7 Support", desc: "Verified contact helps our support team assist you faster.", color: "text-[#D97706]", bg: "bg-orange-50" },
  ];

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
        {/* 1st Card: Why Verify */}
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            <span>Trust &amp; Access</span>
          </span>

          <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight mb-5">
            Why <span className="text-[#D97706]">Verify?</span>
          </h2>

          <div className="space-y-4 sm:space-y-5">
            {benefits.map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ x: 3 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="flex items-start gap-3.5"
              >
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center shrink-0 shadow-2xs`}
                >
                  <item.icon size={19} strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 2nd Card: Having Trouble */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="p-5 sm:p-6 rounded-2xl bg-white shadow-[0_12px_30px_-12px_rgba(11,30,61,0.1)]"
        >
          <h4 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D] tracking-tight mb-1.5">
            Having trouble?
          </h4>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Contact our support team and we&apos;ll help you verify your account.
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center justify-center gap-2 bg-amber-50 hover:bg-[#D97706] text-[#B45309] hover:text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all duration-200 cursor-pointer shadow-2xs"
          >
            <Headset size={16} />
            <span>Contact Support</span>
          </motion.button>
        </motion.div>

        {/* 3rd Card: Save & Continue Later */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="flex flex-col items-start gap-3.5 text-xs p-5 sm:p-6 rounded-2xl bg-[#0B1E3D] text-white shadow-[0_12px_28px_-10px_rgba(11,30,61,0.28)]"
        >
          <p className="text-xs text-slate-300 leading-relaxed">
            You can close this page and come back later.
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all duration-200 cursor-pointer shadow-md shadow-[#D97706]/20"
          >
            <span>Save &amp; Continue Later</span>
            <Bookmark size={14} />
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default Step2_SidePanel;