
import React from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HiOutlineCheckCircle } from "react-icons/hi2";
import { Lock } from 'lucide-react';
import { toast } from "react-toastify";
import { motion, AnimatePresence } from 'framer-motion';

import { useForgotPassword } from '../hook/useBuyer';

function ForgotPassword() {

    const navigate = useNavigate();

    const [searchParams] = useSearchParams();
    const paramRole = searchParams.get('role');

    const role = ['buyer', 'seller'].includes(paramRole)
        ? paramRole
        : 'buyer';

    const [email, setEmail] = useState('');

    const [isSubmitted, setIsSubmitted] = useState(false);
    const [timer, setTimer] = useState(0);

    const { mutate: forgotPass, isPending: isForgettingPass } = useForgotPassword();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!email) return toast.error("Email is required");

        forgotPass({ email, role }, {
            onSuccess: (res) => {
                setIsSubmitted(true);
                setTimer(60);
            },
            onError: (err) => {
                toast.error(err.response?.data?.message || "Something went wrong")
            }
        });
    };

    // timer for resend btn
    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() =>
                setTimer((prev) => prev - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    // resend btn
    const handleResend = () => {

        if (isForgettingPass) return;

        setTimer(60);

        forgotPass({ email, role }, {
            onSuccess: (res) => {

                toast.success("New reset link sent successfully!");
            },
            onError: (err) => {
                toast.error(err.response?.data?.message || "Failed to resend link");
            }
        });
    };

    return (
        <div className="min-h-screen w-full bg-slate-50/80 flex items-center justify-center p-4 sm:p-6 lg:p-8 selection:bg-amber-500/20 relative overflow-hidden">
            {/* Subtle Ambient Glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-slate-200/60 blur-3xl"
            />

            {/* Main Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="relative z-10 max-w-md w-full bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-[0_18px_46px_-14px_rgba(11,30,61,0.14)]"
            >
                {/* Back Link */}
                <div className="mb-6">
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1E3D] transition-colors cursor-pointer group"
                    >
                        <span className="transform group-hover:-translate-x-0.5 transition-transform">
                            ←
                        </span>
                        <span>Back to Login</span>
                    </button>
                </div>

                {/* Icon Badge */}
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-[#D97706] mb-5 shadow-2xs">
                    <Lock size={20} className="stroke-2" />
                </div>

                {/* Header */}
                <div className="space-y-1.5 mb-7">
                    <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 px-3 py-1 rounded-full mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                        Account Recovery
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                        Reset Your <span className="text-[#D97706]">Password</span>
                    </h2>
                    <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                        No worries! Enter your registered account email address below and we&apos;ll send a recovery link straight over.
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5"
                        >
                            Email Address
                        </label>
                        <div className="relative group">
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-4 py-3 bg-slate-50/90 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-1">
                        <motion.button
                            type="submit"
                            whileHover={{ scale: 1.01, y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full flex items-center justify-center gap-2 bg-[#0B1E3D] hover:bg-[#D97706] text-white py-3 px-6 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all duration-200 cursor-pointer shadow-lg shadow-[#0B1E3D]/15"
                        >
                            <span>Send Instructions</span>
                            <ArrowRight size={16} />
                        </motion.button>
                    </div>
                </form>
            </motion.div>

            {/* Link Dispatch Modal */}
            <AnimatePresence>
                {isSubmitted && (
                    <motion.div
                        key="forgot-password-modal"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="fixed inset-0 z-50 flex items-center justify-center px-4"
                    >
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-[#0B1E3D]/45 backdrop-blur-xs"
                        />

                        <motion.div
                            initial={{ opacity: 0, y: 18, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.96 }}
                            transition={{ type: "spring", stiffness: 280, damping: 24 }}
                            className="relative z-10 max-w-sm w-full bg-white shadow-[0_24px_56px_-14px_rgba(11,30,61,0.28)] rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center"
                        >
                            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-2xs">
                                <HiOutlineCheckCircle />
                            </div>

                            <div className="space-y-2 mb-6">
                                <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight">
                                    Link Dispatch Success
                                </h2>
                                <div className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                                    Check your inbox! A security verification path has been generated for:{" "}
                                    <span className="font-semibold text-white block mt-2 break-all bg-[#0B1E3D] py-2 px-3 rounded-xl font-mono text-xs shadow-2xs">
                                        {email}
                                    </span>
                                </div>
                            </div>

                            {/* Resend */}
                            <div className="rounded-2xl bg-slate-50/80 p-3.5 space-y-1.5 mb-6">
                                <p className="text-xs text-slate-500">
                                    Can&apos;t find the email? Check spam or resend.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={timer > 0 || isForgettingPass}
                                    className={`text-xs font-bold transition-all tracking-wider uppercase inline-block ${timer > 0 || isForgettingPass
                                            ? "text-slate-400 cursor-not-allowed"
                                            : "text-[#D97706] hover:text-[#B45309] active:scale-95 cursor-pointer"
                                        }`}
                                >
                                    {isForgettingPass
                                        ? "Sending Link..."
                                        : timer > 0
                                            ? `Resend available in ${timer}s`
                                            : "Resend Link"}
                                </button>
                            </div>

                            {/* Return Button */}
                            <div>
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02, y: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => navigate("/login")}
                                    className="w-full text-xs sm:text-sm bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 cursor-pointer shadow-lg shadow-[#D97706]/20"
                                >
                                    Return to Login Screen
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default ForgotPassword;