
import React from 'react';
import DCCImg from '../../../assets/Images/DCCImg.png';
import SSLImg from '../../../assets/Images/SSLImg.png';
import VISAImg from '../../../assets/Images/VISAImg.png';
import MaterCardImg from '../../../assets/Images/MaterCardImg.png';
import { ShieldCheck, Lock, Headset } from 'lucide-react';

import { motion } from 'framer-motion';

function Step5_SidePanel() {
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
        {/* 1. Deposit Summary */}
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
            <span>Payment Breakdown</span>
          </span>

          <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight mb-5">
            Deposit <span className="text-[#D97706]">Summary</span>
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="text-slate-500 font-medium">Required Bid Deposit</span>
              <span className="font-bold text-[#0B1E3D]">AED 5,000</span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="text-slate-500 font-medium">Platform Fee (VAT 5%)</span>
              <span className="font-bold text-[#0B1E3D]">AED 250</span>
            </div>

            <div className="mt-3 pt-3.5 bg-slate-50/90 -mx-2 px-3 py-3 rounded-2xl flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-extrabold text-[#0B1E3D]">
                Total Payable
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-[#D97706] tracking-tight">
                AED 5,250
              </span>
            </div>
          </div>

          <div className="mt-5 p-4 bg-emerald-50/80 rounded-2xl flex items-start gap-3 shadow-2xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck size={17} strokeWidth={2.2} />
            </div>
            <div className="text-xs min-w-0">
              <p className="font-bold text-emerald-900">Your deposit is safe with us.</p>
              <p className="text-emerald-700/90 mt-0.5 leading-relaxed">
                It will be used only for bidding purposes and refunded if you don&apos;t win any vehicle.
              </p>
            </div>
          </div>
        </motion.div>

        {/* 2. Secure Payment Badges */}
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
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Lock size={16} strokeWidth={2.2} />
            </span>
            <h4 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D] tracking-tight">
              Secure Payment
            </h4>
          </div>

          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Your payment is protected with 256-bit SSL encryption.
          </p>

          <div className="flex items-center gap-3 flex-wrap pt-1">
            {[
              { src: DCCImg, alt: "PCI DSS" },
              { src: SSLImg, alt: "256-bit SSL" },
              { src: VISAImg, alt: "Verified by Visa" },
              { src: MaterCardImg, alt: "Mastercard SecureCode" },
            ].map((badge, i) => (
              <div
                key={i}
                className="h-9 px-2.5 rounded-xl bg-slate-50/90 flex items-center justify-center shadow-2xs"
              >
                <img
                  src={badge.src}
                  alt={badge.alt}
                  className="h-5 w-auto object-contain"
                />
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
            Our support team is here to help you with any payment related queries.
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

export default Step5_SidePanel;