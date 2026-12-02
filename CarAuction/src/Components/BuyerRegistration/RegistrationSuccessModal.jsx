
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Search, Bookmark, Bell, CreditCard, ArrowRight, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

function RegistrationSuccessModal({ onClose, isOpen }) {

    useEffect(() => {
        const end = Date.now() + 1500;

        const frame = () => {
            confetti({
                particleCount: 3,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.5 },
                colors: ['#D97706', '#0B1E3D', '#10b981', '#f59e0b', '#6366f1'],
            });

            confetti({
                particleCount: 3,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.5 },
                colors: ['#D97706', '#0B1E3D', '#10b981', '#f59e0b', '#6366f1'],
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };

        frame();
    }, []);

    const navigate = useNavigate();

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="registration-success-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="fixed inset-0 z-50 bg-[#0B1E3D]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-hidden"
                >
                    <motion.div
                        key="registration-success-modal"
                        initial={{ opacity: 0, scale: 0.95, y: 18 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                        transition={{ type: "spring", stiffness: 270, damping: 24 }}
                        className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full shadow-[0_24px_60px_-15px_rgba(11,30,61,0.32)] overflow-hidden"
                    >
                        {/* Inner Scrollable Wrapper */}
                        <div className="max-h-[90vh] overflow-y-auto overscroll-contain">
                            <div className="grid grid-cols-1 lg:grid-cols-12">

                                {/* ── Left Column: Confirmation, Status & Primary Actions ── */}
                                <div className="col-span-1 lg:col-span-7 p-5 sm:p-7 lg:p-8 text-center flex flex-col justify-between bg-white">
                                    <div>
                                        {/* Success Badge */}
                                        <motion.div
                                            initial={{ scale: 0.7, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.08 }}
                                            className="relative flex justify-center mb-4"
                                        >
                                            <span className="inline-flex w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500 items-center justify-center shadow-lg shadow-emerald-500/25">
                                                <CheckCircle2 size={36} className="text-white" strokeWidth={2.5} />
                                            </span>
                                        </motion.div>

                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                            <span>Buyer Account Active</span>
                                        </span>

                                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight mb-1.5">
                                            Registration <span className="text-[#D97706]">Successful!</span>
                                        </h2>
                                        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
                                            Welcome to AutoBid. Your buyer account has been created successfully.
                                        </p>

                                        {/* You're All Set Banner */}
                                        <div className="flex items-start gap-3 bg-emerald-50/85 rounded-2xl p-4 text-left mb-5 shadow-2xs">
                                            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                                                <ShieldCheck size={18} strokeWidth={2.2} />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs sm:text-sm font-extrabold text-emerald-900">
                                                    You&apos;re All Set!
                                                </p>
                                                <p className="text-xs text-emerald-700/90 mt-0.5 leading-relaxed">
                                                    Your account has been verified and you can now start exploring and bidding on vehicles.
                                                </p>
                                            </div>
                                        </div>

                                        {/* 3 Status Cards */}
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                                            {[
                                                { label: "Account Created", sub: "Your account is ready to use." },
                                                { label: "Identity Verified", sub: "KYC verification completed." },
                                                { label: "Ready to Bid", sub: "You can now bid on your favorite vehicles." },
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="bg-slate-50/90 rounded-2xl p-3.5 sm:p-4 text-center shadow-2xs flex flex-col items-center justify-between"
                                                >
                                                    <div>
                                                        <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mb-1">
                                                            {item.label}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500 mb-2.5 leading-snug">
                                                            {item.sub}
                                                        </p>
                                                    </div>
                                                    <span className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                                        <CheckCircle2 size={16} strokeWidth={2.4} />
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Primary & Secondary Action Buttons */}
                                    <div className="space-y-2.5 pt-1">
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.01, y: -1 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => navigate("/vehicle-list")}
                                            className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold text-xs sm:text-sm py-3 px-5 rounded-xl shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer"
                                        >
                                            <span>Browse Auctions</span>
                                            <ArrowRight size={17} />
                                        </motion.button>

                                        <button
                                            type="button"
                                            onClick={() => navigate("/buyer-dashboard")}
                                            className="w-full flex items-center justify-center gap-2 bg-slate-100/90 hover:bg-slate-200/70 text-[#0B1E3D] font-bold text-xs sm:text-sm py-3 px-5 rounded-xl transition-colors duration-200 cursor-pointer"
                                        >
                                            <span>Go to Dashboard</span>
                                        </button>
                                    </div>
                                </div>

                                {/* ── Right Column: What's Next & Deposit Summary ── */}
                                <div className="col-span-1 lg:col-span-5 p-5 sm:p-7 lg:p-8 bg-slate-50/75 flex flex-col justify-between gap-6">
                                    <div>
                                        <h3 className="text-sm sm:text-base font-extrabold text-[#0B1E3D] tracking-tight mb-4">
                                            What&apos;s <span className="text-[#D97706]">Next?</span>
                                        </h3>

                                        <div className="space-y-3">
                                            {[
                                                {
                                                    icon: Search,
                                                    label: "Explore Auctions",
                                                    sub: "Browse live, upcoming and featured auctions from around the world.",
                                                },
                                                {
                                                    icon: Bookmark,
                                                    label: "Save Your Favorites",
                                                    sub: "Add vehicles to your watchlist and never miss a great deal.",
                                                },
                                                {
                                                    icon: Bell,
                                                    label: "Get Notified",
                                                    sub: "Enable notifications to receive updates on auctions and outbid alerts.",
                                                },
                                                {
                                                    icon: CreditCard,
                                                    label: "Manage Payments",
                                                    sub: "View your deposit details, invoices and transaction history.",
                                                },
                                            ].map(({ icon: Icon, label, sub }) => (
                                                <motion.div
                                                    key={label}
                                                    whileHover={{ x: 3 }}
                                                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                                                    className="flex items-start gap-3 p-2.5 rounded-2xl bg-white/80 hover:bg-white shadow-2xs transition-all duration-200 cursor-pointer group"
                                                >
                                                    <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center shrink-0 group-hover:bg-[#0B1E3D] transition-colors duration-200">
                                                        <Icon
                                                            size={17}
                                                            className="text-[#D97706] group-hover:text-amber-400 transition-colors duration-200"
                                                        />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                                                            {label}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                                            {sub}
                                                        </p>
                                                    </div>
                                                    <ArrowRight
                                                        size={15}
                                                        className="text-slate-300 group-hover:text-[#D97706] shrink-0 mt-1 transition-colors"
                                                    />
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Deposit Summary Card */}
                                    <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_12px_28px_-12px_rgba(11,30,61,0.12)]">
                                        <div className="flex justify-between items-center gap-2 mb-3.5">
                                            <h4 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D]">
                                                Your Deposit Summary
                                            </h4>
                                            <button
                                                type="button"
                                                className="text-xs font-bold text-[#D97706] hover:text-[#B45309] hover:underline cursor-pointer"
                                            >
                                                View Details
                                            </button>
                                        </div>

                                        <div className="space-y-2.5">
                                            <div className="flex justify-between items-center text-xs sm:text-sm">
                                                <span className="text-slate-500 font-medium">Total Deposit Paid</span>
                                                <span className="font-extrabold text-emerald-600">AED 5,250</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs sm:text-sm">
                                                <span className="text-slate-500 font-medium">Deposit Status</span>
                                                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                                                    Active
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs sm:text-sm">
                                                <span className="text-slate-500 font-medium">Refundable Amount</span>
                                                <span className="font-extrabold text-[#0B1E3D]">AED 5,000</span>
                                            </div>
                                        </div>

                                        <div className="mt-3.5 flex items-start gap-2.5 bg-slate-50/90 rounded-xl p-3">
                                            <ShieldCheck size={15} className="text-[#D97706] shrink-0 mt-0.5" />
                                            <p className="text-[11px] text-slate-600 leading-relaxed">
                                                Your deposit is secure and refundable if no vehicle is purchased.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default RegistrationSuccessModal;