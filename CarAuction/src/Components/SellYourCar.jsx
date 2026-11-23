import React, { useState, useMemo } from 'react';
import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Turnstile } from '@marsidev/react-turnstile';
import SellCarMainImg from '../assets/Images/SellCarMainImg.png';
import { CheckCircle2, Lock, ArrowRight, Globe, TrendingUp, ShieldCheck, Zap, FileText, Loader2 } from 'lucide-react';
import { FileEdit, Search, Megaphone, Gavel } from 'lucide-react';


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

    // Year: current year + 1 se 1980 tak (backend bhi yahi range allow karta hai)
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
            <div className="relative overflow-hidden  flex items-center">

                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        src={SellCarMainImg}
                        alt="Sell Your Car"
                        className="w-full h-full object-cover object-[60%_center]"
                    />

                    <div className="absolute inset-0 bg-linear-to-r from-white via-white/70 to-white/20" />
                </div>

                {/* Main Content */}
                <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 w-full py-4">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-12">

                        <div className="w-full lg:max-w-xl">
                            <h1 className="text-5xl font-extrabold leading-tight">
                                <span className="text-[#0B1E3D] block">Sell Your Car</span>
                                <span className="text-[#D97706] block">The Smart Way</span>
                            </h1>

                            <p className="mt-4 text-slate-700 text-[17px]">
                                Get the best value for your car by selling to thousands of verified buyers on BidDrive. Fast, secure and
                                completely hassle-free.
                            </p>

                            {/* Benefits */}
                            <div className="space-y-3 mt-4">
                                {benefits.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3">
                                        <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                                            <CheckCircle2
                                                size={16}
                                                className="text-[#D97706]"
                                            />
                                        </div>
                                        <p className="text-slate-700 font-medium">{item}</p>
                                    </div>
                                ))}
                            </div>

                        </div>

                        {/* Right Form */}
                        <div className="w-full max-w-lg ml-auto py-8">
                            <div id="sell-form" className=" bg-white/95 backdrop-blur-md border border-white shadow-2xl rounded-2xl p-5">

                                {done ? (
                                    <div className="text-center py-8">
                                        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                                            <CheckCircle2 className="text-green-600" size={28} />
                                        </div>
                                        <h3 className="text-xl font-bold text-[#0B1E3D] mt-4">Request received</h3>
                                        <p className="text-slate-600 text-sm mt-2">
                                            Thank you. Our team will contact you about your car.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setDone(false)}
                                            className="mt-5 text-sm font-semibold text-[#D97706] hover:underline cursor-pointer"
                                        >
                                            Submit another request
                                        </button>
                                    </div>
                                ) : (
                                <>
                                <h2 className="text-xl font-bold text-[#0B1E3D] pb-1.5">Get Started — It's Free!</h2>

                                <form className="space-y-2" onSubmit={handleSubmit} noValidate>
                                    {banner && (
                                        <div className="text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2">
                                            {banner}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                value={form.fullName}
                                                onChange={setField('fullName')}
                                                maxLength={120}
                                                className={`${INPUT} ${border('fullName')} py-2! text-sm!`}
                                            />
                                            {err('fullName')}
                                        </div>

                                        <div>
                                            <input
                                                type="tel"
                                                placeholder="Phone Number"
                                                value={form.phone}
                                                onChange={setField('phone')}
                                                maxLength={30}
                                                className={`${INPUT} ${border('phone')} py-2! text-sm!`}
                                            />
                                            {err('phone')}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                            <input
                                                type="email"
                                                placeholder="Email Address"
                                                value={form.email}
                                                onChange={setField('email')}
                                                maxLength={254}
                                                className={`${INPUT} ${border('email')} py-2! text-sm!`}
                                            />
                                            {err('email')}
                                        </div>

                                        <div>
                                            <input
                                                type="text"
                                                placeholder="Car Make (e.g. Toyota)"
                                                value={form.make}
                                                onChange={setField('make')}
                                                maxLength={60}
                                                className={`${INPUT} ${border('make')} py-2! text-sm!`}
                                            />
                                            {err('make')}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                            <input
                                                type="text"
                                                placeholder="Car Model (e.g. Land Cruiser)"
                                                value={form.model}
                                                onChange={setField('model')}
                                                maxLength={60}
                                                className={`${INPUT} ${border('model')} py-2! text-sm!`}
                                            />
                                            {err('model')}
                                        </div>

                                        <div>
                                            <select
                                                value={form.year}
                                                onChange={setField('year')}
                                                className={`${INPUT} ${border('year')} ${form.year ? 'text-slate-800' : 'text-slate-500'} py-2! text-sm!`}
                                            >
                                                <option value="">Select Year</option>
                                                {years.map((y) => (
                                                    <option key={y} value={y}>{y}</option>
                                                ))}
                                            </select>
                                            {err('year')}
                                        </div>
                                    </div>

                                    {/* honeypot: user ko dikhna nahi chahiye, bot bharega */}
                                    <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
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
                                        <label className="flex items-start gap-2 text-[11px] leading-snug text-slate-600 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={consent}
                                                onChange={(e) => {
                                                    setConsent(e.target.checked);
                                                    if (errors.consent) setErrors((p) => ({ ...p, consent: '' }));
                                                }}
                                                className="mt-0.5 accent-[#D97706]"
                                            />
                                            <span>
                                                I agree to the{' '}
                                                <Link to="/page/privacy-policy" target="_blank" className="text-[#D97706] hover:underline">
                                                    Privacy Policy
                                                </Link>
                                                .
                                            </span>
                                        </label>
                                        {err('consent')}
                                    </div>

                                    <div className="overflow-hidden">
                                        <Turnstile
                                            ref={turnstileRef}
                                            siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                                            onSuccess={(token) => {
                                                setCaptchaToken(token);
                                                if (errors.captcha) setErrors((p) => ({ ...p, captcha: '' }));
                                            }}
                                            onExpire={() => setCaptchaToken('')}
                                            onError={() => setCaptchaToken('')}
                                        />
                                        {err('captcha')}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isPending}
                                        className="w-full h-10 bg-[#D97706] hover:bg-[#c46b05] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {isPending ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                Request a Callback
                                                <ArrowRight size={16} />
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-slate-500">
                                    <Lock size={11} />
                                    <span>Your information is safe and secure</span>
                                </div>
                                </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">

                    {/* steps */}
                    <div className='py-16'>
                        <h2 className="text-3xl font-bold text-center text-[#0B1E3D] mb-16">
                            How It Works - <span className="text-[#D97706]">5 Simple Steps</span>
                        </h2>

                        {/* Steps Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
                            {steps.map((step) => (
                                <div key={step.id} className="flex flex-col items-center text-center group">

                                    <div className="relative mb-10 mt-4">

                                        <div className={`w-20 h-20 rounded-full ${step.bg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                                            <step.icon size={32} className={`${step.color}`} />
                                        </div>

                                        <div className={`absolute -top-3 -left-3 w-8 h-8 ${step.bg} ${step.color} text-sm font-bold rounded-full flex items-center justify-center border-4 border-white shadow-md z-20`}>
                                            {step.id}
                                        </div>
                                    </div>

                                    <h3 className="font-bold text-[#0B1E3D] mb-2">{step.title}</h3>
                                    <p className="text-xs text-slate-500 leading-relaxed px-2">{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* features */}
                    <div className='py-16'>
                        {/* Header */}
                        <h2 className="text-3xl font-bold text-center text-[#0B1E3D] mb-16">
                            Why Sell Your Car on BidDrive?
                        </h2>

                        {/* Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                            {features.map((item, index) => (
                                <div key={index} className="flex flex-col items-center text-center p-4">

                                    <div className={`w-20 h-20 rounded-full ${item.bg} flex items-center justify-center mb-6`}>
                                        <item.icon size={32} className={item.color} />
                                    </div>

                                    <h3 className="font-bold text-[#0B1E3D] mb-2">{item.title}</h3>
                                    <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>

            {/* footer */}
            <div className="w-full py-12 bg-[#0B1E3D]">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">

                    {/* Container: Glassmorphism effect */}
                    <div className=" flex flex-col md:flex-row items-center justify-between gap-8 ">

                        {/* Left Content */}
                        <div className="text-center md:text-left">
                            <h2 className="text-3xl font-bold text-white mb-3">Ready to Sell Your Car?</h2>
                            <p className="text-slate-300 text-sm max-w-md">
                                Sell your car on BidDrive and let buyers compete for the best price.
                            </p>
                        </div>

                        {/* Right Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                            <button
                                type="button"
                                onClick={() => document.getElementById('sell-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                                className="bg-[#D97706] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#b86405] transition-all duration-300 shadow-lg shadow-[#D97706]/20 cursor-pointer">
                                Request a Callback →
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/how-it-work')}
                                className="text-white px-8 py-3 rounded-xl font-semibold border-2 border-white/20 hover:bg-white/10 transition-all duration-300 cursor-pointer">
                                How It Works →
                            </button>
                        </div>

                    </div>
                </div>
            </div>

        </section>
    );
}

export default SellYourCar;