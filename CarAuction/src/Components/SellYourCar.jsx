
import React, { useState, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SellCarMainImg from '../assets/Images/SellCarMainImg.png';
import { CheckCircle2, Lock, ArrowRight, Globe, TrendingUp, ShieldCheck, Zap, FileText, Loader2 } from 'lucide-react';
import { FileEdit, Search, Megaphone, Gavel } from 'lucide-react';
import { Turnstile } from '@marsidev/react-turnstile';
import { motion } from 'framer-motion';

import { useCreateSellInquiry } from '../hook/useContact';

const benefits = [
    "Reach Thousands of Verified Buyers",
    "Competitive Bidding Gets You the Best Price",
    "Fast, Secure & Hassle-Free Process",
    "No Hidden Fees - 100% Transparent"
];

const steps = [
    {
        id: 1,
        icon: FileEdit,
        title: "Submit Details",
        desc: "Send us your car details and our team will get in touch.",
        bg: "bg-blue-50",
        color: "text-blue-600"
    },
    {
        id: 2,
        icon: Search,
        title: "Vehicle Inspection",
        desc: "Our experts inspect your car and verify its condition.",
        bg: "bg-green-50",
        color: "text-green-600"
    },
    {
        id: 3,
        icon: Megaphone,
        title: "Go Live for Auction",
        desc: "Your car is listed in our auction and promoted to thousands of buyers.",
        bg: "bg-purple-50",
        color: "text-purple-600"
    },
    {
        id: 4,
        icon: Gavel,
        title: "Receive Bids",
        desc: "Buyers place bids and compete to offer you the best price.",
        bg: "bg-orange-50",
        color: "text-orange-600"
    },
    {
        id: 5,
        icon: CheckCircle2,
        title: "Sell & Get Paid",
        desc: "Accept the best offer, complete the sale, and get paid securely.",
        bg: "bg-emerald-50",
        color: "text-emerald-600"
    },
];

const features = [
    {
        icon: Globe,
        title: "Wide Network",
        desc: "Your car is seen by thousands of serious, verified buyers across the UAE and beyond.",
        bg: "bg-blue-50",
        color: "text-blue-600"
    },
    {
        icon: TrendingUp,
        title: "Best Market Price",
        desc: "Competitive bidding ensures you get the highest possible price for your car.",
        bg: "bg-green-50",
        color: "text-green-600"
    },
    {
        icon: ShieldCheck,
        title: "Safe & Secure",
        desc: "We verify buyers and handle everything securely so you can sell with peace of mind.",
        bg: "bg-purple-50",
        color: "text-purple-600"
    },
    {
        icon: Zap,
        title: "Fast & Convenient",
        desc: "From inspection to payment, the entire process is quick, easy, and hassle-free.",
        bg: "bg-orange-50",
        color: "text-orange-600"
    },
    {
        icon: FileText,
        title: "No Hidden Fees",
        desc: "100% transparent process with no hidden charges or surprises.",
        bg: "bg-emerald-50",
        color: "text-emerald-600"
    },
];

const INPUT =
    'w-full h-12 px-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-[#D97706]';

const EMPTY = { fullName: '', phone: '', email: '', make: '', model: '', year: '' };

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.12,
            delayChildren: 0.1,
        },
    },
};

const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: "spring",
            stiffness: 260,
            damping: 22,
        },
    },
};

const headerVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" },
    },
};

