
import React from 'react';
import { UserCheck, ShieldCheck, Gavel, Lock, Headset } from 'lucide-react';

import { motion } from 'framer-motion';

function Step3_SidePanel() {

  const infoPoints = [
    { icon: UserCheck, title: "Know Your Customer (KYC)", desc: "Helps us verify your identity and comply with legal requirements.", color: "text-emerald-500", bg: "bg-emerald-50" },
    { icon: ShieldCheck, title: "Secure Marketplace", desc: "Ensures a safe and trusted environment for all buyers and sellers.", color: "text-indigo-500", bg: "bg-indigo-50" },
    { icon: Gavel, title: "Better Bidding Experience", desc: "Enables us to provide relevant auctions and support.", color: "text-orange-500", bg: "bg-orange-50" },
    { icon: Lock, title: "Data Protection", desc: "Your information is encrypted and never shared with third parties.", color: "text-blue-500", bg: "bg-blue-50" },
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
        {/* 1st Card: Why We Need This Information */}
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
            <span>Data Transparency</span>
          </span>

          <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight mb-5">
            Why We Need This <span className="text-[#D97706]">Information?</span>
          </h2>

          <div className="space-y-4 sm:space-y-5">
            {infoPoints.map((item, index) => (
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

        {/* 2nd Card: Need Help */}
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
            Our support team is here to help you with any questions or concerns.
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

export default Step3_SidePanel;