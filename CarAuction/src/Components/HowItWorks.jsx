
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WorkMainImg2 from '../assets/Images/WorkMainImg2.png';
import WorkImg1 from '../assets/Images/WorkImg1.jpg'
import WorkImg2 from '../assets/Images/WorkImg2.png'
import WorkImg3 from '../assets/Images/WorkImg3.png'
import { IoIosArrowRoundForward } from "react-icons/io";
import { Search, Gavel, ClipboardCheck, FileText, Truck, CheckCircle } from 'lucide-react';
import { Lock, Car, Tag, Headset, Trophy, ArrowRight } from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/useAuthStore';

const steps = [
    { id: 1, icon: Search, title: "Browse & Find", desc: "Explore thousands of vehicles and find the perfect one.", bg: "bg-blue-50", color: "text-blue-600" },
    { id: 2, icon: Gavel, title: "Bid & Win", desc: "Place your bids and win the auction at the best price.", bg: "bg-green-50", color: "text-green-600" },
    { id: 3, icon: ClipboardCheck, title: "Complete Payment", desc: "Securely complete your payment through our trusted systems.", bg: "bg-purple-50", color: "text-purple-600" },
    { id: 4, icon: FileText, title: "Vehicle Processing", desc: "We verify your payment and prepare your vehicle for delivery.", bg: "bg-orange-50", color: "text-orange-600" },
    { id: 5, icon: Truck, title: "Delivery or Pickup", desc: "Choose home delivery or pick up your vehicle from our location.", bg: "bg-sky-50", color: "text-sky-600" },
    { id: 6, icon: CheckCircle, title: "Enjoy Your Car", desc: "Take ownership and enjoy your new vehicle with confidence.", bg: "bg-emerald-50", color: "text-emerald-600" },
];

const stepsData = [
    {
        step: "Step 01",
        title: "Browse & Find",
        desc: "Search from a wide range of vehicles using filters like make, model, price, year and more. View detailed information, photos, and condition reports to make an informed decision.",
        image: WorkImg1
    },
    {
        step: "Step 02",
        title: "Bid & Win",
        desc: "Join live auctions or place pre-bids. Compete with other buyers and win the vehicle at the best possible price. You'll be notified instantly when you win.",
        image: WorkImg2
    },
    {
        step: "Step 03",
        title: "Complete Payment",
        desc: "Make a secure payment using our trusted payment methods. Your payment information is encrypted and protected with 256-bit SSL security.",
        image: WorkImg3
    },
    {
        step: "Step 04",
        title: "Vehicle Processing",
        desc: "Search from a wide range of vehicles using filters like make, model, price, year and more. View detailed information, photos, and condition reports to make an informed decision.",
        image: WorkImg1
    },
    {
        step: "Step 05",
        title: "Delivery or Pickup",
        desc: "Join live auctions or place pre-bids. Compete with other buyers and win the vehicle at the best possible price. You'll be notified instantly when you win.",
        image: WorkImg2
    },
    {
        step: "Step 06",
        title: "Enjoy Your Car",
        desc: "Make a secure payment using our trusted payment methods. Your payment information is encrypted and protected with 256-bit SSL security.",
        image: WorkImg3
    }
];

const features = [
    { icon: Gavel, title: "Trusted Platform", desc: "Transparent auctions and verified vehicles." },
    { icon: Lock, title: "Secure Payments", desc: "100% safe and secure payment processing." },
    { icon: Car, title: "Wide Selection", desc: "Thousands of vehicles across all categories." },
    { icon: Tag, title: "Best Deals", desc: "Competitive prices and great savings." },
    { icon: Headset, title: "Customer Support", desc: "24/7 support to assist you at every step." },
];

