
import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import BidDriveLogo from '../assets/Images/BidDriveLogoImage.png';
import MasterCardiconImg from '../assets/Images/MasterCardiconImg.png';
import RupayiconImg from '../assets/Images/RupayiconImg.png'
import UPIiconImg from '../assets/Images/UPIiconImg.png';
import VISAiconimg from '../assets/Images/VISAiconimg.png';
import { TfiEmail } from "react-icons/tfi";
import { FiPhone, FiClock } from "react-icons/fi";
import { MdOutlineEmail, MdOutlineLocationOn } from "react-icons/md";
import { FaFacebook, FaInstagram, FaYoutube, FaTwitter } from "react-icons/fa6";
import FooterColumn from './FooterColumn';
import { motion } from 'framer-motion';

import { useGetPublicSettings } from '../hook/useSiteSetting';
import { useGetPublicFooterPages } from '../hook/usePage';

// show hardcoded links first, then admin-added CMS pages in each column.
const HARDCODED_LINKS = {
    support: [
        { to: '/about-us', label: 'About Us' },
        { to: '/blog', label: 'Blog' },
        { to: '/faq', label: 'FAQ' },
    ],
    buyers: [],
    sellers: [],
};

const FALLBACK = {
    tagline: "The Middle East's most trusted online car auction platform.",
    phone: '+97141234567',
    email: 'support@biddrive.ae',
    address: 'Business Bay, Dubai, United Arab Emirates',
    supportHours: '',
    social: { facebook: '', instagram: '', twitter: '', youtube: '' },
};

