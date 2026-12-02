
import React from 'react';
import { UserCheck, FileCheck, ShieldCheck, CheckCircle2, Headset, Clock3, Mail, Gavel } from 'lucide-react';
import { motion } from 'framer-motion';

function Step6_SidePanel() {

  const summaryItems = [
    { title: "Account Verification", icon: UserCheck, color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Identity Verification", icon: FileCheck, color: "text-indigo-500", bg: "bg-indigo-50" },
    { title: "Payment Verification", icon: ShieldCheck, color: "text-orange-500", bg: "bg-orange-50" },
  ];

  const nextSteps = [
    { text: "We will review your information", sub: "Usually completed within a few minutes", icon: Clock3 },
    { text: "Your account will be activated", sub: "You will receive a confirmation email", icon: Mail },
    { text: "Start bidding on your favorite vehicles", sub: "Explore auctions and place your bids", icon: Gavel },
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
        {/* 1. Verification Summary */}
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
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700 shadow-2xs mb-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>Ready to Submit</span>
            </span>

            <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight mb-5">
                Your Verification <span className="text-[#D97706]">Summary</span>
            </h2>

            <div className="space-y-3">
                {summaryItems.map((item, index) => (
                    <motion.div
                        key={index}
                        whileHover={{ x: 2 }}
                        transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        className="flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-50/85 shadow-2xs"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${item.bg} ${item.color}`}
                            >
                                <item.icon size={18} strokeWidth={2} />
                            </div>
                            <span className="text-xs sm:text-sm font-bold text-[#0B1E3D] truncate">
                                {item.title}
                            </span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                            Completed
                        </span>
                    </motion.div>
                ))}
            </div>
        </motion.div>

        {/* 2. What Happens Next */}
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
                <span>Timeline</span>
            </span>

            <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight mb-5">
                What Happens <span className="text-[#D97706]">Next?</span>
            </h2>

            <div className="relative space-y-6 pl-1">
                {/* Connector Line */}
                <div className="absolute left-3.75 top-2.5 bottom-6 w-0.5 bg-amber-100" />

                {nextSteps.map((step, index) => (
                    <div key={index} className="relative flex items-start gap-3.5">
                        <div className="shrink-0 w-6 h-6 rounded-full bg-linear-to-tr from-[#D97706] to-[#F59E0B] flex items-center justify-center text-white z-10 shadow-sm shadow-[#D97706]/25 mt-0.5">
                            <CheckCircle2 size={14} strokeWidth={2.5} />
                        </div>
                        <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                                {step.text}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                {step.sub}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </motion.div>

        {/* 3. Need Help Section */}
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

export default Step6_SidePanel;