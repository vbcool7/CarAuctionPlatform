
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Store, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

function RegisterSelection() {

    const navigate = useNavigate();

    return (
        <div className="min-h-screen w-full bg-slate-50/80 flex items-center justify-center px-4 sm:px-5 lg:px-6 py-10 relative overflow-hidden">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-[#0B1E3D]/10 blur-3xl"
            />

            <div className="relative z-10 max-w-4xl w-full text-center">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="mb-8 sm:mb-10"
                >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 px-3.5 py-1 rounded-full shadow-2xs mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                        Get Started
                    </span>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B1E3D] tracking-tight">
                        Create Your <span className="text-[#D97706]">Account</span>
                    </h1>
                    <p className="text-slate-500 text-xs sm:text-sm mt-2 max-w-md mx-auto leading-relaxed">
                        Choose how you would like to join BidDrive and access verified UAE vehicle auctions.
                    </p>
                </motion.div>

                {/* Selection Cards */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: {
                            opacity: 1,
                            transition: { staggerChildren: 0.1, delayChildren: 0.08 },
                        },
                    }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7"
                >
                    {/* Buyer Option */}
                    <motion.div
                        variants={{
                            hidden: { opacity: 0, y: 18 },
                            visible: {
                                opacity: 1,
                                y: 0,
                                transition: { type: "spring", stiffness: 260, damping: 23 },
                            },
                        }}
                        whileHover={{ y: -5 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => navigate("/buyer-registration")}
                        className="group relative flex flex-col items-center bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-[0_12px_32px_-12px_rgba(11,30,61,0.1)] hover:shadow-[0_22px_48px_-14px_rgba(11,30,61,0.2)] transition-shadow duration-300 cursor-pointer overflow-hidden"
                    >
                        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#0B1E3D]/7 text-[#0B1E3D] rounded-2xl flex items-center justify-center mb-5 group-hover:bg-[#0B1E3D] group-hover:text-white transition-all duration-300 group-hover:scale-105 shadow-2xs">
                            <User size={28} strokeWidth={2} />
                        </div>

                        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] mb-2">
                            Join as a Buyer
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6 max-w-xs">
                            Find your dream car, place live bids, and get the best deals on verified vehicles.
                        </p>

                        <button
                            type="button"
                            className="mt-auto flex items-center justify-center gap-2 w-full py-3 px-5 bg-[#0B1E3D] group-hover:bg-[#132f5e] text-white rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-colors duration-200 shadow-md shadow-[#0B1E3D]/15 cursor-pointer"
                        >
                            <span>Register as Buyer</span>
                            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                    </motion.div>

                    {/* Seller Option */}
                    <motion.div
                        variants={{
                            hidden: { opacity: 0, y: 18 },
                            visible: {
                                opacity: 1,
                                y: 0,
                                transition: { type: "spring", stiffness: 260, damping: 23 },
                            },
                        }}
                        whileHover={{ y: -5 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => navigate("/seller-registration")}
                        className="group relative flex flex-col items-center bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-[0_12px_32px_-12px_rgba(11,30,61,0.1)] hover:shadow-[0_22px_48px_-14px_rgba(217,119,6,0.22)] transition-shadow duration-300 cursor-pointer overflow-hidden"
                    >
                        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-50 text-[#D97706] rounded-2xl flex items-center justify-center mb-5 group-hover:bg-[#D97706] group-hover:text-white transition-all duration-300 group-hover:scale-105 shadow-2xs">
                            <Store size={28} strokeWidth={2} />
                        </div>

                        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] mb-2">
                            Join as a Seller
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6 max-w-xs">
                            Sell your car quickly to thousands of verified buyers with a hassle-free process.
                        </p>

                        <button
                            type="button"
                            className="mt-auto flex items-center justify-center gap-2 w-full py-3 px-5 bg-linear-to-r from-[#D97706] to-[#B45309] group-hover:from-[#c26805] group-hover:to-[#9a4407] text-white rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 shadow-md shadow-[#D97706]/20 cursor-pointer"
                        >
                            <span>Register as Seller</span>
                            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                    </motion.div>
                </motion.div>

                {/* Sign In Footnote */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.25 }}
                    className="mt-8 sm:mt-10 text-slate-500 text-xs sm:text-sm"
                >
                    Already have an account?{" "}
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="text-[#D97706] font-bold hover:text-[#B45309] hover:underline transition-colors cursor-pointer"
                    >
                        Sign In here
                    </button>
                </motion.p>
            </div>
        </div>
    );
}

export default RegisterSelection;