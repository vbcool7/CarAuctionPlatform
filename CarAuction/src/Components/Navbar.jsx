
import React, { useState, useRef, useEffect } from 'react';
import BidDriveLogo from '../assets/Images/BidDriveLogoImage.png';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    IoHeartOutline, IoMenu, IoClose, IoPersonOutline, IoChevronDown, IoArrowForward,
} from 'react-icons/io5';
import { Car, ChevronDown, Gavel, Heart, LayoutDashboard, LogOut } from 'lucide-react';
import { toast } from 'react-toastify';
import { AnimatePresence, motion } from 'framer-motion';

import useAuthStore from '../store/useAuthStore';
import { useGetWatchlistIds } from '../hook/useWatchlist';

const dropdownVariants = {
    hidden: { opacity: 0, y: -6, scale: 0.97 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring', stiffness: 340, damping: 24 },
    },
    exit: {
        opacity: 0,
        y: -4,
        scale: 0.97,
        transition: { duration: 0.14 },
    },
};

const auctionMenuVariants = {
    hidden: { opacity: 0, y: -6, scale: 0.97 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 340,
            damping: 24,
            staggerChildren: 0.05,
            delayChildren: 0.03,
        },
    },
    exit: {
        opacity: 0,
        y: -4,
        scale: 0.97,
        transition: { duration: 0.14 },
    },
};

const auctionItemVariants = {
    hidden: { opacity: 0, x: -6 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { type: 'spring', stiffness: 380, damping: 24 },
    },
};