const SOCIALS = [
    { key: 'facebook', label: 'Facebook', Icon: FaFacebook },
    { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
    { key: 'twitter', label: 'Twitter', Icon: FaTwitter },
    { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
];

const quickLinksData = [
    { to: '/', label: 'Home' },
    { to: '/live-auctions', label: 'Live Auctions' },
    { to: '/upcoming-auctions', label: 'Upcoming Auctions' },
    { to: '/how-it-work', label: 'How It Works' },
    { to: '/sell-your-car', label: 'Sell Your Car' },
    { to: '/contact', label: 'Contact Us' },
];

function Footer() {

    const { data } = useGetPublicSettings();
    const { data: cmsPages } = useGetPublicFooterPages();

    const s = { ...FALLBACK, ...data, social: { ...FALLBACK.social, ...data?.social } };
    const socials = SOCIALS.filter(({ key }) => s.social[key]);

    const withCms = (key) => [
        ...HARDCODED_LINKS[key],
        ...(cmsPages?.[key] || []).map((pg) => ({ to: `/page/${pg.slug}`, label: pg.title })),
    ];
    const supportLinks = withCms('support');
    const buyersLinks = withCms('buyers');
    const sellersLinks = withCms('sellers');

    return (
        <section className="w-full overflow-x-clip">

            {/* ---------- 1st section ------------- */}
            <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-5 sm:py-8 md:py-10 lg:px-6">
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    whileHover={{ y: -2 }}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors duration-300 hover:border-[#D97706]/40 sm:p-8"
                >
                    <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[#D97706]/8 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

                    <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                        {/* Left Content */}
                        <div className="flex min-w-0 flex-1 flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
                            <motion.div
                                whileHover={{ scale: 1.07, rotate: -4 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#D97706] text-white shadow-sm sm:h-15 sm:w-15"
                            >
                                <TfiEmail className="text-2xl text-white sm:text-3xl" />
                            </motion.div>

                            <div className="min-w-0">
                                <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#B45309] uppercase">
                                    Auction Alerts
                                </span>

                                <h2 className="mt-1.5 text-lg leading-tight font-bold tracking-tight text-[#0B1E3D] sm:text-xl lg:text-2xl">
                                    Stay Updated With Our Latest Auctions
                                </h2>

                                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm md:text-base">
                                    Subscribe to get notified about new listings and exclusive deals.
                                </p>
                            </div>
                        </div>

                        {/* Right Form */}
                        <div className="w-full min-w-0 lg:w-auto lg:min-w-96 xl:min-w-105">
                            <div className="flex flex-col items-stretch gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-1.5 transition-all focus-within:border-[#D97706] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#D97706]/20 sm:flex-row sm:items-center sm:gap-0 sm:p-1">
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    aria-label="Enter your email"
                                    className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none sm:py-3"
                                />

                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                                    className="shrink-0 cursor-pointer rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-2xs transition-colors hover:bg-[#b86405] sm:py-3"
                                >
                                    Subscribe
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* --------- 2nd section ---------- */}
            <div className="w-full bg-[#0B1E3D]">
                <div className="mx-auto mb-5 grid w-full max-w-6xl grid-cols-1 gap-10 border-b border-gray-700/50 px-4 py-8 sm:grid-cols-2 sm:px-5 lg:grid-cols-4 lg:px-6 xl:grid-cols-6">

                    {/* Logo */}
                    <div className="min-w-0">
                        <Link to="/" className="mb-2 inline-flex cursor-pointer items-center">
                            <img
                                src={BidDriveLogo}
                                alt="BidDrive"
                                className="relative z-10 h-14 w-auto max-w-full object-contain sm:h-16 lg:h-17"
                            />
                        </Link>

                        {s.tagline && (
                            <p className="mb-4 max-w-xs wrap-break-word text-sm leading-relaxed text-gray-300">
                                {s.tagline}
                            </p>
                        )}

                        {/* Social icons */}
                        {socials.length > 0 && (
                            <div className="flex flex-wrap gap-2.5">
                                {socials.map(({ key, label, Icon }) => (
                                    <motion.a
                                        key={key}
                                        href={s.social[key]}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        whileHover={{ y: -2, scale: 1.08 }}
                                        whileTap={{ scale: 0.94 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D97706]/90 text-white transition-colors hover:bg-white/20"
                                    >
                                        <Icon size={17} />
                                    </motion.a>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Links */}
                    <div className="min-w-0 space-y-5">
                        <h1 className="text-lg leading-tight font-bold tracking-tight text-white sm:text-xl">
                            Quick Links
                        </h1>

                        <nav aria-label="Quick Links" className="flex min-w-0 flex-col gap-2.5 text-[15px] sm:gap-3">
                            {quickLinksData.map(({ to, label }) => (
                                <motion.div
                                    key={to}
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                    className="min-w-0"
                                >
                                    <NavLink
                                        to={to}
                                        className={({ isActive }) =>
                                            `block w-full truncate wrap-break-word transition-colors duration-200 ${isActive
                                                ? 'font-medium text-amber-400'
                                                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                                            }`
                                        }
                                    >
                                        {label}
                                    </NavLink>
                                </motion.div>
                            ))}
                        </nav>
                    </div>

                    <div className="min-w-0">
                        <FooterColumn title="Support" links={supportLinks} />
                    </div>

                    {buyersLinks.length > 0 && (
                        <div className="min-w-0">
                            <FooterColumn title="For Buyers" links={buyersLinks} />
                        </div>
                    )}

                    {sellersLinks.length > 0 && (
                        <div className="min-w-0">
                            <FooterColumn title="For Sellers" links={sellersLinks} />
                        </div>
                    )}

                    {/* Contact */}
                    <div className="min-w-0 space-y-5">
                        <h1 className="text-lg leading-tight font-bold tracking-tight text-white sm:text-xl">
                            Contact US
                        </h1>

                        <div className="flex min-w-0 flex-col gap-3 text-sm text-gray-300">
                            {s.phone && (
                                <motion.a
                                    href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}
                                    whileHover={{ x: 3 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                    className="group flex min-w-0 items-center gap-2.5 break-all text-gray-300 transition-colors hover:text-white"
                                >
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D97706]/30 bg-[#D97706]/10 text-[#F59E0B] transition-colors group-hover:border-[#D97706] group-hover:bg-[#D97706] group-hover:text-white">
                                        <FiPhone size={14} />
                                    </span>
                                    <span>{s.phone}</span>
                                </motion.a>
                            )}

                            {s.email && (
                                <motion.a
                                    href={`mailto:${s.email}`}
                                    whileHover={{ x: 3 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                                    className="group flex min-w-0 items-center gap-2.5 break-all text-gray-300 transition-colors hover:text-white"
                                >
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D97706]/30 bg-[#D97706]/10 text-[#F59E0B] transition-colors group-hover:border-[#D97706] group-hover:bg-[#D97706] group-hover:text-white">
                                        <MdOutlineEmail size={15} />
                                    </span>
                                    <span>{s.email}</span>
                                </motion.a>
                            )}

                            {s.supportHours && (
                                <div className="flex min-w-0 items-center gap-2.5 wrap-break-word text-xs text-slate-300 sm:text-sm">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-amber-400/90">
                                        <FiClock size={14} />
                                    </span>
                                    <span>{s.supportHours}</span>
                                </div>
                            )}
                        </div>

                        {s.address && (
                            <div className="flex min-w-0 items-start gap-2.5  text-xs text-gray-300 sm:text-sm">
                                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-amber-400/90">
                                    <MdOutlineLocationOn size={15} />
                                </span>
                                <p className="wrap-break-word leading-relaxed">{s.address}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Copyright Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24, delay: 0.06 }}
                    className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 pb-2 sm:flex-row sm:px-5 lg:px-6"
                >
                    <p className="text-xs text-gray-400 md:text-sm">
                        © {new Date().getFullYear()} BidDrive Car Auctions
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <motion.img
                            whileHover={{ y: -2 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                            src={VISAiconimg}
                            alt="Visa"
                            className="h-6 w-auto object-contain"
                        />
                        <motion.img
                            whileHover={{ y: -2 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                            src={MasterCardiconImg}
                            alt="Mastercard"
                            className="h-6 w-auto object-contain"
                        />
                        <motion.img
                            whileHover={{ y: -2 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                            src={RupayiconImg}
                            alt="Rupay"
                            className="h-6 w-auto object-contain"
                        />
                        <motion.img
                            whileHover={{ y: -2 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                            src={UPIiconImg}
                            alt="UPI"
                            className="h-6 w-auto object-contain"
                        />
                    </div>
                </motion.div>
            </div>
        </section>
    )
}

export default Footer;