function HowItWorks() {

    const navigate = useNavigate();
    const { user, token } = useAuthStore();

    const [activeStepIndex, setActiveStepIndex] = useState(0);
    const activeDetail = stepsData[activeStepIndex] || stepsData[0];

    return (
        <section>

            {/* top section */}
            <div className="relative w-full min-w-0 overflow-hidden border-b border-slate-200/75 bg-linear-to-br from-slate-50 via-white to-amber-50/50 md:border-b-0 md:bg-none md:bg-transparent">
                <div className="hidden h-100 w-full min-w-0 md:block">
                    <motion.img
                        src={WorkMainImg2}
                        alt="How it works"
                        initial={{ scale: 1.04, opacity: 0.92 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 220, damping: 28 }}
                        className="h-full w-full object-cover object-[72%_center] lg:object-center"
                    />
                </div>

                <div className="relative z-10 flex items-center py-10 sm:py-12 md:absolute md:inset-0 md:py-0">
                    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 sm:px-5 lg:px-6">
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 26 }}
                            className="max-w-xl min-w-0 md:max-w-90 lg:max-w-lg xl:max-w-xl"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 320, damping: 25 }}
                                className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-amber-200/90 bg-amber-50/90 px-3 py-1 shadow-2xs backdrop-blur-xs"
                            >
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                <span className="truncate text-[11px] font-bold tracking-wider text-[#B45309] uppercase sm:text-xs">
                                    Simple & Transparent Process
                                </span>
                            </motion.div>

                            {/* Two-Tone Heading */}
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.05 }}
                                className="mb-3 text-3xl font-black tracking-tight text-[#0B1E3D] sm:text-4xl md:text-[42px] lg:text-5xl"
                            >
                                How{" "}
                                <span className="bg-linear-to-r from-[#D97706] to-[#B45309] bg-clip-text text-transparent">
                                    It Works
                                </span>
                            </motion.h1>

                            {/* Accent Rule + Subtitle */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.1 }}
                                className="mb-5 flex min-w-0 items-start gap-3 sm:mb-6"
                            >
                                <span className="mt-1.5 hidden h-9 w-1 shrink-0 rounded-full bg-[#D97706] sm:block" />
                                <p className="min-w-0 text-sm leading-relaxed font-medium text-slate-600 lg:text-base">
                                    Buying or selling a car on{" "}
                                    <span className="font-bold text-[#0B1E3D]">BidDrive</span> is simple, transparent, and secure.{" "}
                                    <br className="hidden lg:inline" />
                                    Follow these steps to get started.
                                </p>
                            </motion.div>

                            {/* Buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.15 }}
                                className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3 lg:gap-4"
                            >
                                <motion.button
                                    type="button"
                                    whileHover={{ y: -2, scale: 1.02 }}
                                    whileTap={{ scale: 0.97 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 20 }}
                                    onClick={() => navigate('/vehicle-list')}
                                    className="group relative flex w-full min-w-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-[#D97706] via-[#E0820D] to-[#B45309] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-amber-500/25 transition-shadow duration-200 hover:shadow-lg hover:shadow-amber-500/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]/50 sm:w-auto lg:px-6 lg:py-3.5 lg:text-base"
                                >
                                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
                                    <span className="truncate tracking-tight">Browse Auctions</span>
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform duration-200 group-hover:translate-x-0.5">
                                        <IoIosArrowRoundForward size={20} />
                                    </span>
                                </motion.button>

                                {(!token || user?.role === 'seller') && (
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.03, y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => {
                                            if (!token) {
                                                navigate('/seller-registration');
                                                return;
                                            }
                                            navigate('/seller-dashboard');
                                        }}
                                        className="group w-full sm:w-auto justify-center bg-[#0B1E3D] hover:bg-[#132c56] text-white border border-[#0B1E3D] text-xs sm:text-sm px-6 py-3.5 rounded-xl font-semibold inline-flex items-center gap-2.5 transition-all duration-200 shadow-lg shadow-[#0B1E3D]/20 cursor-pointer">
                                        <span>Sell Your Car</span>
                                        <span className="w-5 h-5 rounded-full bg-[#D97706]/20 text-[#F59E0B] group-hover:bg-[#D97706] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                                            <IoIosArrowRoundForward size={18} />
                                        </span>
                                    </motion.button>
                                )}
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* process */}
            <div className="w-full min-w-0 bg-white">
                <div className="mx-auto max-w-6xl min-w-0 px-4 sm:px-5 lg:px-6">

                    {/* ======== 6-Step Process ======== */}
                    <div className="py-12 sm:py-16">
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: "some" }}
                            transition={{ type: "spring", stiffness: 280, damping: 26 }}
                            className="mb-8 flex flex-col items-start justify-between gap-2 sm:mb-10 sm:flex-row sm:items-end"
                        >
                            <div className="min-w-0">
                                <span className="text-[11px] font-bold tracking-widest text-[#D97706] uppercase">
                                    Interactive Flow
                                </span>
                                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1E3D] sm:text-3xl">
                                    The Simple <span className="text-[#D97706]">6-Step</span> Process
                                </h2>
                            </div>
                            <p className="text-xs text-slate-500 sm:text-sm">
                                Click any step to preview its walkthrough
                            </p>
                        </motion.div>

                        {/* Steps Grid with Gliding Active Indicator */}
                        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
                            {steps.map((step, index) => {
                                const StepIcon = step.icon;
                                const isSelected = activeStepIndex === index;

                                return (
                                    <motion.button
                                        key={step.id}
                                        type="button"
                                        onClick={() => setActiveStepIndex(index)}
                                        initial={{ opacity: 0, y: 14 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: "some" }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 320,
                                            damping: 26,
                                            delay: Math.min(index * 0.04, 0.2),
                                        }}
                                        whileHover={{ y: -3 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`relative flex min-w-0 cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-colors duration-200 ${isSelected
                                            ? "border-[#D97706]/50 bg-slate-50/80"
                                            : "border-slate-200/75 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                                            }`}
                                    >
                                        {/* Gliding Top Amber Bar via layoutId */}
                                        {isSelected && (
                                            <motion.span
                                                layoutId="activeStepGlideBar"
                                                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                                className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#D97706]"
                                            />
                                        )}

                                        <div className="mb-3 flex w-full items-center justify-between gap-2">
                                            <span
                                                className={`text-xs font-bold tracking-wider transition-colors ${isSelected ? "text-[#D97706]" : "text-slate-400"
                                                    }`}
                                            >
                                                0{step.id}
                                            </span>

                                            <motion.div
                                                animate={
                                                    isSelected
                                                        ? { scale: 1.08, rotate: 4 }
                                                        : { scale: 1, rotate: 0 }
                                                }
                                                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${step.bg}`}
                                            >
                                                <StepIcon size={18} className={step.color} />
                                            </motion.div>
                                        </div>

                                        <h3 className="w-full truncate text-sm font-bold text-[#0B1E3D]">
                                            {step.title}
                                        </h3>
                                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                            {step.desc}
                                        </p>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ======== Detailed Process ======== */}
                    <div className="border-t border-slate-200/75 py-12 sm:py-16">

                        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 md:flex-row md:items-center">
                            <div className="min-w-0">
                                <span className="text-[11px] font-bold tracking-widest text-[#D97706] uppercase">
                                    Step Spotlight
                                </span>
                                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1E3D] sm:text-3xl">
                                    Detailed Process
                                </h2>
                            </div>

                            {/* tabs */}
                            <div className="flex w-full min-w-0 items-center gap-1 overflow-x-auto rounded-full border border-slate-200/80 bg-slate-50/70 p-1 md:w-auto">
                                {stepsData.map((item, idx) => {
                                    const active = activeStepIndex === idx;
                                    return (
                                        <button
                                            key={item.step}
                                            type="button"
                                            onClick={() => setActiveStepIndex(idx)}
                                            className={`relative shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${active ? "text-white" : "text-slate-600 hover:text-[#0B1E3D]"
                                                }`}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="detailedStepPill"
                                                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                                    className="absolute inset-0 rounded-full bg-[#0B1E3D]"
                                                />
                                            )}
                                            <span className="relative z-10">0{idx + 1}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Animated Stage */}
                        <div className="relative min-w-0 overflow-hidden rounded-3xl border border-slate-200/75 bg-slate-50/60 p-4 sm:p-6">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeDetail.step}
                                    initial={{ opacity: 0, x: 18, y: 8 }}
                                    animate={{ opacity: 1, x: 0, y: 0 }}
                                    exit={{ opacity: 0, x: -18, y: -8 }}
                                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                                    className="grid min-w-0 grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8"
                                >
                                    {/* Image Frame with Floating Step Tag */}
                                    <motion.div
                                        whileHover={{ y: -2 }}
                                        transition={{ type: "spring", stiffness: 380, damping: 24 }}
                                        className="group relative h-52 w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs sm:h-64 md:col-span-6 md:h-72"
                                    >
                                        <motion.img
                                            src={activeDetail.image}
                                            alt={activeDetail.title}
                                            initial={{ scale: 1.08 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: "spring", stiffness: 230, damping: 26 }}
                                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                        />
                                    </motion.div>

                                    {/* Editorial Copy + Next Step Action */}
                                    <div className="flex min-w-0 flex-col justify-center md:col-span-6">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50/95 px-3 py-1 text-xs font-bold text-[#B45309]">
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                                {activeDetail.step}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-400">
                                                BidDrive Walkthrough
                                            </span>
                                        </div>

                                        <h3 className="mt-3 truncate text-xl font-extrabold tracking-tight text-[#0B1E3D] sm:text-2xl md:text-3xl">
                                            {activeDetail.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
                                            {activeDetail.desc}
                                        </p>

                                        <div className="mt-6 flex flex-wrap items-center gap-3">
                                            <motion.button
                                                type="button"
                                                whileHover={{ x: 2 }}
                                                whileTap={{ scale: 0.96 }}
                                                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                                                onClick={() =>
                                                    setActiveStepIndex((prev) =>
                                                        prev + 1 < stepsData.length ? prev + 1 : 0
                                                    )
                                                }
                                                className="group/btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-linear-to-r from-[#0B1E3D] to-[#163466] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition-all hover:from-[#D97706] hover:to-[#B45309] sm:text-sm"
                                            >
                                                <span>Next Step</span>
                                                <IoIosArrowRoundForward
                                                    size={20}
                                                    className="transition-transform duration-200 group-hover/btn:translate-x-0.5"
                                                />
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* ======== Why Choose BidDrive? ======== */}
                    <div className="border-t border-slate-200/75 py-12 sm:py-16">
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: "some" }}
                            transition={{ type: "spring", stiffness: 280, damping: 26 }}
                            className="mb-8 flex flex-col items-start justify-between gap-2 sm:mb-10 lg:flex-row lg:items-end"
                        >
                            <div className="min-w-0">
                                <span className="text-[11px] font-bold tracking-widest text-[#D97706] uppercase">
                                    Platform Advantages
                                </span>
                                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1E3D] sm:text-3xl">
                                    Why Choose <span className="text-[#D97706]">BidDrive</span>?
                                </h2>
                            </div>
                            <p className="text-xs text-slate-500 sm:text-sm">
                                Built for transparent bidding, verified listings, and peace of mind
                            </p>
                        </motion.div>

                        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                            {features.map((item, index) => {
                                const FeatureIcon = item.icon;

                                return (
                                    <motion.div
                                        key={item.title}
                                        initial={{ opacity: 0, y: 14 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: "some" }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 320,
                                            damping: 26,
                                            delay: Math.min(index * 0.05, 0.2),
                                        }}
                                        whileHover={{ y: -4 }}
                                        whileTap={{ scale: 0.99 }}
                                        className="group relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl border border-slate-200/75 bg-slate-50/50 p-5 text-center transition-colors duration-200 hover:border-amber-300/90 hover:bg-white"
                                    >
                                        <motion.div
                                            whileHover={{ scale: 1.08, rotate: -4 }}
                                            transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                            className="mb-3.5 flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-amber-200/80 bg-amber-50/90 text-[#D97706] transition-colors duration-200 group-hover:border-[#D97706] group-hover:bg-[#D97706] group-hover:text-white"
                                        >
                                            <FeatureIcon size={22} />
                                        </motion.div>

                                        <h3 className="w-full truncate text-sm font-bold text-[#0B1E3D] transition-colors duration-200 group-hover:text-[#D97706] sm:text-base">
                                            {item.title}
                                        </h3>

                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                            {item.desc}
                                        </p>

                                        {/* Subtle Bottom Accent Sweep */}
                                        <span className="mt-auto pt-3 block w-full">
                                            <span className="mx-auto block h-0.5 w-6 rounded-full bg-amber-200/80 transition-all duration-300 group-hover:w-12 group-hover:bg-[#D97706]" />
                                        </span>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* footer CTA */}
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 280, damping: 26 }}
                className="w-full min-w-0 border-t border-white/10 bg-[#0B1E3D] py-8 sm:py-10"
            >
                <div className="mx-auto max-w-6xl min-w-0 px-4 sm:px-5 lg:px-6">
                    <div className="flex min-w-0 flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-white/4 p-5 sm:p-6 md:flex-row md:items-center md:gap-8">

                        {/* Left: Icon and Text */}
                        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                            <motion.div
                                whileHover={{ scale: 1.06, rotate: -4 }}
                                transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D97706]/30 bg-[#D97706]/15 text-[#D97706] sm:h-16 sm:w-16"
                            >
                                <Trophy size={28} className="sm:h-8 sm:w-8" />
                            </motion.div>

                            <div className="min-w-0">
                                <h2 className="truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
                                    Ready to get started?
                                </h2>
                                <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm md:text-base">
                                    Join thousands of happy customers buying and selling cars on{" "}
                                    <span className="font-semibold text-amber-400">BidDrive</span>.
                                </p>
                            </div>
                        </div>

                        {/* Right: Buttons */}
                        <div className="flex w-full shrink-0 flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
                            <motion.button
                                type="button"
                                whileHover={{ y: -2, scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                                onClick={() => navigate('/vehicle-list')}
                                className="group/cta relative flex w-full min-w-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:from-[#e0820d] hover:to-[#b45309] sm:w-auto sm:px-6 sm:py-3"
                            >
                                <span className="truncate">Browse Auctions</span>
                                <ArrowRight
                                    size={18}
                                    className="shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5"
                                />
                            </motion.button>

                            {(!token || user?.role === 'seller') && (
                                <motion.button
                                    type="button"
                                    whileHover={{ y: -2, scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 20 }}
                                    onClick={() => {
                                        if (!token) {
                                            navigate('/seller-registration');
                                            return;
                                        }
                                        navigate('/seller-dashboard');
                                    }}
                                    className="flex w-full min-w-0 cursor-pointer items-center justify-center rounded-xl border border-[#D97706]/70 bg-transparent px-5 py-2.5 text-sm font-semibold text-amber-400 transition-colors hover:border-[#D97706] hover:bg-[#D97706] hover:text-white sm:w-auto sm:px-6 sm:py-3">
                                    <span className="truncate">Sell Your Car</span>
                                </motion.button>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </section>
    )
}

export default HowItWorks;