function Navbar() {
    
    const auctionDropdownRef = useRef(null);
    const profileDropdownRef = useRef(null);
    const navigate = useNavigate();

    const [logoError, setLogoError] = useState(false);

    const { user, token, logout } = useAuthStore();
    const { data: watchlistIds } = useGetWatchlistIds();

    const watchlistCount = watchlistIds?.size ?? 0;

    const [isOpen, setIsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isAuctionOpen, setIsAuctionOpen] = useState(false);
    const [isAccOpen, setIsAccOpen] = useState(false);
    const [isMobileAuctionOpen, setIsMobileAuctionOpen] = useState(false);

    // Reusable styles for links
    const navLinkClass = ({ isActive }) =>
        `wrap-break-word whitespace-nowrap transition-all duration-300 text-[15px] ${isActive ? 'text-white' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
        }`;

    const navLinks = [
        { to: '/', name: 'Home' },
        { to: '/auction', name: 'Auctions' },
        { to: '/how-it-work', name: 'How It Works' },
        { to: '/sell-your-car', name: 'Sell your car' },
        { to: '/about-us', name: 'About Us' },
        { to: '/faq', name: 'FAQs' },
        { to: '/contact', name: 'Contact' },
    ];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                auctionDropdownRef.current &&
                !auctionDropdownRef.current.contains(event.target)
            ) {
                setIsAuctionOpen(false);
            }

            if (
                profileDropdownRef.current &&
                !profileDropdownRef.current.contains(event.target)
            ) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // navigate to dashboard
    const goToDashboard = (page) => {
        const base = user?.role === 'seller' ? '/seller-dashboard' : '/buyer-dashboard';
        navigate(`${base}?page=${page}`);
        setIsProfileOpen(false);
    };

    const handleWatchlistClick = () => {
        if (!token) {
            toast.error('Please login to view your watchlist');
            navigate('/login');
            return;
        }
        goToDashboard('watchlist');
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-[#334155] bg-[#0F172A] py-3 sm:py-4 lg:py-5">
            <div className="mx-auto flex w-full max-w-6xl min-w-0 items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">

                {/* Logo */}
                <Link to="/" className="flex shrink-0 cursor-pointer items-center">
                    {!logoError ? (
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                            className="flex h-10 items-center overflow-visible sm:h-11"
                        >
                            <img
                                src={BidDriveLogo}
                                alt="BidDrive"
                                className="relative z-10 h-14 w-auto max-w-none object-contain sm:h-16 lg:h-18"
                                onError={() => setLogoError(true)}
                            />
                        </motion.div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-[#D97706] p-1">🚗</div>
                            <span className="text-lg font-bold text-[#F8FAFC] sm:text-xl md:text-2xl">
                                Bid<span className="text-[#D97706]">Drive</span>
                            </span>
                        </div>
                    )}
                </Link>

                {/* Desktop Links */}
                <div className="relative hidden min-w-0 items-center gap-4 lg:flex xl:gap-6">
                    <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                        <NavLink to="/" className={navLinkClass}>
                            Home
                        </NavLink>
                    </motion.div>

                    {/* Auctions Dropdown */}
                    <div className="relative" ref={auctionDropdownRef}>
                        <motion.button
                            type="button"
                            whileHover={{ y: -1.5 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                            onClick={() => setIsAuctionOpen((prev) => !prev)}
                            className="flex cursor-pointer items-center gap-1 whitespace-nowrap text-[#94A3B8] transition-colors hover:text-white"
                        >
                            <span>Auctions</span>
                            <motion.span
                                animate={{ rotate: isAuctionOpen ? 180 : 0 }}
                                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                                className="flex items-center"
                            >
                                <IoChevronDown size={16} />
                            </motion.span>
                        </motion.button>

                        <AnimatePresence>
                            {isAuctionOpen && (
                                <motion.div
                                    variants={auctionMenuVariants}
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    className="absolute top-full left-0 z-50 mt-2 w-48 rounded-lg border border-[#334155] bg-[#1E293B] p-2 shadow-xl"
                                >
                                    <motion.div variants={auctionItemVariants} whileHover={{ x: 3 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
                                        <Link
                                            to="/live-auctions"
                                            onClick={() => setIsAuctionOpen(false)}
                                            className="block rounded p-2 text-[#94A3B8] transition-colors hover:bg-[#334155] hover:text-white"
                                        >
                                            Live Auctions
                                        </Link>
                                    </motion.div>

                                    <motion.div variants={auctionItemVariants} whileHover={{ x: 3 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
                                        <Link
                                            to="/upcoming-auctions"
                                            onClick={() => setIsAuctionOpen(false)}
                                            className="block rounded p-2 text-[#94A3B8] transition-colors hover:bg-[#334155] hover:text-white"
                                        >
                                            Upcoming Auctions
                                        </Link>
                                    </motion.div>

                                    <motion.div variants={auctionItemVariants} whileHover={{ x: 3 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
                                        <Link
                                            to="/ended-auctions"
                                            onClick={() => setIsAuctionOpen(false)}
                                            className="block rounded p-2 text-[#94A3B8] transition-colors hover:bg-[#334155] hover:text-white"
                                        >
                                            Ended Auctions
                                        </Link>
                                    </motion.div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                        <NavLink to="/how-it-work" className={navLinkClass}>
                            How It Works
                        </NavLink>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                        <NavLink to="/sell-your-car" className={navLinkClass}>
                            Sell your car
                        </NavLink>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                        <NavLink to="/about-us" className={navLinkClass}>
                            About Us
                        </NavLink>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                        <NavLink to="/faq" className={navLinkClass}>
                            FAQs
                        </NavLink>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                        <NavLink to="/contact" className={navLinkClass}>
                            Contact Us
                        </NavLink>
                    </motion.div>
                </div>

                {/* Right Side Actions (Heart + Auth Buttons) */}
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">

                    {/* Watchlist */}
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        onClick={handleWatchlistClick}
                        aria-label="Open watchlist"
                        className="relative cursor-pointer p-1 text-xl text-white transition-colors hover:text-amber-400"
                    >
                        <IoHeartOutline />

                        <AnimatePresence>
                            {token && watchlistCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                                    className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] leading-none font-bold text-white sm:-top-0.5 sm:-right-1.5"
                                >
                                    {watchlistCount > 99 ? '99+' : watchlistCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </motion.button>

                    {user ? (
                        <div className="relative" ref={profileDropdownRef}>
                            {/* Profile Button */}
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.97 }}
                                onClick={() => setIsProfileOpen((prev) => !prev)}
                                className="flex cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1.5 transition-all hover:bg-white/5 md:gap-2.5 md:px-2"
                            >
                                {(user?.role === 'buyer'
                                    ? user?.profileImageUrl
                                    : user?.profileImage) ? (
                                    <img
                                        src={
                                            user?.role === 'buyer'
                                                ? user?.profileImageUrl
                                                : user?.profileImage
                                        }
                                        alt="Profile"
                                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D97706] text-xs font-semibold text-white">
                                        {(user?.role === 'buyer'
                                            ? user?.firstName
                                            : user?.fullName
                                        )
                                            ?.charAt(0)
                                            ?.toUpperCase()}
                                    </div>
                                )}

                                <span className="hidden max-w-32 truncate text-sm font-semibold text-white md:inline">
                                    {user?.role === 'buyer'
                                        ? `${user?.firstName || ''} ${user?.lastName || ''}`
                                        : user?.fullName || ''}
                                </span>

                                <motion.span
                                    animate={{ rotate: isProfileOpen ? 180 : 0 }}
                                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                                    className="flex items-center text-slate-400"
                                >
                                    <ChevronDown size={15} />
                                </motion.span>
                            </motion.button>

                            {/* Profile Dropdown */}
                            <AnimatePresence>
                                {isProfileOpen && (
                                    <motion.div
                                        variants={dropdownVariants}
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                        className="absolute top-full right-0 z-50 mt-3 w-56 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-slate-700 bg-[#0B1E3D] shadow-xl"
                                    >
                                        {/* User Info */}
                                        <div className="border-b border-slate-700 px-4 py-3">
                                            <p className="truncate text-sm font-semibold text-white">
                                                {user?.role === 'buyer'
                                                    ? `${user?.firstName} ${user?.lastName}`
                                                    : user?.fullName}
                                            </p>
                                            <p className="mt-0.5 text-xs capitalize text-slate-400">
                                                {user?.role}
                                            </p>
                                        </div>

                                        {/* Buyer Menu */}
                                        {user?.role === 'buyer' && (
                                            <div className="py-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate('/buyer-dashboard');
                                                        setIsProfileOpen(false);
                                                    }}
                                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <LayoutDashboard size={17} />
                                                    Dashboard
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => goToDashboard('bids')}
                                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <Gavel size={17} />
                                                    My Bids
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => goToDashboard('watchlist')}
                                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <Heart size={17} />
                                                    Watchlist
                                                </button>
                                            </div>
                                        )}

                                        {/* Seller Menu */}
                                        {user?.role === 'seller' && (
                                            <div className="py-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate('/seller-dashboard');
                                                        setIsProfileOpen(false);
                                                    }}
                                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <LayoutDashboard size={17} />
                                                    Dashboard
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => goToDashboard('my-vehicles')}
                                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <Car size={17} />
                                                    My Vehicles
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => goToDashboard('my-auctions')}
                                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <Gavel size={17} />
                                                    My Auctions
                                                </button>
                                            </div>
                                        )}

                                        {/* Common Items */}
                                        <div className="border-t border-slate-700 py-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    logout();
                                                    setIsProfileOpen(false);
                                                    navigate('/login');
                                                }}
                                                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10"
                                            >
                                                <LogOut size={17} />
                                                Logout
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <>
                            {/* Desktop / Tablet Auth Buttons */}
                            <div className="hidden shrink-0 items-center gap-2 sm:flex">
                                <motion.button
                                    type="button"
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                    onClick={() => navigate('/login')}
                                    className="cursor-pointer whitespace-nowrap rounded-xl border border-slate-600/90 bg-white/3 px-3 py-2 text-xs font-semibold text-white shadow-2xs transition-colors duration-200 hover:border-amber-500/80 hover:bg-amber-500/10 hover:text-amber-400 sm:px-3.5 sm:text-sm"
                                >
                                    Login
                                </motion.button>

                                <motion.button
                                    type="button"
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                    onClick={() => navigate('/signup')}
                                    className="group inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-amber-400/25 bg-linear-to-r from-[#D97706] to-[#B45309] px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-amber-950/40 transition-all duration-200 hover:from-[#EA580C] hover:to-[#D97706] hover:shadow-lg hover:shadow-amber-600/25 sm:px-4 sm:text-sm"
                                >
                                    <span>Register</span>
                                    <IoArrowForward className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </motion.button>
                            </div>

                            {/* Mobile User Icon */}
                            <div className="relative sm:hidden">
                                <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.92 }}
                                    aria-label="Account menu"
                                    onClick={() => setIsAccOpen((prev) => !prev)}
                                    className="cursor-pointer p-1.5 text-xl text-white transition-colors hover:text-amber-400"
                                >
                                    <IoPersonOutline />
                                </motion.button>

                                {/* Dropdown Menu */}
                                <AnimatePresence>
                                    {isAccOpen && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-40"
                                                onClick={() => setIsAccOpen(false)}
                                            />

                                            <motion.div
                                                variants={dropdownVariants}
                                                initial="hidden"
                                                animate="visible"
                                                exit="exit"
                                                className="absolute top-10 right-0 z-50 w-40 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-slate-100 bg-white py-2 shadow-xl"
                                            >
                                                <Link
                                                    to="/login"
                                                    onClick={() => setIsAccOpen(false)}
                                                    className="block px-4 py-3 text-sm font-semibold text-[#0B1E3D] transition hover:bg-slate-50"
                                                >
                                                    Login
                                                </Link>

                                                <div className="mx-2 h-px bg-slate-100" />

                                                <Link
                                                    to="/signup"
                                                    onClick={() => setIsAccOpen(false)}
                                                    className="block px-4 py-3 text-sm font-semibold text-[#D97706] transition hover:bg-orange-50"
                                                >
                                                    Sign Up
                                                </Link>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        </>
                    )}

                    {/* Hamburger Icon */}
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        aria-label={isOpen ? 'Close menu' : 'Open menu'}
                        onClick={() => setIsOpen((prev) => !prev)}
                        className="ml-0.5 shrink-0 cursor-pointer p-1 text-2xl text-white transition-colors hover:text-amber-400 sm:ml-1 lg:hidden"
                    >
                        {isOpen ? <IoClose /> : <IoMenu />}
                    </motion.button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        className="lg:hidden absolute top-full left-0 right-0 z-50 overflow-hidden border-t border-[#334155] bg-[#0F172A] shadow-2xl"
                    >
                        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-5">
                            {navLinks.map((link) => (
                                <div key={link.to || link.name}>
                                    {link.name === 'Auctions' ? (
                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => setIsMobileAuctionOpen((prev) => !prev)}
                                                className="flex w-full cursor-pointer items-center justify-between py-1 text-[#94A3B8] transition-colors hover:text-white"
                                            >
                                                <span>Auctions</span>

                                                <motion.span
                                                    animate={{ rotate: isMobileAuctionOpen ? 180 : 0 }}
                                                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                                                    className="flex items-center"
                                                >
                                                    <IoChevronDown />
                                                </motion.span>
                                            </button>

                                            <AnimatePresence>
                                                {isMobileAuctionOpen && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                                                        className="mt-2 ml-4 flex flex-col gap-2 overflow-hidden border-l border-[#334155] pl-4 text-sm text-[#94A3B8]"
                                                    >
                                                        <Link
                                                            to="/live-auctions"
                                                            onClick={() => setIsOpen(false)}
                                                            className="transition-colors hover:text-white"
                                                        >
                                                            Live Auctions
                                                        </Link>

                                                        <Link
                                                            to="/upcoming-auctions"
                                                            onClick={() => setIsOpen(false)}
                                                            className="transition-colors hover:text-white"
                                                        >
                                                            Upcoming Auctions
                                                        </Link>

                                                        <Link
                                                            to="/ended-auctions"
                                                            onClick={() => setIsOpen(false)}
                                                            className="transition-colors hover:text-white"
                                                        >
                                                            Ended Auctions
                                                        </Link>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    ) : (
                                        <NavLink
                                            to={link.to}
                                            className={(props) => `${navLinkClass(props)} block py-1`}
                                            onClick={() => setIsOpen(false)}
                                        >
                                            {link.name}
                                        </NavLink>
                                    )}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}

export default Navbar;