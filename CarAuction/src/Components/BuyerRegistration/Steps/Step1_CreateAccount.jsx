
import React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, CheckCircle2, EyeOff } from 'lucide-react';
import { toast } from "react-toastify";
import { motion } from 'framer-motion';

import useBuyerRegFormStore from '../../../store/useBuyerRegFormStore';

function Step1_CreateAccount({ onNext }) {

    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { formData, setField } = useBuyerRegFormStore();

    // i/p handler
    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'mobile') {
            setField('mobile', value.replace(/\D/g, '').slice(0, 10));
            return;
        }
        if (name === 'email' && formData.isEmailVerified) {
            setField('isEmailVerified', false);
        }
        setField(name, value);
    };

    // submit
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.firstName.trim()) return toast.error("First Name is required");
        if (formData.firstName.trim().length < 2) return toast.error("Name must be at least 2 characters");

        if (!formData.lastName.trim()) return toast.error("Last Name is required");
        if (formData.lastName.trim().length < 2) return toast.error("Last name must be at least 2 characters");

        if (!formData.email.trim()) return toast.error("Email is required");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return toast.error("Enter a valid email");

        if (!formData.mobile.trim()) return toast.error("Contact number is required");
        if (!/^\d{10}$/.test(formData.mobile)) return toast.error("Contact must be exactly 10 digits");

        if (!formData.password) return toast.error("Password is required");
        if (formData.password.length < 8) return toast.error("Password must be at least 8 characters");
        if (!/\d/.test(formData.password)) return toast.error("Password must contain a number");
        if (!/[A-Z]/.test(formData.password)) return toast.error("Password must contain an uppercase letter");
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) return toast.error("Password must contain a special character");

        if (!formData.confirmPassword) return toast.error("Please confirm your password");
        if (formData.password !== formData.confirmPassword) return toast.error("Passwords do not match");

        if (!formData.termsAccepted) return toast.error("You must accept the Terms & Conditions and Privacy Policy");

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
                {/* Header */}
                <div className="mb-7 sm:mb-8">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                        <span>Step 1 · Account Setup</span>
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                        Basic Account <span className="text-[#D97706]">Information</span>
                    </h2>
                    <p className="text-slate-500 text-xs sm:text-sm mt-1 leading-relaxed">
                        Please fill in your basic details to create your BidDrive account.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">

                    {/* First Name */}
                    <div>
                        <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                            First Name <span className="text-[#D97706]">*</span>
                        </label>
                        <div className="relative group">
                            <User
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none"
                                size={17}
                            />
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="Enter first name"
                                className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>
                    </div>

                    {/* Last Name */}
                    <div>
                        <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                            Last Name <span className="text-[#D97706]">*</span>
                        </label>
                        <div className="relative group">
                            <User
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none"
                                size={17}
                            />
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Enter last name"
                                className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                            Email Address <span className="text-[#D97706]">*</span>
                        </label>
                        <div className="relative group">
                            <Mail
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none"
                                size={17}
                            />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>
                    </div>

                    {/* Mobile */}
                    <div>
                        <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                            Mobile Number <span className="text-[#D97706]">*</span>
                        </label>
                        <div className="flex items-center bg-slate-50/90 rounded-xl overflow-hidden shadow-2xs focus-within:bg-white focus-within:ring-4 focus-within:ring-amber-500/15 transition-all duration-200">
                            <div className="flex items-center gap-1.5 px-3.5 py-3 bg-slate-100/80 text-[#0B1E3D] font-bold text-xs sm:text-sm shrink-0">
                                <span>🇦🇪</span>
                                <span>+971</span>
                            </div>
                            <input
                                type="tel"
                                name="mobile"
                                value={formData.mobile}
                                onChange={handleChange}
                                placeholder="50 123 4567"
                                className="w-full px-3.5 py-3 bg-transparent outline-none text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                            Password <span className="text-[#D97706]">*</span>
                        </label>
                        <div className="relative group">
                            <Lock
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none"
                                size={17}
                            />
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a password"
                                className="w-full pl-10 pr-11 py-3 bg-slate-50/90 rounded-xl outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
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
                            Confirm Password <span className="text-[#D97706]">*</span>
                        </label>
                        <div className="relative group">
                            <Lock
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none"
                                size={17}
                            />
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
                                className="w-full pl-10 pr-11 py-3 bg-slate-50/90 rounded-xl outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1E3D] transition-colors cursor-pointer"
                            >
                                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Password Requirements Note */}
                <div className="mt-6 p-4 sm:p-5 bg-slate-50/85 rounded-2xl">
                    <p className="text-xs font-bold text-[#0B1E3D] uppercase tracking-wider mb-3">
                        Password must contain:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 font-medium">
                        {[
                            "At least 8 characters",
                            "One number",
                            "One uppercase letter",
                            "One special character",
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Terms Checkbox */}
                <div className="mt-6">
                    <label className="inline-flex items-start sm:items-center gap-2.5 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={formData.termsAccepted}
                            onChange={(e) => setField("termsAccepted", e.target.checked)}
                            className="accent-[#D97706] w-4 h-4 mt-0.5 sm:mt-0 rounded shrink-0 cursor-pointer"
                        />
                        <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            I agree to the{" "}
                            <span className="text-[#D97706] font-bold hover:text-[#B45309] underline underline-offset-2">
                                Terms &amp; Conditions
                            </span>{" "}
                            and{" "}
                            <span className="text-[#D97706] font-bold hover:text-[#B45309] underline underline-offset-2">
                                Privacy Policy
                            </span>
                        </span>
                    </label>
                </div>

                {/* Continue Button */}
                <motion.button
                    type="button"
                    whileHover={{ scale: 1.01, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className="w-full mt-7 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white py-3.5 px-6 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#D97706]/20 cursor-pointer"
                >
                    <span>Continue</span>
                    <span aria-hidden="true">→</span>
                </motion.button>

                {/* Footer Link */}
                <p className="text-center text-xs sm:text-sm text-slate-500 mt-5">
                    Already have an account?{" "}
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="text-[#D97706] font-bold hover:text-[#B45309] hover:underline transition-colors cursor-pointer"
                    >
                        Login
                    </button>
                </p>
            </motion.div>
        </section>
    )
}

export default Step1_CreateAccount;