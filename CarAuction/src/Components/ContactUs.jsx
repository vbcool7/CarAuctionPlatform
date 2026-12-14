
import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import ContactMainImg from '../assets/Images/ContactMainImg.png';
import { SiWhatsapp } from 'react-icons/si';
import {
    Headset, Clock, Mail, User, Phone, BookOpen, MessageSquare, MapPin, ParkingCircle, Lock, ChevronDown, ChevronUp, CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { Turnstile } from '@marsidev/react-turnstile';
import { useGetPublicSettings } from '../hook/useSiteSetting';
import { useCreateContact, getApiError } from '../hook/useContact';
import HelpChatBot from './HelpChatBot';

const SUBJECTS = [
    { value: 'general_inquiry', label: 'General Inquiry' },
    { value: 'account_registration', label: 'Account Registration' },
    { value: 'account_verification', label: 'Account Verification' },
    { value: 'buying', label: 'Buying' },
    { value: 'selling', label: 'Selling' },
    { value: 'auction', label: 'Auction' },
    { value: 'bidding_issue', label: 'Bidding Issue' },
    { value: 'payment', label: 'Payment' },
    { value: 'refund', label: 'Refund' },
    { value: 'vehicle_information', label: 'Vehicle Information' },
    { value: 'document_verification', label: 'Document Verification' },
    { value: 'delivery_and_handover', label: 'Delivery & Handover' },
    { value: 'technical_support', label: 'Technical Support' },
    { value: 'complaint', label: 'Complaint' },
    { value: 'feedback', label: 'Feedback' },
    { value: 'other', label: 'Other' },
];

const faqs = [
    { q: "How do I register on AutoBid?", a: "Click on the 'Sign Up' button on the top right, provide your details, and verify your account via email." },
    { q: "How do I place a bid?", a: "Once registered and logged in, go to the car listing page and enter your bid amount in the bidding field." },
    { q: "What payment methods do you accept?", a: "We accept all major credit/debit cards, bank transfers, and secure digital wallet payments." },
    { q: "How do I sell my car on AutoBid?", a: "Visit the 'Sell Your Car' page, fill in your vehicle details, and our team will get in touch for an inspection." },
    { q: "How long does delivery take?", a: "Delivery typically takes 3-5 business days depending on your location after the final payment is cleared." },
    { q: "How can I contact support?", a: "You can reach us via live chat, email, or by calling our support helpline." }
];

const EMPTY = { fullName: '', email: '', phone: '', subject: '', message: '' };
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputCls = (hasError) =>
    `w-full pl-10 p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-[#D97706] ${hasError ? 'border-red-400' : 'border-gray-400'}`;

function ContactUs() {

    const navigate = useNavigate();
    const turnstileRef = useRef(null);

    const [openIndex, setOpenIndex] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [privacy, setPrivacy] = useState(false);
    const [honeypot, setHoneypot] = useState('');
    const [captchaToken, setCaptchaToken] = useState('');
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [sent, setSent] = useState(null);

    const { data } = useGetPublicSettings();
    const { mutate, isPending } = useCreateContact();

    const s = {
        phone: '+971 4123 4567',
        email: 'support@biddrive.ae',
        address: 'Business Bay, Dubai, United Arab Emirates',
        supportHours: '',
        ...data,
    };
    const hours = s.supportHours || 'Mon - Sun: 9:00 AM - 8:00 PM (GST)';

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
        if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
    };

    const validate = () => {
        const e = {};
        const digits = form.phone.replace(/\D/g, '');
        if (!form.fullName.trim()) e.fullName = 'Full name is required';
        if (!EMAIL_RX.test(form.email.trim())) e.email = 'Enter a valid email address';
        if (!/^[+\d\s()-]+$/.test(form.phone.trim()) || digits.length < 7 || digits.length > 15) e.phone = 'Enter a valid phone number';
        if (!form.subject) e.subject = 'Please select a subject';
        const len = form.message.trim().length;
        if (len < 10 || len > 5000) e.message = 'Message must be between 10 and 5000 characters';
        if (!privacy) e.privacyAccepted = 'Please accept the Privacy Policy';
        return e;
    };

    // handle submit
    const handleSubmit = (ev) => {
        ev.preventDefault();
        setFormError('');

        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) return;
        if (!captchaToken) {
            setFormError('Please wait for the security check to finish.');
            return;
        }
        mutate(
            {
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                subject: form.subject,
                message: form.message.trim(),
                privacyAccepted: true,
                website: honeypot,
                captchaToken,
            },
            {
                onSuccess: (res) => {
                    setSent({ contactId: res?.contact?.contactId });
                    setForm(EMPTY);
                    setPrivacy(false);
                },
                onError: (err) => {
                    const { message, errors: fieldErrors } = getApiError(err);
                    setErrors(fieldErrors);
                    setFormError(message);
                },
                // token ek hi baar chalta hai: success ho ya fail, naya lo
                onSettled: () => {
                    setCaptchaToken('');
                    turnstileRef.current?.reset();
                },
            }
        );
    };

    if (sent) {
        return (
            <div className="flex flex-col items-center text-center py-10">
                <CheckCircle2 size={44} className="text-green-600" />
                <h3 className="mt-4 text-lg font-bold text-[#0B1E3D]">Message sent</h3>
                <p className="mt-2 text-sm text-slate-600">
                    Thank you for contacting us. Our team will get back to you.
                </p>
                {sent.contactId && (
                    <p className="mt-2 text-xs text-slate-400">Reference: {sent.contactId}</p>
                )}
                <button
                    type="button"
                    onClick={() => setSent(null)}
                    className="mt-6 text-sm font-semibold text-[#D97706] hover:underline">
                    Send another message
                </button>
            </div>
        );
    }

    const contactMethods = [
        { icon: Phone, title: "Call Us", info: s.phone, sub: hours },
        { icon: Mail, title: "Email Us", info: s.email, sub: "We reply within 24 hours" },
        { icon: MessageSquare, title: "Live Chat", info: "Chat with our support team", sub: `Available ${hours}` },
        { icon: SiWhatsapp, title: "WhatsApp", info: "+971 50123 4567", sub: hours },
    ];

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section>

            {/* top banner */}
            <div className="relative w-full overflow-hidden bg-linear-to-br from-slate-50 via-white to-amber-50/75 xl:bg-white">

                {/* Mobile & Tablet */}
                <div
                    aria-hidden="true"
                    className="xl:hidden pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-amber-200/30 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="xl:hidden pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-slate-200/55 blur-3xl"
                />

                <div className="hidden xl:block relative w-full h-115 2xl:h-127.5">
                    <motion.img
                        initial={{ scale: 1.05, opacity: 0.9 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.85, ease: "easeOut" }}
                        src={ContactMainImg}
                        alt="Contact Us BidDrive"
                        className="h-full w-full object-cover object-right"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-r from-white via-white/65 to-white/15"
                    />
                </div>

                {/* Content Container */}
                <div className="relative xl:absolute xl:inset-0 z-10 flex items-center py-12 sm:py-16 xl:py-0">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-10">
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
                                className="w-full max-w-xl lg:max-w-2xl xl:max-w-xl"
                            >
                                {/* Eyebrow Pill */}
                                <motion.div
                                    variants={{
                                        hidden: { opacity: 0, y: 12 },
                                        visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                                    }}
                                    className="mb-3.5"
                                >
                                    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 border border-amber-200/90 px-3.5 py-1 rounded-full shadow-2xs">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                        DEDICATED SUPPORT TEAM
                                    </span>
                                </motion.div>

                                {/* Two-Tone Heading */}
                                <motion.h1
                                    variants={{
                                        hidden: { opacity: 0, y: 16 },
                                        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                    }}
                                    className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12] mb-3"
                                >
                                    <span className="text-[#0B1E3D]">Contact </span>
                                    <span className="text-[#D97706]">Us</span>
                                </motion.h1>

                                {/* Left-Bordered Subcopy */}
                                <motion.div
                                    variants={{
                                        hidden: { opacity: 0, y: 16 },
                                        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                    }}
                                    className="border-l-[3px] border-[#D97706] pl-4 mb-7"
                                >
                                    <p className="text-[#D97706] font-bold text-sm sm:text-base mb-1">
                                        We&apos;re here to help!
                                    </p>
                                    <p className="text-slate-600 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                                        Have a question or need assistance? Our <strong className="font-bold text-[#0B1E3D]">BidDrive</strong> team is ready to help you with anything you need.
                                    </p>
                                </motion.div>

                                {/* Support Highlights Grid */}
                                <motion.div
                                    variants={{
                                        hidden: { opacity: 0, y: 16 },
                                        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                                    }}
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4"
                                >
                                    <motion.div
                                        whileHover={{ y: -3 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 22 }}
                                        className="group flex items-start gap-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#D97706]/50 p-4 shadow-2xs hover:shadow-md transition-all duration-200"
                                    >
                                        <div className="shrink-0 w-11 h-11 rounded-xl bg-amber-50 group-hover:bg-[#D97706] text-[#D97706] group-hover:text-white flex items-center justify-center ring-2 ring-amber-200/60 transition-colors duration-200">
                                            <Headset size={22} />
                                        </div>
                                        <div>
                                            <h2 className="text-xs sm:text-sm font-bold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors">
                                                Quick Support
                                            </h2>
                                            <p className="text-slate-500 text-xs leading-relaxed mt-0.5">
                                                Get fast and helpful responses from our team.
                                            </p>
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        whileHover={{ y: -3 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 22 }}
                                        className="group flex items-start gap-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#D97706]/50 p-4 shadow-2xs hover:shadow-md transition-all duration-200"
                                    >
                                        <div className="shrink-0 w-11 h-11 rounded-xl bg-amber-50 group-hover:bg-[#D97706] text-[#D97706] group-hover:text-white flex items-center justify-center ring-2 ring-amber-200/60 transition-colors duration-200">
                                            <Clock size={22} />
                                        </div>
                                        <div>
                                            <h2 className="text-xs sm:text-sm font-bold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors">
                                                We&apos;re Here for You
                                            </h2>
                                            <p className="text-slate-500 text-xs leading-relaxed mt-0.5">
                                                Available 7 days a week to assist you.
                                            </p>
                                        </div>
                                    </motion.div>
                                </motion.div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* features */}
            <section className="w-full py-10 sm:py-14">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.1, delayChildren: 0.06 },
                            },
                        }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
                    >
                        {contactMethods.map((method, index) => (
                            <motion.div
                                key={index}
                                variants={{
                                    hidden: { opacity: 0, y: 18 },
                                    visible: {
                                        opacity: 1,
                                        y: 0,
                                        transition: { type: "spring", stiffness: 270, damping: 22 },
                                    },
                                }}
                                whileHover={{ y: -5 }}
                                className="group bg-white rounded-2xl shadow-lg hover:shadow-[0_18px_36px_-12px_rgba(11,30,61,0.18)] p-5 sm:p-6 flex flex-col items-start transition-shadow duration-300"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 group-hover:bg-[#0B1E3D] text-[#0B1E3D] group-hover:text-white flex items-center justify-center mb-4 transition-colors duration-200 shadow-2xs">
                                    <method.icon size={22} />
                                </div>

                                <h3 className="text-xs sm:text-sm font-bold text-[#0B1E3D] mb-1">
                                    {method.title}
                                </h3>
                                <p className="text-[#D97706] font-bold text-xs sm:text-sm mb-1.5 wrap-break-word">
                                    {method.info}
                                </p>
                                <p className="text-slate-500 text-xs leading-relaxed">
                                    {method.sub}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* form section */}
            <section className="w-full py-10 sm:py-12 lg:py-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">

                        {/* Form Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ type: "spring", stiffness: 250, damping: 24 }}
                            className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-[0_12px_32px_-12px_rgba(11,30,61,0.1)] p-5 sm:p-7 lg:p-8"
                        >
                            <div className="mb-6">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 border border-amber-200/80 px-3 py-1 rounded-full mb-2.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                    Direct Inquiry
                                </span>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                                    Send Us a <span className="text-[#D97706]">Message</span>
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                    Share your question and our team will get back to you promptly.
                                </p>
                            </div>

                            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                                {/* honeypot */}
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

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <div className="relative">
                                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={17} />
                                            <input
                                                type="text"
                                                name="fullName"
                                                placeholder="Full Name"
                                                maxLength={120}
                                                value={form.fullName}
                                                onChange={onChange}
                                                className={`${inputCls(errors.fullName)} pl-10 text-xs sm:text-sm`}
                                            />
                                        </div>
                                        {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
                                    </div>

                                    <div>
                                        <div className="relative">
                                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={17} />
                                            <input
                                                type="tel"
                                                name="phone"
                                                placeholder="Phone Number"
                                                maxLength={30}
                                                value={form.phone}
                                                onChange={onChange}
                                                className={`${inputCls(errors.phone)} pl-10 text-xs sm:text-sm`}
                                            />
                                        </div>
                                        {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                                    </div>
                                </div>

                                <div>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={17} />
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="Email Address"
                                            maxLength={254}
                                            value={form.email}
                                            onChange={onChange}
                                            className={`${inputCls(errors.email)} pl-10 text-xs sm:text-sm`}
                                        />
                                    </div>
                                    {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                                </div>

                                <div>
                                    <div className="relative">
                                        <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={17} />
                                        <select
                                            name="subject"
                                            value={form.subject}
                                            onChange={onChange}
                                            className={`${inputCls(errors.subject)} pl-10 text-xs sm:text-sm ${form.subject ? 'text-slate-800' : 'text-slate-500'}`}
                                        >
                                            <option value="">Subject</option>
                                            {SUBJECTS.map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
                                </div>

                                <div>
                                    <div className="relative">
                                        <MessageSquare className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" size={17} />
                                        <textarea
                                            name="message"
                                            placeholder="Your Message"
                                            rows="4"
                                            maxLength={5000}
                                            value={form.message}
                                            onChange={onChange}
                                            className={`${inputCls(errors.message)} pl-10 text-xs sm:text-sm resize-none`}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="mt-1 text-xs text-red-500">{errors.message}</p>
                                        <p className="mt-1 text-[11px] text-slate-400 shrink-0">{form.message.length}/5000</p>
                                    </div>
                                </div>

                                <div className="pt-0.5">
                                    <label className="flex items-start sm:items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={privacy}
                                            onChange={(e) => {
                                                setPrivacy(e.target.checked);
                                                if (errors.privacyAccepted) setErrors((p) => ({ ...p, privacyAccepted: undefined }));
                                            }}
                                            className="mt-0.5 sm:mt-0 accent-[#D97706] rounded cursor-pointer"
                                        />
                                        <span>
                                            I agree to the{' '}
                                            <Link to="/page/privacy-policy" target="_blank" className="text-[#D97706] font-semibold hover:underline">
                                                Privacy Policy
                                            </Link>
                                        </span>
                                    </label>
                                    {errors.privacyAccepted && <p className="mt-1 text-xs text-red-500">{errors.privacyAccepted}</p>}
                                </div>

                                <div className="overflow-x-auto pt-1">
                                    <Turnstile
                                        ref={turnstileRef}
                                        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                                        options={{ theme: 'light' }}
                                        onSuccess={setCaptchaToken}
                                        onExpire={() => setCaptchaToken('')}
                                        onError={() => setCaptchaToken('')}
                                    />
                                </div>

                                {formError && (
                                    <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-600">
                                        {formError}
                                    </p>
                                )}

                                <motion.button
                                    type="submit"
                                    disabled={isPending || !captchaToken}
                                    whileHover={isPending || !captchaToken ? undefined : { scale: 1.01, y: -1 }}
                                    whileTap={isPending || !captchaToken ? undefined : { scale: 0.98 }}
                                    className="w-full bg-[#0B1E3D] hover:bg-[#132c56] text-white text-xs sm:text-sm py-3.5 px-6 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-[#0B1E3D]/15 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <span>{isPending ? 'Sending...' : 'Send Message'}</span>
                                    <span aria-hidden="true">→</span>
                                </motion.button>
                            </form>

                            <p className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-slate-400 mt-4 text-center">
                                <Lock size={12} className="shrink-0" />
                                <span>Your information is safe with us and will never be shared.</span>
                            </p>
                        </motion.div>

                        {/* Map & Office Info Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ type: "spring", stiffness: 250, damping: 24, delay: 0.08 }}
                            className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-[0_12px_32px_-12px_rgba(11,30,61,0.1)] overflow-hidden flex flex-col"
                        >
                            <div className="p-5 sm:p-7 lg:p-8 pb-4 sm:pb-5">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0B1E3D] bg-slate-100 border border-slate-200/80 px-3 py-1 rounded-full mb-2.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                    Visit Us in Dubai
                                </span>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1E3D] tracking-tight">
                                    Our <span className="text-[#D97706]">Headquarters</span>
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                    Stop by Business Bay for seller onboarding, inspections, and support.
                                </p>
                            </div>

                            <div className="h-64 sm:h-72 lg:h-80 w-full bg-slate-100 border-y border-slate-100 overflow-hidden">
                                <iframe
                                    title="Dubai Map"
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d28884.928991405835!2d55.25122002068421!3d25.1824366112278!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f682def25f457%3A0x3dd4c4097970950e!2sBusiness%20Bay%20-%20Dubai%20-%20United%20Arab%20Emirates!5e0!3m2!1sen!2sin!4v1794823513502!5m2!1sen!2sin"
                                    className="w-full h-full border-0"
                                    loading="lazy"
                                    allowFullScreen
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                            </div>

                            <div className="p-5 sm:p-7 space-y-3">
                                <div className="group flex items-start gap-3.5 sm:gap-4 rounded-xl bg-slate-50/80 p-3.5 sm:p-4 transition-colors hover:bg-amber-50/40">
                                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                                        <MapPin size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">BidDrive Car Auctions FZ-LLC</h3>
                                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-0.5 wrap-break-word">{s.address}</p>
                                    </div>
                                </div>

                                <div className="group flex items-start gap-3.5 sm:gap-4 rounded-xl bg-slate-50/80 p-3.5 sm:p-4 transition-colors hover:bg-amber-50/40">
                                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                                        <ParkingCircle size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">Free Parking Available</h3>
                                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-0.5">
                                            Visitor parking is available at our office.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* faqs */}
            <section className="w-full py-12 sm:py-16 lg:py-20 bg-slate-50 relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 right-10 w-72 h-72 rounded-full bg-amber-200/20 blur-3xl"
                />

                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 relative z-10">

                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
                    >
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 border border-amber-200/80 px-3 py-1 rounded-full mb-2.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                                Quick Answers
                            </span>
                            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0B1E3D] tracking-tight">
                                Frequently Asked <span className="text-[#D97706]">Questions</span>
                            </h2>
                        </div>

                        <motion.button
                            type="button"
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => navigate("/faq")}
                            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0B1E3D] hover:text-[#D97706] bg-white hover:bg-amber-50/50 border border-slate-200/90 hover:border-[#D97706]/40 px-4 py-2.5 rounded-xl shadow-2xs transition-colors duration-200 cursor-pointer shrink-0"
                        >
                            <span>View All FAQs</span>
                            <span aria-hidden="true">→</span>
                        </motion.button>
                    </motion.div>

                    {/* FAQ Grid */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.08, delayChildren: 0.06 },
                            },
                        }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 items-start"
                    >
                        {faqs.map((faq, index) => {
                            const isOpen = openIndex === index;

                            return (
                                <motion.div
                                    key={index}
                                    variants={{
                                        hidden: { opacity: 0, y: 16 },
                                        visible: {
                                            opacity: 1,
                                            y: 0,
                                            transition: { type: "spring", stiffness: 270, damping: 22 },
                                        },
                                    }}
                                    className={`rounded-2xl bg-white border transition-all duration-200 overflow-hidden ${isOpen
                                        ? "border-[#D97706]/60 shadow-[0_12px_28px_-12px_rgba(11,30,61,0.14)]"
                                        : "border-slate-200/80 hover:border-slate-300 shadow-2xs hover:shadow-md"
                                        }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleFAQ(index)}
                                        aria-expanded={isOpen}
                                        className="w-full p-4 sm:p-5 flex justify-between items-center gap-4 text-left font-bold text-xs sm:text-sm text-[#0B1E3D] hover:text-[#D97706] transition-colors cursor-pointer"
                                    >
                                        <span className="leading-snug">{faq.q}</span>
                                        <span
                                            className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors duration-200 ${isOpen
                                                ? "bg-[#D97706]/12 text-[#D97706]"
                                                : "bg-slate-100 text-[#0B1E3D]"
                                                }`}
                                        >
                                            {isOpen ? (
                                                <ChevronUp size={17} className="text-[#D97706]" />
                                            ) : (
                                                <ChevronDown size={17} />
                                            )}
                                        </span>
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                key="content"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                                className="overflow-hidden"
                                            >
                                                <p className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                                                    {faq.a}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </motion.div>

                </div>
            </section>

            {/* support cta banner */}
            <section className="w-full py-10 sm:py-14 bg-[#0B1E3D] relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#D97706]/15 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-sky-400/10 blur-3xl"
                />

                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="rounded-2xl sm:rounded-3xl bg-white/5 backdrop-blur-md border border-white/15 p-5 sm:p-7 lg:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6"
                    >
                        {/* Left Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -14 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="flex flex-col sm:flex-row items-center sm:items-start md:items-center text-center sm:text-left gap-4 sm:gap-5"
                        >
                            <div className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#D97706]/15 border border-[#D97706]/30 flex items-center justify-center text-[#F59E0B] shadow-inner">
                                <Headset size={28} />
                            </div>

                            <div>
                                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] mb-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                                    Live Assistance
                                </span>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-1">
                                    Still Need <span className="text-[#F59E0B]">Help?</span>
                                </h2>
                                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-lg">
                                    Our support team is ready to assist you with any questions.
                                </p>
                            </div>
                        </motion.div>

                        {/* Action Button */}
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.03, y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full md:w-auto shrink-0 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white text-xs sm:text-sm px-6 sm:px-7 py-3.5 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg shadow-[#D97706]/25 cursor-pointer"
                        >
                            <MessageSquare size={18} />
                            <span>Start Live Chat</span>
                        </motion.button>
                    </motion.div>
                </div>
            </section>

            <HelpChatBot />

        </section>
    );
}

export default ContactUs;