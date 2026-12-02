
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginCarImg from '../assets/Images/LoginCarImg.jpg';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { toast } from "react-toastify";
import { motion } from 'framer-motion';

import { useBuyerLogin } from '../hook/useBuyer';
import useAuthStore from '../store/useAuthStore';
import { useSellerLogin } from '../hook/useSeller';

function LoginForm() {

    const navigate = useNavigate();
    const [role, setRole] = useState('buyer');
    const [formData, setFormData] = useState({ email: '', password: '' });

    const { mutate: loginBuyer, isPending: isBuyerLogging } = useBuyerLogin();
    const { mutate: loginSeller, isPending: isSellerLogging } = useSellerLogin();

    const isLogging = role === "buyer" ? isBuyerLogging : isSellerLogging;

    const login = useAuthStore((state) => state.login);

    // i/p handler
    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    const loginMutation = role === 'buyer' ? loginBuyer : loginSeller;

    // submit
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.email) return toast.error("Email is required");
        if (!formData.password) return toast.error("Password is required");

        console.log("Login attempt:", {
            selectedRole: role,
            email: formData.email
        });

        loginMutation(formData, {
            onSuccess: async (res) => {
                toast.success(res.message || "Login Successful");

                const userData = role === 'buyer' ? res.buyer : res.seller;

                if (userData && res.token) {
                    login(res.token, userData);

                    // redirect
                    const targetPath =
                        userData.role === 'buyer'
                            ? "/buyer-dashboard"
                            : "/seller-dashboard";
                    navigate(targetPath);
                }
            },

            onError: async (err) => {
                toast.error(err.response?.data?.message || "Invalid Credentials")
            }
        })
    };

    return (
        <div className="min-h-screen w-full bg-slate-50/80 flex items-center justify-center px-4 sm:px-5 lg:px-6 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="max-w-5xl w-full bg-white rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_-15px_rgba(11,30,61,0.16)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >

                {/* Left Showcase Column (Desktop) */}
                <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 xl:p-10 overflow-hidden bg-[#0B1E3D]">
                    <motion.img
                        initial={{ scale: 1.06, opacity: 0.85 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.85, ease: "easeOut" }}
                        src={LoginCarImg}
                        alt="Premium Car Auction"
                        className="absolute inset-0 w-full h-full object-cover object-center z-0 transition-transform duration-700 hover:scale-105"
                    />

                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-[#060E1D]/70 via-[#0B1E3D]/60 to-[#0B1E3D]/35 z-10"
                    />

                    <div className="relative z-20 flex flex-col justify-between h-full w-full">

                        {/* Header */}
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-[#D97706] to-[#F59E0B] flex items-center justify-center text-white font-extrabold text-xs shadow-lg shadow-[#D97706]/25">
                                BD
                            </div>
                            <span className="text-white font-bold tracking-wider text-xs uppercase">
                                Bid<span className="text-[#F59E0B]">Drive</span>
                            </span>
                        </div>

                        {/* Content */}
                        <div className="space-y-3 my-auto pt-24">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[10px] font-bold text-[#F59E0B] uppercase tracking-widest">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                                Live Auctions
                            </span>
                            <h1 className="text-2xl xl:text-3xl font-extrabold text-white tracking-tight leading-tight">
                                Your Next Car Is Just{" "}
                                <span className="text-[#F59E0B]">One Bid Away</span>
                            </h1>
                            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                                Join thousands of verified buyers and sellers in the most secure automotive platform.
                            </p>
                        </div>

                        {/* Trust Bar */}
                        <div className="grid grid-cols-2 gap-4 pt-5 rounded-2xl bg-white/6 backdrop-blur-xs p-4">
                            <div>
                                <p className="text-lg font-extrabold text-white tracking-tight">10K+</p>
                                <p className="text-[11px] text-slate-300 font-medium">Happy Buyers</p>
                            </div>
                            <div>
                                <p className="text-lg font-extrabold text-[#F59E0B] tracking-tight">100%</p>
                                <p className="text-[11px] text-slate-300 font-medium">Secure Platform</p>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Right Form Column */}
                <div className="col-span-1 lg:col-span-7 bg-white p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
                        className="w-full max-w-md mx-auto space-y-5 sm:space-y-6"
                    >

                        {/* Header */}
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 px-3 py-1 rounded-full mb-2.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                Account Access
                            </span>
                            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0B1E3D] tracking-tight">
                                Welcome <span className="text-[#D97706]">Back</span>
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-sm mt-1">
                                Login to your account to continue bidding and managing listings.
                            </p>
                        </div>

                        {/* Role Tabs */}
                        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-slate-100/90 rounded-2xl">
                            <button
                                type="button"
                                onClick={() => setRole("buyer")}
                                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${role === "buyer"
                                    ? "bg-[#0B1E3D] text-white shadow-sm"
                                    : "text-slate-600 hover:text-[#0B1E3D]"
                                    }`}
                            >
                                <span>Login as Buyer</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRole("seller")}
                                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${role === "seller"
                                    ? "bg-[#0B1E3D] text-white shadow-sm"
                                    : "text-slate-600 hover:text-[#0B1E3D]"
                                    }`}
                            >
                                <span>Login as Seller</span>
                            </button>
                        </div>

                        {/* Form Layout */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Email Input */}
                            <div>
                                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                                    Email Address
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
                                        onChange={handleInputChange}
                                        placeholder="you@example.com"
                                        className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs transition-all duration-200"
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/forgot-password/?role=${role}`)}
                                        className="text-xs text-[#D97706] font-semibold hover:text-[#B45309] transition-colors cursor-pointer"
                                    >
                                        Forgot?
                                    </button>
                                </div>
                                <div className="relative group">
                                    <Lock
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none"
                                        size={17}
                                    />
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        placeholder="••••••••"
                                        className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs transition-all duration-200"
                                    />
                                </div>
                            </div>

                            {/* Primary Sign In CTA */}
                            <div className="pt-1.5">
                                <motion.button
                                    type="submit"
                                    disabled={isLogging}
                                    whileHover={isLogging ? undefined : { scale: 1.01, y: -1 }}
                                    whileTap={isLogging ? undefined : { scale: 0.98 }}
                                    className={`w-full flex items-center justify-center gap-2 text-white py-3 px-6 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all duration-200 shadow-lg shadow-[#D97706]/20 ${isLogging
                                        ? "bg-[#D97706]/70 cursor-not-allowed"
                                        : "bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] cursor-pointer"
                                        }`}
                                >
                                    {isLogging ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span>Signing In...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Sign In</span>
                                            <ArrowRight size={16} />
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </form>

                        {/* Divider Break */}
                        <div className="relative flex items-center justify-center py-1">
                            <div className="absolute inset-x-0 h-px bg-slate-100" />
                            <span className="relative px-3 bg-white text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                                or
                            </span>
                        </div>

                        {/* Google Social Button */}
                        <div>
                            <motion.button
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full flex items-center justify-center gap-3 bg-slate-50/80 hover:bg-slate-100 text-[#0B1E3D] font-semibold py-3 px-4 rounded-xl transition-all duration-200 text-xs sm:text-sm shadow-2xs cursor-pointer"
                            >
                                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                                    <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.43 15.02 0 12 0 7.35 0 3.37 2.67 1.48 6.56l3.84 2.98C6.24 6.94 8.89 5.04 12 5.04z" />
                                    <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.48-1.12 2.73-2.38 3.58l3.69 2.87c2.16-1.99 3.42-4.92 3.42-8.55z" />
                                    <path fill="#FBBC05" d="M5.32 14.42c-.24-.72-.38-1.49-.38-2.3a7.86 7.86 0 0 1 .38-2.3L1.48 6.56A11.977 11.977 0 0 0 0 12c0 1.95.47 3.79 1.48 5.44l3.84-2.98z" />
                                    <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.69-2.87c-1.02.68-2.33 1.09-3.92 1.09-3.11 0-5.76-1.9-6.71-4.5l-3.84 2.98C3.37 21.33 7.35 24 12 24z" />
                                </svg>
                                <span>Continue with Google</span>
                            </motion.button>
                        </div>

                        {/* Account Footnote Link */}
                        <p className="text-center text-xs sm:text-sm text-slate-500 pt-1">
                            Don&apos;t have an account?{" "}
                            <button
                                type="button"
                                onClick={() => navigate("/signup")}
                                className="text-[#D97706] font-bold hover:text-[#B45309] hover:underline transition-colors cursor-pointer"
                            >
                                Register here
                            </button>
                        </p>

                    </motion.div>
                </div>

            </motion.div>
        </div>
    );
};

export default LoginForm;