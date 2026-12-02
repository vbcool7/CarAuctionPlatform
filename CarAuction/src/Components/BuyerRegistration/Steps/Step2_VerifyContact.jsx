
import { useState, useEffect, useRef } from 'react';
import { Mail, ShieldCheck, ArrowLeft, ArrowRight } from 'lucide-react';

import { useSendOtp, useVerifyOtp } from '../../../hook/useOtp';
import useBuyerRegFormStore from '../../../store/useBuyerRegFormStore';

import { toast } from "react-toastify";
import { motion } from 'framer-motion';

function Step2_VerifyContact({ onBack, onNext }) {

  const { formData, setField } = useBuyerRegFormStore();
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(0);
  const inputRefs = useRef([]);

  const isVerified = formData.isEmailVerified;

  const sendOtpMutation = useSendOtp();
  const verifyOtpMutation = useVerifyOtp();

  // run timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => setResendTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  // send otp
  const handleSendOtp = () => {
    console.log('handleSendOtp called', formData.email);
    if (resendTimer > 0) return;
    sendOtpMutation.mutate(
      { email: formData.email, role: 'buyer' },
      {
        onSuccess: () => {
          toast.success('OTP sent to your email');
          setResendTimer(45);
        },
        onError: (err) => {
          toast.error(err.response?.data?.message || 'Failed to send OTP');
        },
      }
    );
  };

  const handleDigitChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // only single digit or empty
    const next = [...otpDigits];
    next[index] = value;
    setOtpDigits(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // verify otp
  const handleVerify = () => {
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      toast.error('Enter the full 6-digit code');
      return;
    }
    verifyOtpMutation.mutate(
      { email: formData.email, otp, role: 'buyer' },
      {
        onSuccess: () => {
          toast.success('Email verified');
          setField('isEmailVerified', true);
        },
        onError: (err) => {
          toast.error(err.response?.data?.message || 'Invalid or expired OTP');
        },
      }
    );
  };

  // call next step form
  const handleContinue = () => {
    if (!isVerified) {
      toast.error('Please verify your email before continuing');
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
        <div className="text-center flex flex-col items-center max-w-md mx-auto">
            {/* Mail Icon Badge */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-50 text-[#D97706] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xs">
                <Mail size={28} strokeWidth={2} />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#0B1E3D] mb-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                <span>Verification</span>
            </span>

            <h3 className="font-extrabold text-[#0B1E3D] text-lg sm:text-xl tracking-tight">
                Verify Email <span className="text-[#D97706]">Address</span>
            </h3>

            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                We&apos;ll send a 6-digit verification code to{" "}
                <span className="font-bold text-[#0B1E3D] break-all">
                    {formData.email}
                </span>
            </p>

            {isVerified ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="w-full flex flex-col items-center"
                >
                    <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 my-6">
                        {otpDigits.map((digit, i) => (
                            <input
                                key={i}
                                type="text"
                                maxLength={1}
                                value={digit}
                                disabled
                                className="w-10 h-12 sm:w-12 sm:h-13 text-center text-base sm:text-lg font-extrabold rounded-xl bg-emerald-50/70 text-[#0B1E3D] shadow-2xs outline-none cursor-default"
                            />
                        ))}
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs sm:text-sm font-bold text-emerald-700">
                        <ShieldCheck size={17} className="text-emerald-600 shrink-0" />
                        <span>Email Verified</span>
                    </div>
                </motion.div>
            ) : resendTimer === 0 && sendOtpMutation.data === undefined ? (
                <motion.button
                    type="button"
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSendOtp}
                    disabled={sendOtpMutation.isPending}
                    className="mt-6 bg-[#0B1E3D] hover:bg-[#D97706] text-white py-3 px-7 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 disabled:opacity-50 cursor-pointer shadow-lg shadow-[#0B1E3D]/15"
                >
                    {sendOtpMutation.isPending ? "Sending..." : "Send Code"}
                </motion.button>
            ) : (
                <div className="w-full flex flex-col items-center">
                    {/* 6-Digit OTP Inputs */}
                    <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 my-6">
                        {otpDigits.map((digit, i) => (
                            <input
                                key={i}
                                ref={(el) => (inputRefs.current[i] = el)}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleDigitChange(i, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(i, e)}
                                className="w-10 h-12 sm:w-12 sm:h-13 text-center text-base sm:text-lg font-extrabold rounded-xl bg-slate-50/90 text-[#0B1E3D] focus:bg-white focus:ring-4 focus:ring-amber-500/20 shadow-2xs outline-none transition-all duration-200"
                            />
                        ))}
                    </div>

                    {/* Resend Timer */}
                    <p className="text-xs text-slate-500 mb-5">
                        Didn&apos;t receive the code?{" "}
                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={resendTimer > 0}
                            className="text-[#D97706] hover:text-[#B45309] font-bold underline underline-offset-2 disabled:text-slate-400 disabled:no-underline transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                            Resend Code{" "}
                            {resendTimer > 0
                                ? `(00:${String(resendTimer).padStart(2, "0")})`
                                : ""}
                        </button>
                    </p>

                    {/* Verify CTA */}
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleVerify}
                        disabled={verifyOtpMutation.isPending}
                        className="bg-[#0B1E3D] hover:bg-[#D97706] text-white py-3 px-7 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 disabled:opacity-50 cursor-pointer shadow-lg shadow-[#0B1E3D]/15"
                    >
                        {verifyOtpMutation.isPending ? "Verifying..." : "Verify Email →"}
                    </motion.button>
                </div>
            )}
        </div>

        {/* Security Note Box */}
        <div className="mt-8 p-4 bg-slate-50/85 rounded-2xl flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0">
                <ShieldCheck size={20} />
            </div>
            <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                    Your security is our priority
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    We use industry-standard encryption to protect your personal information.
                </p>
            </div>
        </div>
    </motion.div>

    {/* Step Navigation Bar */}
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

export default Step2_VerifyContact;