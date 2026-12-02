
import React, { useState } from 'react';
import { CreditCard, Landmark, Palette, MoreHorizontal, ShieldCheck, RefreshCcw, ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { toast } from "react-toastify";
import { motion } from 'framer-motion';

import useBuyerRegFormStore from '../../../store/useBuyerRegFormStore';

const DEPOSIT_AMOUNT = 5000;
const PLATFORM_FEE = 250;
const TOTAL_PAYABLE = DEPOSIT_AMOUNT + PLATFORM_FEE;

function Step5_PaymentDeposit({ onBack, onNext }) {

  const { formData, setField } = useBuyerRegFormStore();

  const methods = [
    { id: 'card', title: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, AMEX' },
    { id: 'bank', title: 'Bank Transfer', icon: Landmark, desc: 'Transfer directly from your bank account' },
    { id: 'paypal', title: 'PayPal', icon: Palette, desc: 'Pay securely with your PayPal account' },
    { id: 'other', title: 'Other Methods', icon: MoreHorizontal, desc: 'View more payment options' },
  ];

  const handleContinue = () => {
    if (!formData.paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }
    onNext();
  };

  return (
    <section className="w-full py-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="bg-white p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)]"
      >
        {/* 1. Payment Methods */}
        <div className="mb-8 sm:mb-10">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-7 h-7 rounded-xl bg-[#0B1E3D] text-[#F59E0B] text-xs font-extrabold flex items-center justify-center shrink-0 shadow-2xs">
              1
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
              Select Payment <span className="text-[#D97706]">Method</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {methods.map((method) => {
              const isSelected = formData.paymentMethod === method.id;
              return (
                <motion.div
                  key={method.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setField("paymentMethod", method.id)}
                  className={`p-4 sm:p-5 rounded-2xl cursor-pointer transition-all duration-200 ${isSelected
                      ? "bg-amber-50/85 ring-2 ring-[#D97706] shadow-md shadow-[#D97706]/10"
                      : "bg-slate-50/85 hover:bg-slate-50 shadow-2xs"
                    }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isSelected
                          ? "bg-[#D97706] text-white shadow-2xs"
                          : "bg-white text-slate-400 shadow-2xs"
                        }`}
                    >
                      <method.icon size={20} strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                        {method.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {method.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 2. Deposit Information */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <span className="w-7 h-7 rounded-xl bg-[#0B1E3D] text-[#F59E0B] text-xs font-extrabold flex items-center justify-center shrink-0 shadow-2xs">
              2
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
              Deposit <span className="text-[#D97706]">Information</span>
            </h2>
          </div>

          <div className="bg-slate-50/90 p-5 sm:p-6 rounded-2xl shadow-2xs">
            {/* Required Bid Deposit */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <span className="text-xs sm:text-sm text-slate-600 font-medium">
                Required Bid Deposit
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-[#0B1E3D]">
                  AED {DEPOSIT_AMOUNT.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  <ShieldCheck size={12} /> REFUNDABLE
                </span>
              </div>
            </div>

            {/* Platform Fee */}
            <div className="flex flex-wrap items-center justify-between gap-2 py-4 bg-white/75 -mx-2 px-2 rounded-xl">
              <span className="text-xs sm:text-sm text-slate-600 font-medium">
                Platform Fee (VAT 5%)
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-[#0B1E3D]">
                  AED {PLATFORM_FEE.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  NON-REFUNDABLE
                </span>
              </div>
            </div>

            {/* Total Payable */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-1">
              <span className="text-xs sm:text-sm font-extrabold text-[#0B1E3D] uppercase tracking-wider">
                Total Payable
              </span>
              <span className="text-lg sm:text-2xl font-extrabold text-[#D97706] tracking-tight">
                AED {TOTAL_PAYABLE.toLocaleString()}
              </span>
            </div>

            {/* Policy Notes */}
            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
                <div className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0 mt-0.5">
                  <ShieldCheck size={15} />
                </div>
                <span>This deposit is mandatory to place bids on vehicles.</span>
              </div>

              <div className="flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
                <div className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0 mt-0.5">
                  <Lock size={15} />
                </div>
                <span>The bid deposit is refundable; the platform fee is not.</span>
              </div>

              <div className="flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
                <div className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0 mt-0.5">
                  <RefreshCcw size={15} />
                </div>
                <span>Deposit refund will be initiated within 3-5 business days if no purchase is made.</span>
              </div>
            </div>

            {/* Genuine Buyer Note */}
            <div className="mt-6 flex items-center gap-3 p-3.5 bg-white rounded-xl shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-[#0B1E3D] text-[#F59E0B] flex items-center justify-center shrink-0">
                <ShieldCheck size={16} />
              </div>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                The deposit helps us ensure serious and genuine buyers on our platform.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Buttons */}
      <div className="mt-6 sm:mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0B1E3D] shadow-2xs active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleContinue}
          className="flex items-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold py-2.5 px-6 sm:px-7 rounded-xl text-xs sm:text-sm tracking-wide shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight size={16} />
        </motion.button>
      </div>
    </section>
  );
}

export default Step5_PaymentDeposit;