function SellYourCar() {

    const navigate = useNavigate();
    const turnstileRef = useRef(null);
    const [form, setForm] = useState(EMPTY);
    const [honeypot, setHoneypot] = useState('');
    const [consent, setConsent] = useState(false);
    const [captchaToken, setCaptchaToken] = useState('');
    const [errors, setErrors] = useState({});
    const [banner, setBanner] = useState('');
    const [done, setDone] = useState(false);

    const { mutateAsync, isPending } = useCreateSellInquiry();

    // Year: current year + 1 to 1980
    const years = useMemo(() => {
        const max = new Date().getFullYear() + 1;
        const list = [];
        for (let y = max; y >= 1980; y--) list.push(y);
        return list;
    }, []);

    const setField = (name) => (e) => {
        setForm((p) => ({ ...p, [name]: e.target.value }));
        if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
    };

    const validate = () => {
        const e = {};
        if (!form.fullName.trim()) e.fullName = 'Please enter your name';
        const digits = form.phone.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) e.phone = 'Enter a valid phone number';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
        if (!form.make.trim()) e.make = 'Please enter the make';
        if (!form.model.trim()) e.model = 'Please enter the model';
        if (!form.year) e.year = 'Please select the year';
        if (!consent) e.consent = 'Please accept the Privacy Policy';
        if (!captchaToken) e.captcha = 'Please complete the verification';
        return e;
    };

    const handleSubmit = async (ev) => {
        ev.preventDefault();
        setBanner('');

        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) return;

        try {
            await mutateAsync({
                fullName: form.fullName.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                make: form.make.trim(),
                model: form.model.trim(),
                year: Number(form.year),
                privacyAccepted: true,
                website: honeypot,
                captchaToken,
            });
            setDone(true);
            setForm(EMPTY);
            setConsent(false);
        } catch (err) {
            const res = err?.response;
            const status = res?.status;
            const data = res?.data || {};

            if (status === 400 && data.errors) {
                // backend keys: "make" ya "vehicle.make" dono handle
                const mapped = {};
                Object.entries(data.errors).forEach(([k, v]) => {
                    mapped[k.replace(/^vehicle\./, '')] = v;
                });
                setErrors(mapped);
                setBanner(data.message || '');
            } else if (status === 429) {
                setBanner(data.message || 'Too many requests. Please try again in a few minutes.');
            } else if (status === 403) {
                setBanner('Verification failed. Please try again.');
            } else {
                setBanner(data.message || 'Something went wrong. Please try again.');
            }
        } finally {
            // Turnstile token sirf ek baar chalta hai
            setCaptchaToken('');
            turnstileRef.current?.reset();
        }
    };

    const err = (name) =>
        errors[name] ? <p className="text-red-500 text-xs mt-1 ml-1">{errors[name]}</p> : null;
    const border = (name) => (errors[name] ? 'border-red-400' : 'border-slate-200');

    return (
        <section>

            {/* top */}
            <div className="relative flex w-full min-w-0 items-center overflow-hidden border-b border-slate-200/75 bg-linear-to-br from-slate-50 via-amber-50/45 to-slate-100/80 md:bg-none">

                {/* Mobile-Only Ambient Gradient Accents */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 lg:hidden"
                >
                    <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#D97706]/10 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#0B1E3D]/6 blur-3xl" />
                </div>

                {/* Background Image (Hidden on mobile/tablet) */}
                <div className="pointer-events-none absolute inset-0 hidden lg:block">
                    <motion.img
                        src={SellCarMainImg}
                        alt="Sell Your Car"
                        initial={{ scale: 1.04, opacity: 0.85 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 220, damping: 28 }}
                        className="h-full w-full object-cover object-[72%_center] lg:object-[62%_center]"
                    />
                    <div className="absolute inset-0 bg-linear-to-b from-white/80 via-white/60 to-white/80 lg:bg-linear-to-r lg:from-white/95 lg:via-white/65 lg:to-transparent" />
                </div>

                {/* Main Content */}
                <div className="relative z-20 mx-auto w-full max-w-6xl min-w-0 px-4 py-8 sm:px-5 sm:py-10 lg:px-6 lg:py-8">
                    <div className="flex min-w-0 flex-col items-start justify-between gap-8 lg:flex-row lg:items-center lg:gap-10">

                        {/* Left Column: Headline & Benefits */}
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 26 }}
                            className="w-full min-w-0 lg:max-w-xl"
                        >
                            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50/90 px-3 py-1 text-[11px] font-bold tracking-wider text-[#B45309] uppercase">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                                <span className="truncate">Instant Valuation & Verified Buyers</span>
                            </span>

                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.05 }}
                                className="mt-3 text-3xl leading-tight font-black tracking-tight sm:text-4xl lg:text-5xl"
                            >
                                <span className="block text-[#0B1E3D]">Sell Your Car</span>
                                <span className="block bg-linear-to-r from-[#D97706] to-[#B45309] bg-clip-text text-transparent">
                                    The Smart Way
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 320, damping: 25, delay: 0.1 }}
                                className="mt-3.5 text-sm leading-relaxed font-medium text-slate-600 sm:text-base lg:text-[17px]"
                            >
                                Get the best value for your car by selling to thousands of verified buyers on{" "}
                                <span className="font-bold text-[#0B1E3D]">BidDrive</span>. Fast, secure and
                                completely hassle-free.
                            </motion.p>

                            {/* Benefits */}
                            <div className="mt-5 grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 lg:space-y-0.5">
                                {benefits.map((item, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 340,
                                            damping: 26,
                                            delay: 0.14 + Math.min(index * 0.04, 0.2),
                                        }}
                                        whileHover={{ x: 3 }}
                                        className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-50/60 px-3 py-2 transition-colors duration-200 hover:border-amber-200/90 hover:bg-white"
                                    >
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-amber-200/80 bg-amber-50/90">
                                            <CheckCircle2 size={15} className="text-[#D97706]" />
                                        </div>
                                        <p className="min-w-0 text-xs font-semibold text-slate-700 sm:text-sm">
                                            {item}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Right Form */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 26, delay: 0.12 }}
                            className="w-full min-w-0 lg:ml-auto lg:max-w-lg"
                        >
                            <div
                                id="sell-form"
                                className="min-w-0 rounded-2xl border border-slate-200/85 bg-white/95 p-5 shadow-lg shadow-slate-900/5 backdrop-blur-md sm:rounded-3xl sm:p-6"
                            >
                                {done ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.96 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ type: "spring", stiffness: 360, damping: 24 }}
                                        className="py-8 text-center"
                                    >
                                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200/80">
                                            <CheckCircle2 className="text-emerald-600" size={28} />
                                        </div>
                                        <h3 className="mt-4 text-xl font-bold text-[#0B1E3D]">
                                            Request received
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-600">
                                            Thank you. Our team will contact you about your car.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setDone(false)}
                                            className="mt-5 cursor-pointer text-sm font-semibold text-[#D97706] hover:underline"
                                        >
                                            Submit another request
                                        </button>
                                    </motion.div>
                                ) : (
                                    <>
                                        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-200/75 pb-2.5">
                                            <h2 className="truncate text-lg font-extrabold tracking-tight text-[#0B1E3D] sm:text-xl">
                                                Get Started — It&apos;s Free!
                                            </h2>
                                            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309] uppercase">
                                                Quick Callback
                                            </span>
                                        </div>

                                        <form className="space-y-2.5" onSubmit={handleSubmit} noValidate>
                                            {banner && (
                                                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                                                    {banner}
                                                </div>
                                            )}

                                            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                                                <div className="min-w-0">
                                                    <input
                                                        type="text"
                                                        placeholder="Full Name"
                                                        value={form.fullName}
                                                        onChange={setField("fullName")}
                                                        maxLength={120}
                                                        className={`${INPUT} ${border("fullName")} w-full min-w-0 py-2! text-sm!`}
                                                    />
                                                    {err("fullName")}
                                                </div>

                                                <div className="min-w-0">
                                                    <input
                                                        type="tel"
                                                        placeholder="Phone Number"
                                                        value={form.phone}
                                                        onChange={setField("phone")}
                                                        maxLength={30}
                                                        className={`${INPUT} ${border("phone")} w-full min-w-0 py-2! text-sm!`}
                                                    />
                                                    {err("phone")}
                                                </div>
                                            </div>

                                            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                                                <div className="min-w-0">
                                                    <input
                                                        type="email"
                                                        placeholder="Email Address"
                                                        value={form.email}
                                                        onChange={setField("email")}
                                                        maxLength={254}
                                                        className={`${INPUT} ${border("email")} w-full min-w-0 py-2! text-sm!`}
                                                    />
                                                    {err("email")}
                                                </div>

                                                <div className="min-w-0">
                                                    <input
                                                        type="text"
                                                        placeholder="Car Make (e.g. Toyota)"
                                                        value={form.make}
                                                        onChange={setField("make")}
                                                        maxLength={60}
                                                        className={`${INPUT} ${border("make")} w-full min-w-0 py-2! text-sm!`}
                                                    />
                                                    {err("make")}
                                                </div>
                                            </div>

                                            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                                                <div className="min-w-0">
                                                    <input
                                                        type="text"
                                                        placeholder="Car Model (e.g. Land Cruiser)"
                                                        value={form.model}
                                                        onChange={setField("model")}
                                                        maxLength={60}
                                                        className={`${INPUT} ${border("model")} w-full min-w-0 py-2! text-sm!`}
                                                    />
                                                    {err("model")}
                                                </div>

                                                <div className="min-w-0">
                                                    <select
                                                        value={form.year}
                                                        onChange={setField("year")}
                                                        className={`${INPUT} ${border("year")} ${form.year ? "text-slate-800" : "text-slate-500"
                                                            } w-full min-w-0 py-2! text-sm!`}
                                                    >
                                                        <option value="">Select Year</option>
                                                        {years.map((y) => (
                                                            <option key={y} value={y}>
                                                                {y}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {err("year")}
                                                </div>
                                            </div>

                                            {/* honeypot: user ko dikhna nahi chahiye, bot bharega */}
                                            <div
                                                aria-hidden="true"
                                                style={{
                                                    position: "absolute",
                                                    left: "-9999px",
                                                    height: 0,
                                                    overflow: "hidden",
                                                }}
                                            >
                                                <label>
                                                    Website
                                                    <input
                                                        type="text"
                                                        name="website"
                                                        tabIndex={-1}
                                                        autoComplete="off"
                                                        value={honeypot}
                                                        onChange={(e) => setHoneypot(e.target.value)}
                                                    />
                                                </label>
                                            </div>

                                            <div>
                                                <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-slate-600">
                                                    <input
                                                        type="checkbox"
                                                        checked={consent}
                                                        onChange={(e) => {
                                                            setConsent(e.target.checked);
                                                            if (errors.consent) {
                                                                setErrors((p) => ({ ...p, consent: "" }));
                                                            }
                                                        }}
                                                        className="mt-0.5 shrink-0 accent-[#D97706]"
                                                    />
                                                    <span>
                                                        I agree to the{" "}
                                                        <Link
                                                            to="/page/privacy-policy"
                                                            target="_blank"
                                                            className="font-semibold text-[#D97706] hover:underline"
                                                        >
                                                            Privacy Policy
                                                        </Link>
                                                        .
                                                    </span>
                                                </label>
                                                {err("consent")}
                                            </div>

                                            <div className="overflow-hidden">
                                                <Turnstile
                                                    ref={turnstileRef}
                                                    siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                                                    onSuccess={(token) => {
                                                        setCaptchaToken(token);
                                                        if (errors.captcha) {
                                                            setErrors((p) => ({ ...p, captcha: "" }));
                                                        }
                                                    }}
                                                    onExpire={() => setCaptchaToken("")}
                                                    onError={() => setCaptchaToken("")}
                                                />
                                                {err("captcha")}
                                            </div>

                                            <motion.button
                                                type="submit"
                                                disabled={isPending}
                                                whileHover={isPending ? undefined : { y: -1.5, scale: 1.01 }}
                                                whileTap={isPending ? undefined : { scale: 0.98 }}
                                                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                                                className="group/submit flex h-10.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] text-sm font-semibold text-white shadow-sm transition-all hover:from-[#e0820d] hover:to-[#b45309] disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {isPending ? (
                                                    <>
                                                        <Loader2 size={16} className="animate-spin" />
                                                        <span>Sending...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>Request a Callback</span>
                                                        <ArrowRight
                                                            size={16}
                                                            className="transition-transform duration-200 group-hover/submit:translate-x-0.5"
                                                        />
                                                    </>
                                                )}
                                            </motion.button>
                                        </form>

                                        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                                            <Lock size={11} className="shrink-0 text-[#D97706]" />
                                            <span>Your information is safe and secure</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </motion.div>

                    </div>
                </div>
            </div>

            {/* middle */}
            <div className="w-full bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">

                    {/* simple steps */}
                    <div className="py-12 sm:py-16">
                        <motion.div
                            variants={headerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            className="text-center max-w-2xl mx-auto mb-10 sm:mb-14"
                        >
                            <span className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#D97706] bg-amber-50 border border-amber-200/80 px-3 py-1 rounded-full mb-3">
                                Simple Process
                            </span>
                            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0B1E3D] tracking-tight">
                                How It Works — <span className="text-[#D97706]">5 Simple Steps</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-2.5 leading-relaxed">
                                From submitting your car details to receiving a fast, verified payout—every step is streamlined for sellers.
                            </p>
                        </motion.div>

                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="relative grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 lg:gap-4"
                        >
                            {/* Animated Desktop Progress Connector Line */}
                            <motion.div
                                aria-hidden="true"
                                initial={{ scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.9, delay: 0.25, ease: "easeInOut" }}
                                style={{ originX: 0 }}
                                className="hidden lg:block absolute top-13.5 left-[10%] right-[10%] h-0.5 bg-linear-to-r from-[#0B1E3D]/20 via-[#D97706]/50 to-[#0B1E3D]/20 z-0"
                            />

                            {steps.map((step, idx) => (
                                <motion.div
                                    key={step.id}
                                    variants={cardVariants}
                                    whileHover={{ y: -6 }}
                                    className={`relative z-10 flex flex-col items-center text-center group bg-white rounded-2xl p-5 sm:p-5 border border-slate-100 hover:border-[#D97706]/40 shadow-[0_2px_10px_-4px_rgba(11,30,61,0.06)] hover:shadow-[0_12px_24px_-8px_rgba(11,30,61,0.12)] transition-colors duration-300 
                                        ${idx === steps.length - 1 ? "sm:col-span-2 md:col-span-1" : ""}`}>

                                    <div className="relative mb-5 mt-1">
                                        <motion.div
                                            whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
                                            transition={{ duration: 0.4 }}
                                            className={`w-16 h-16 sm:w-17.5 sm:h-17.5 rounded-2xl ${step.bg} flex items-center justify-center ring-4 ring-white shadow-sm`}
                                        >
                                            <step.icon size={28} className={step.color} />
                                        </motion.div>

                                        <span className="absolute -top-2 -right-2 w-7 h-7 bg-[#0B1E3D] group-hover:bg-[#D97706] text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm transition-colors duration-300">
                                            {step.id}
                                        </span>
                                    </div>

                                    <h3 className="text-sm sm:text-[15px] font-bold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors mb-2">
                                        {step.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        {step.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* why choose */}
                    <div className="py-12 sm:py-16 lg:py-20">
                        <motion.div
                            variants={headerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            className="text-center max-w-2xl mx-auto mb-10 sm:mb-14"
                        >
                            <span className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#0B1E3D] bg-slate-100 border border-slate-200/70 px-3 py-1 rounded-full mb-3">
                                Why Choose Us
                            </span>
                            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0B1E3D] tracking-tight">
                                Why Sell Your Car on <span className="text-[#D97706]">BidDrive</span>?
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-2.5 leading-relaxed">
                                Competitive live bidding, verified buyers, and zero guesswork from inspection to handover.
                            </p>
                        </motion.div>

                        {/* Features Responsive Grid */}
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5"
                        >
                            {features.map((item, index) => (
                                <motion.div
                                    key={index}
                                    variants={cardVariants}
                                    whileHover={{ y: -6 }}
                                    className={`group relative flex flex-col items-center text-center bg-slate-50/70 hover:bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 hover:border-[#D97706]/50 shadow-sm hover:shadow-[0_14px_28px_-10px_rgba(11,30,61,0.12)] transition-all duration-300 overflow-hidden ${index === features.length - 1 ? "sm:col-span-2 md:col-span-1" : ""
                                        }`}
                                >
                                    {/* Subtle top accent bar on hover */}
                                    <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#0B1E3D] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                                    <div
                                        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${item.bg} flex items-center justify-center mb-4 sm:mb-5 transition-transform duration-300 group-hover:scale-110`}
                                    >
                                        <item.icon size={26} className={item.color} />
                                    </div>

                                    <h3 className="text-sm sm:text-[15px] font-bold text-[#0B1E3D] mb-2">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* cta banner */}
            <section className="w-full py-12 sm:py-16 bg-[#0B1E3D] relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D97706]/15 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-400/10 blur-3xl"
                />

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ type: "spring", stiffness: 250, damping: 24 }}
                        className="rounded-2xl sm:rounded-3xl bg-white/5 backdrop-blur-md border border-white/15 p-6 sm:p-8 lg:p-10 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8"
                    >
                        {/* Left Content */}
                        <div className="text-center lg:text-left max-w-xl">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#F59E0B] bg-[#D97706]/15 border border-[#D97706]/30 px-3 py-1 rounded-full mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                                Fast &amp; Transparent Listing
                            </span>

                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2.5">
                                Ready to Sell Your <span className="text-[#F59E0B]">Car</span>?
                            </h2>

                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                List on BidDrive and let verified buyers compete in real time for the strongest offer.
                            </p>
                        </div>

                        {/* Right Action Buttons */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto shrink-0">
                            <motion.button
                                type="button"
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() =>
                                    document
                                        .getElementById("sell-form")
                                        ?.scrollIntoView({ behavior: "smooth", block: "center" })
                                }
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#D97706] hover:bg-[#b86405] text-white text-xs sm:text-sm font-semibold px-6 sm:px-7 py-3.5 rounded-xl transition-colors duration-200 shadow-lg shadow-[#D97706]/25 cursor-pointer"
                            >
                                <span>Request a Callback</span>
                                <span aria-hidden="true">→</span>
                            </motion.button>

                            <motion.button
                                type="button"
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => navigate("/how-it-work")}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-white text-xs sm:text-sm font-semibold px-6 sm:px-7 py-3.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/25 hover:border-white/40 transition-all duration-200 cursor-pointer"
                            >
                                <span>How It Works</span>
                                <span aria-hidden="true">→</span>
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

        </section>
    );
}

export default SellYourCar;