
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, ChevronDown, User, LogOut, Settings, Loader2 } from 'lucide-react';
import BuyerNotificationDropdown from './BuyerNotificationDropdown';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

import useAuthStore from '../../store/useAuthStore';
import { formatLabel } from '../../utils/formatters';
import { useBuyerGet, useBuyerLogout } from '../../hook/useBuyer';

function BuyerNavbar({ onToggleSideBar, setCurrentPage }) {

    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const [showDropdown, setShowDropdown] = useState(false);

    const { user } = useAuthStore();

    const { data: getBuyer } = useBuyerGet(user?.id);
    const { mutate: logoutBuyer, isPending: isLoggingOut } = useBuyerLogout();
    const clearStore = useAuthStore((state) => state.logout);

    // logout
    const handleLogout = () => {
        logoutBuyer(null, {
            onSuccess: (res) => {
                clearStore();
                navigate('/login');
                toast.success(res.message || "Logout successful!");
            },
            onError: (err) => {
                clearStore();
                navigate('/login');
                toast.error(err.response?.data?.message || "Logout failed, but you've been signed out locally");
            }
        })
    }

    // close dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <header className="bg-linear-to-r from-[#0B1E3D] via-[#0F274D] to-[#0B1E3D] px-3 sm:px-5 lg:px-6 py-4 sticky top-0 z-40 shadow-[0_12px_36px_-12px_rgba(11,30,61,0.45)]">
            <div className="flex items-center justify-between gap-2.5 lg:gap-4">

                {/* Left — Hamburger + Search */}
                <div className="flex items-center gap-2.5 lg:gap-3.5 flex-1 min-w-0">
                    {/* Hamburger */}
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={onToggleSideBar}
                        aria-label="Toggle sidebar"
                        className="p-2 rounded-xl bg-white/8 text-slate-200 hover:bg-white/15 hover:text-[#F59E0B] transition-colors shrink-0 cursor-pointer"
                    >
                        <Menu size={20} />
                    </motion.button>

                    {/* Search Bar */}
                    <div className="group flex items-center gap-2.5 bg-white rounded-xl px-3.5 py-2 flex-1 max-w-52 sm:max-w-md shadow-2xs focus-within:ring-2 focus-within:ring-[#D97706]/50 transition-all duration-200">
                        <Search className="text-slate-400 group-focus-within:text-[#D97706] shrink-0 w-4 h-4 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search by make, model, VIN or lot #"
                            className="w-full text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 outline-none bg-transparent truncate"
                        />
                    </div>
                </div>

                {/* Right — Notifications + User Dropdown */}
                <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
                    
                    {/* Notifications */}
                    <BuyerNotificationDropdown setCurrentPage={setCurrentPage} />

                    {/* User Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center gap-2 sm:gap-2.5 bg-white/8 hover:bg-white/14 px-2 sm:px-3 py-1.5 rounded-2xl transition-colors duration-200 cursor-pointer"
                        >
                            {/* Avatar */}
                            <div className="w-8 h-8 rounded-xl bg-linear-to-br from-[#D97706] to-[#F59E0B] p-0.5 shrink-0 shadow-2xs">
                                <div className="w-full h-full rounded-[10px] bg-amber-50 overflow-hidden flex items-center justify-center">
                                    {getBuyer?.profileImageUrl ? (
                                        <img
                                            src={getBuyer.profileImageUrl}
                                            alt="User"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-xs font-bold text-[#D97706] uppercase">
                                            {getBuyer?.firstName?.charAt(0)}
                                            {getBuyer?.lastName?.charAt(0)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Name & Role */}
                            <div className="text-left hidden sm:block">
                                <p className="text-xs font-semibold text-white leading-tight">
                                    {formatLabel(getBuyer?.firstName)} {formatLabel(getBuyer?.lastName)}
                                </p>
                                <p className="text-[11px] text-amber-200/85 leading-tight mt-0.5">
                                    {formatLabel(getBuyer?.role)}
                                </p>
                            </div>

                            <ChevronDown
                                size={14}
                                className={`text-slate-300 transition-transform duration-200 ${showDropdown ? "rotate-180 text-[#F59E0B]" : ""
                                    }`}
                            />
                        </motion.button>

                        {/* Animated Borderless Dropdown Menu */}
                        <AnimatePresence>
                            {showDropdown && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                                    transition={{ type: "spring", stiffness: 360, damping: 26 }}
                                    className="absolute right-0 top-full mt-2.5 w-48 sm:w-52 bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(11,30,61,0.22)] p-1.5 z-50 origin-top-right"
                                >
                                    {/* User Summary Pill */}
                                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50/95 mb-1">
                                        <p className="text-sm font-semibold text-[#0B1E3D] truncate">
                                            {formatLabel(getBuyer?.firstName)} {formatLabel(getBuyer?.lastName)}
                                        </p>
                                        {getBuyer?.role && (
                                            <p className="text-xs text-slate-400 truncate mt-0.5">
                                                {formatLabel(getBuyer?.role)}
                                            </p>
                                        )}
                                    </div>

                                    {/* Menu Links */}
                                    <div className="space-y-0.5 py-1">
                                        {[
                                            { icon: User, label: "Profile", page: "profile" },
                                        ].map(({ icon: Icon, label, page }) => (
                                            <button
                                                type="button"
                                                key={label}
                                                onClick={() => {
                                                    setCurrentPage(page);
                                                    setShowDropdown(false);
                                                }}
                                                className="group w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-amber-50/80 hover:text-[#0B1E3D] transition-colors cursor-pointer"
                                            >
                                                <Icon
                                                    size={15}
                                                    className="text-slate-400 group-hover:text-[#D97706] transition-colors"
                                                />
                                                <span>{label}</span>
                                            </button>
                                        ))}
                                    </div>

                                    {/* Logout Section */}
                                    <div className="pt-1 mt-1 bg-slate-50/70 rounded-xl">
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            disabled={isLoggingOut}
                                            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 transition-colors ${isLoggingOut
                                                    ? "cursor-not-allowed opacity-70"
                                                    : "cursor-pointer hover:bg-rose-50"
                                                }`}
                                        >
                                            {isLoggingOut ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                                                    <span>Logging out...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <LogOut className="h-4 w-4 shrink-0" />
                                                    <span>Logout</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default BuyerNavbar;