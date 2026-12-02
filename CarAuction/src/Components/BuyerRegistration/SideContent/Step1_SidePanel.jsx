
import React from 'react';
import { ShieldCheck, Gavel, Award, Headset, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

function Step1_SidePanel() {

  const benefits = [
    { icon: ShieldCheck, title: "Secure Bidding", desc: "Your account is protected with industry-standard security." },
    { icon: Gavel, title: "Easy Bidding", desc: "Bid on thousands of vehicles with just a few clicks." },
    { icon: Award, title: "Verified Platform", desc: "We verify all users to ensure a safe and trusted marketplace." },
    { icon: Headset, title: "24/7 Support", desc: "Our support team is available around the clock to help you." },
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
        {/* 1st Card: Why Create an Account */}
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
            <span>Member Perks</span>
          </span>

          <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight mb-5">
            Why Create an <span className="text-[#D97706]">Account?</span>
          </h2>

          <div className="space-y-4 sm:space-y-5">
            {benefits.map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ x: 3 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="flex items-start gap-3.5"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-50/90 flex items-center justify-center shrink-0 text-[#D97706] shadow-2xs">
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

        {/* 2nd Card: Trusted by Thousands */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="bg-white p-5 sm:p-6 rounded-2xl shadow-[0_12px_30px_-12px_rgba(11,30,61,0.1)]"
        >
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D] tracking-tight">
              Trusted by Thousands
            </h4>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              Verified UAE
            </span>
          </div>

          <div className="flex items-center -space-x-2.5 mb-3.5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="w-9 h-9 rounded-full bg-slate-100 ring-2 ring-white overflow-hidden shadow-2xs"
              >
                <img
                  src={`https://i.pravatar.cc/100?u=${i}`}
                  alt="Verified BidDrive user"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
            <div className="w-9 h-9 rounded-full bg-linear-to-tr from-[#D97706] to-[#F59E0B] ring-2 ring-white flex items-center justify-center text-[10px] font-extrabold text-white shadow-2xs">
              20K+
            </div>
          </div>

          <p className="text-xs text-slate-500 font-medium">
            Join over <strong className="font-bold text-[#0B1E3D]">20,000+</strong> verified buyers on BidDrive
          </p>
        </motion.div>

        {/* 3rd Card: SSL Security Badge */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 260, damping: 24 },
            },
          }}
          className="flex items-center gap-3.5 p-4 sm:p-4.5 bg-[#0B1E3D] rounded-2xl shadow-[0_12px_28px_-10px_rgba(11,30,61,0.28)] text-white"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
            <Lock size={18} strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">
              256-bit SSL Encryption
            </p>
            <p className="text-[11px] text-slate-300 mt-0.5">
              We protect your data with bank-level security.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default Step1_SidePanel;