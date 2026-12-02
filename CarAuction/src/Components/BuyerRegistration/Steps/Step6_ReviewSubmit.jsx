
import React from 'react';
import { User, FileText, CreditCard, Edit2, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

import useBuyerRegFormStore from '../../../store/useBuyerRegFormStore';

function Step6_ReviewSubmit({ onBack, onSubmit, isPending }) {

  const { formData } = useBuyerRegFormStore();
  const goToStep = useBuyerRegFormStore((state) => state.goToStep);

  const paymentMethodLabels = {
    card: 'Credit / Debit Card',
    bank_transfer: 'Bank Transfer',
    paypal: 'PayPal',
    other: 'Other',
  };

  const DEPOSIT_AMOUNT = 5000;
  const PLATFORM_FEE = 250;

  const sections = [
    {
      title: 'Account Information',
      icon: User,
      step: 1,
      data: {
        Name: `${formData.firstName} ${formData.lastName}`,
        Email: formData.email,
        Phone: formData.mobile,
      },
    },
    {
      title: 'Identity Verification',
      icon: FileText,
      step: 4,
      data: {
        'Document Type': formData.identityDocType,
        'Status': 'Pending Review', // NOT "Verified" — see note below
      },
    },
    {
      title: 'Payment Method',
      icon: CreditCard,
      step: 5,
      data: {
        Method: paymentMethodLabels[formData.paymentMethod] || 'Not selected',
        'Deposit Amount': `AED ${DEPOSIT_AMOUNT.toLocaleString()}`,
        'Platform Fee': `AED ${PLATFORM_FEE.toLocaleString()}`,
        'Total Payable': `AED ${(DEPOSIT_AMOUNT + PLATFORM_FEE).toLocaleString()}`,
      },
    },
  ];

  return (
    <section className="w-full py-6 sm:py-10">
    <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="bg-white p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)]"
    >
        {/* Header */}
        <div className="mb-6 sm:mb-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                <span>Final Check</span>
            </span>

            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight">
                Review Your <span className="text-[#D97706]">Information</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Please confirm that all details are correct.
            </p>
        </div>

        {/* Review Sections */}
        <div className="space-y-4 sm:space-y-5">
            {sections.map((section, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06, duration: 0.25 }}
                    whileHover={{ y: -2 }}
                    className="bg-slate-50/85 hover:bg-slate-50 rounded-2xl p-4 sm:p-6 shadow-2xs hover:shadow-[0_12px_28px_-12px_rgba(11,30,61,0.12)] transition-all duration-200"
                >
                    <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0 shadow-2xs">
                                <section.icon size={18} strokeWidth={2} />
                            </div>
                            <h3 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D] truncate">
                                {section.title}
                            </h3>
                        </div>

                        <button
                            type="button"
                            onClick={() => goToStep(section.step)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-amber-50 px-3 py-1.5 text-xs font-bold text-[#D97706] hover:text-[#B45309] shadow-2xs transition-colors cursor-pointer shrink-0"
                        >
                            <Edit2 size={13} />
                            <span>Edit</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 bg-white/80 p-3.5 sm:p-4 rounded-xl">
                        {Object.entries(section.data).map(([key, val]) => (
                            <div key={key} className="min-w-0">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    {key}
                                </p>
                                <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mt-0.5 break-words">
                                    {val || "—"}
                                </p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            ))}
        </div>

        {/* Terms & Confirmation Notice */}
        <div className="mt-6 sm:mt-8 p-4 sm:p-5 bg-amber-50/85 rounded-2xl flex items-start gap-3.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-amber-100/90 flex items-center justify-center text-[#D97706] shrink-0 mt-0.5">
                <ShieldCheck size={19} strokeWidth={2.3} />
            </div>
            <div className="text-xs sm:text-sm text-[#0B1E3D] min-w-0">
                <span className="font-extrabold">Almost There!</span>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    By submitting, you agree to our{" "}
                    <a
                        href="#"
                        className="text-[#D97706] hover:text-[#B45309] font-bold underline underline-offset-2"
                    >
                        Terms &amp; Conditions
                    </a>{" "}
                    and{" "}
                    <a
                        href="#"
                        className="text-[#D97706] hover:text-[#B45309] font-bold underline underline-offset-2"
                    >
                        Privacy Policy
                    </a>
                    .
                </p>
            </div>
        </div>
    </motion.div>

    {/* Navigation & Submit Actions */}
    <div className="mt-6 sm:mt-8 flex items-center justify-between gap-4">
        <button
            type="button"
            onClick={onBack}
            disabled={isPending}
            className="flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0B1E3D] shadow-2xs active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <ArrowLeft size={16} />
            <span>Back</span>
        </button>

        <motion.button
            type="button"
            whileHover={{ scale: isPending ? 1 : 1.02, y: isPending ? 0 : -1 }}
            whileTap={{ scale: isPending ? 1 : 0.98 }}
            onClick={onSubmit}
            disabled={isPending}
            className="flex items-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold py-2.5 px-6 sm:px-7 rounded-xl text-xs sm:text-sm tracking-wide shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <span>{isPending ? "Submitting..." : "Save Registration"}</span>
            <CheckCircle2 size={16} />
        </motion.button>
    </div>
</section>
  );
}

export default Step6_ReviewSubmit;