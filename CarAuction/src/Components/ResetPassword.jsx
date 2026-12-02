
import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, Key } from 'lucide-react';
import { HiOutlineCheckCircle } from "react-icons/hi2";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from 'framer-motion';

import { useResetpassword } from '../hook/useBuyer';

function ResetPassword() {

    const navigate = useNavigate();
    const { id, token } = useParams();
    const [searchParams] = useSearchParams();

    const role = searchParams.get('role') || 'buyer';

    const [showPassword, setShowPassword] = useState(false);

    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: ""
    });

    const { mutate: resetpass, isPending: isResetting } = useResetpassword();

    // input handler
    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    // submit
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.password || !formData.confirmPassword) {
            return toast.error("Please fill all fields");
        }

        // if (formData.password.length < 8) {
        //     return toast.error("Password must be at least 8 characters");
        // }

        // if (!/\d/.test(formData.password)) {
        //     return toast.error("Password must contain at least one number");
        // }

        // if (!/[A-Z]/.test(formData.password)) {
        //     return toast.error("Password must contain at least one uppercase letter");
        // }

        // if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
        //     return toast.error("Password must contain at least one special character");
        // }

        if (formData.password !== formData.confirmPassword) {
            return toast.error("Passwords do not match");
        }

        resetpass({ ...formData, id, token, role }, {
            onSuccess: (res) => {
                setIsSuccess(true);
            },

            onError: (err) => {
                toast.error(err.response?.data?.message || "Link expired or invalid")
            }
        });
    };

    return (
        <div className="min-h-screen w-full bg-slate-50/80 flex items-center justify-center p-4 sm:p-6 lg:p-8 selection:bg-amber-500/20 relative overflow-hidden">
    {/* Subtle Ambient Glows */}
    <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl"
    />
    <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-slate-200/60 blur-3xl"
    />

    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="relative z-10 max-w-md w-full bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-[0_18px_46px_-14px_rgba(11,30,61,0.14)]"
    >
        {/* Top Icon Badge */}
        <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-[#D97706] mb-5 shadow-2xs">
            <Lock className="stroke-2" size={20} />
        </div>

        {/* Header */}
        <div className="space-y-1.5 mb-7">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 px-3 py-1 rounded-full mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                Security Update
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                Set New <span className="text-[#D97706]">Password</span>
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Please secure your account credentials. Your updated password must be at least 8 characters long.
            </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

            {/* New Password */}
            <div>
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    New Password
                </label>
                <div className="relative group">
                    <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-11 py-3 bg-slate-50/90 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                    />
                    <Lock
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#D97706] pointer-events-none"
                        size={17}
                    />

                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1E3D] transition-colors cursor-pointer"
                    >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                </div>
            </div>

            {/* Confirm Password */}
            <div>
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Confirm Password
                </label>
                <div className="relative group">
                    <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                    />
                    <Key
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#D97706] pointer-events-none"
                        size={17}
                    />
                </div>
            </div>

            {/* Submit Button */}
            <div className="pt-1.5">
                <motion.button
                    type="submit"
                    disabled={isResetting}
                    whileHover={isResetting ? undefined : { scale: 1.01, y: -1 }}
                    whileTap={isResetting ? undefined : { scale: 0.98 }}
                    className={`w-full flex items-center justify-center gap-2 text-white py-3 px-6 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all duration-200 shadow-lg shadow-[#0B1E3D]/15 ${
                        isResetting
                            ? "bg-[#0B1E3D]/70 cursor-not-allowed opacity-80"
                            : "bg-[#0B1E3D] hover:bg-[#D97706] cursor-pointer"
                    }`}
                >
                    {isResetting ? "Updating..." : "Reset Password"}
                </motion.button>
            </div>
        </form>
    </motion.div>

    {/* Success Pop-up Modal */}
    <AnimatePresence>
        {isSuccess && (
            <motion.div
                key="reset-success-modal"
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
                    {/* Verification Checkmark Icon */}
                    <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-2xs">
                        <HiOutlineCheckCircle />
                    </div>

                    {/* Confirmation Message */}
                    <div className="space-y-1.5 mb-7">
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight">
                            All Set!
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                            Your account password has been successfully reset. You can now use your updated credentials to sign in.
                        </p>
                    </div>

                    {/* Proceed to Login CTA */}
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => navigate("/login")}
                        className="w-full text-xs sm:text-sm bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 cursor-pointer shadow-lg shadow-[#D97706]/20"
                    >
                        Proceed to Login
                    </motion.button>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
</div>
    );
}

export default ResetPassword;