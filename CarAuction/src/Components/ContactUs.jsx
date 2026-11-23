
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import Breadcrumbs from '../Components/Breadcrumbs';
import ContactMainImg from '../assets/Images/ContactMainImg.png';
import { SiWhatsapp } from 'react-icons/si';
import {
    Headset, Clock, Mail, User, Phone, BookOpen, MessageSquare, MapPin, ParkingCircle, Lock, ChevronDown, ChevronUp, CheckCircle2,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { Turnstile } from '@marsidev/react-turnstile';
import { useGetPublicSettings } from '../hook/useSiteSetting';
import { useCreateContact, getApiError } from '../hook/useContact';
import { useRef } from 'react';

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
    const [honeypot, setHoneypot] = useState('');   // bots bharte hain, humans ko dikhta nahi
    const [captchaToken, setCaptchaToken] = useState('');
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [sent, setSent] = useState(null);

    const { data } = useGetPublicSettings();
    const { mutate, isPending } = useCreateContact();

    const s = {
        phone: '+97141234567',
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
        { icon: SiWhatsapp, title: "WhatsApp", info: "+971 50 123 4567", sub: hours },
    ];

    const breadcrumbItems = [
        { label: 'Home', path: '/' },
        { label: 'Contact Us', path: '/contact' }
    ];

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section>

            {/* top banner */}
            <div className='relative w-full flex items-center overflow-hidden'>
                <div className='absolute inset-0 z-0'>
                    <img
                        src={ContactMainImg}
                        alt="Contact Us BidDrive"
                        className='w-full h-full object-cover'
                    />
                </div>

                {/* Content Overlay */}
                <div className='relative z-10 max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 w-full py-3'>
                    <div className='flex flex-col lg:flex-row items-center justify-between gap-12'>

                        {/* Content */}
                        <div className='flex-1'>
                            <div className='mb-6'>
                                <Breadcrumbs items={breadcrumbItems} />
                            </div>

                            <h1 className="text-5xl font-bold text-[#0B1E3D] mb-4">Contact Us</h1>
                            <h3 className="text-xl font-semibold text-[#D97706] mb-4">We're here to help!</h3>
                            <p className="text-slate-700 text-md mb-8 max-w-lg">
                                Have a question or need assistance? Our team is ready to help you with anything you need.
                            </p>

                            <div className="space-y-8">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-[#0B1E3D]/10 rounded-xl text-[#D97706]">
                                        <Headset size={28} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-[#0B1E3D]">Quick Support</h4>
                                        <p className="text-slate-600 text-sm">Get fast and helpful responses from our team.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-[#0B1E3D]/10 rounded-xl text-[#D97706]">
                                        <Clock size={28} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-[#0B1E3D]">We're Here for You</h4>
                                        <p className="text-slate-600 text-sm">Available 7 days a week to assist you.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* features */}
            <div className="w-full py-12">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-white p-8 rounded-2xl border border-slate-100 shadow-md">
                        {contactMethods.map((method, index) => (
                            <div key={index} className={`flex items-start gap-4 ${index !== contactMethods.length - 1 ? 'lg:border-r border-slate-100' : ''}`}>
                                <div className="w-12 h-12 rounded-full bg-[#0B1E3D]/5 flex items-center justify-center text-[#0B1E3D] shrink-0">
                                    <method.icon size={22} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-[#0B1E3D] mb-1">{method.title}</h4>
                                    <p className="text-[#D97706] font-semibold text-sm mb-1">{method.info}</p>
                                    <p className="text-slate-500 text-xs">{method.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="w-full py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 flex flex-col md:flex-row gap-8">

                    {/* Form Section */}
                    <div className='w-full md:w-1/2 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm'>
                        <h2 className="text-2xl font-bold text-[#0B1E3D] mb-6">
                            Send Us a Message
                        </h2>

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

                            <div>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input type="text" name="fullName" placeholder="Full Name" maxLength={120}
                                        value={form.fullName} onChange={onChange} className={inputCls(errors.fullName)} />
                                </div>
                                {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
                            </div>

                            <div>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input type="email" name="email" placeholder="Email Address" maxLength={254}
                                        value={form.email} onChange={onChange} className={inputCls(errors.email)} />
                                </div>
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            </div>

                            <div>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input type="tel" name="phone" placeholder="Phone Number" maxLength={30}
                                        value={form.phone} onChange={onChange} className={inputCls(errors.phone)} />
                                </div>
                                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                            </div>

                            <div>
                                <div className="relative">
                                    <BookOpen className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <select name="subject" value={form.subject} onChange={onChange}
                                        className={`${inputCls(errors.subject)} ${form.subject ? 'text-slate-800' : 'text-slate-500'}`}>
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
                                    <MessageSquare className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <textarea name="message" placeholder="Your Message" rows="4" maxLength={5000}
                                        value={form.message} onChange={onChange}
                                        className={`${inputCls(errors.message)} resize-none`} />
                                </div>
                                <div className="flex justify-between">
                                    <p className="mt-1 text-xs text-red-500">{errors.message}</p>
                                    <p className="mt-1 text-[10px] text-slate-400">{form.message.length}/5000</p>
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-sm text-slate-600">
                                    <input type="checkbox" checked={privacy}
                                        onChange={(e) => {
                                            setPrivacy(e.target.checked);
                                            if (errors.privacyAccepted) setErrors((p) => ({ ...p, privacyAccepted: undefined }));
                                        }}
                                        className="accent-[#D97706]" />
                                    <span>
                                        I agree to the{' '}
                                        <Link to="/page/privacy-policy" target="_blank" className="text-[#D97706] font-semibold hover:underline">
                                            Privacy Policy
                                        </Link>
                                    </span>
                                </label>
                                {errors.privacyAccepted && <p className="mt-1 text-xs text-red-500">{errors.privacyAccepted}</p>}
                            </div>

                            <Turnstile
                                ref={turnstileRef}
                                siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                                options={{ theme: 'light' }}
                                onSuccess={setCaptchaToken}
                                onExpire={() => setCaptchaToken('')}
                                onError={() => setCaptchaToken('')}
                            />

                            {formError && (
                                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>
                            )}

                            <button
                                type="submit"
                                disabled={isPending || !captchaToken}
                                className="w-full bg-[#0B1E3D] text-white py-3 rounded-lg font-semibold hover:bg-[#0B1E3D]/90 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
                                {isPending ? 'Sending...' : 'Send Message →'}
                            </button>
                        </form>

                        <p className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-4">
                            <Lock size={12} /> Your information is safe with us and will never be shared.
                        </p>
                    </div>

                    {/* Map & Office Info Section */}
                    <div className="w-full md:w-1/2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                        <h2 className="text-2xl font-bold text-[#0B1E3D] p-8 pb-4">
                            Our Headquarters
                        </h2>

                        <div className="h-72 sm:h-90 w-full bg-slate-200 overflow-hidden">
                            <iframe
                                title="Dubai Map"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d28884.928991405835!2d55.25122002068421!3d25.1824366112278!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f682def25f457%3A0x3dd4c4097970950e!2sBusiness%20Bay%20-%20Dubai%20-%20United%20Arab%20Emirates!5e0!3m2!1sen!2sin!4v1794823513502!5m2!1sen!2sin"
                                className="w-full h-full border-0"
                                loading="lazy"
                                allowFullScreen
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="flex gap-4">
                                <MapPin className="text-[#D97706] shrink-0" size={24} />
                                <div>
                                    <h4 className="font-bold text-[#0B1E3D]">BidDrive Car Auctions FZ-LLC</h4>
                                    <p className="text-slate-600 text-sm">{s.address}</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <ParkingCircle className="text-[#D97706] shrink-0" size={24} />
                                <div>
                                    <h4 className="font-bold text-[#0B1E3D]">Free Parking Available</h4>
                                    <p className="text-slate-600 text-sm">
                                        Visitor parking is available at our office.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* faqs */}
            <div className="w-full py-16 bg-slate-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-[#0B1E3D]">Frequently Asked Questions</h2>

                        <button
                            onClick={() => navigate('/faq')}
                            className="text-[#0B1E3D] font-semibold flex items-center gap-1 hover:text-[#D97706] transition">
                            View All FAQs →
                        </button>
                    </div>

                    {/* FAQ Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {faqs.map((faq, index) => (
                            <div key={index} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className="w-full flex justify-between items-center text-[#0B1E3D] font-semibold"
                                >
                                    {faq.q}
                                    {openIndex === index ? <ChevronUp size={20} className="text-[#D97706]" /> : <ChevronDown size={20} />}
                                </button>

                                {openIndex === index && (
                                    <p className="mt-3 text-slate-600 text-sm border-t border-slate-100 pt-3">
                                        {faq.a}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* footer */}
            <div className="w-full py-8 bg-[#0B1E3D]">
                <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">

                    {/* Main Footer Container */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">

                        {/* Left Content */}
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                                <Headset size={32} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-1">Still Need Help?</h2>
                                <p className="text-slate-300 text-sm">
                                    Our support team is ready to assist you with any questions.
                                </p>
                            </div>
                        </div>

                        {/* Action Button */}
                        <button className="bg-[#D97706] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#b86405] transition flex items-center justify-center gap-2 w-full md:w-auto">
                            <MessageSquare size={18} />
                            Start Live Chat
                        </button>

                    </div>
                </div>
            </div>

        </section>
    );
}

export default ContactUs;