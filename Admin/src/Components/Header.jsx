
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, ChevronDown, User, LogOut, MessageSquare } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from "framer-motion";

import useAdminAuthStore from '../store/useAdminAuthStore';
import { useAdminLogout } from '../hooks/useAdmin';
import { useLiveChatUnreadCount } from '../hooks/useLiveChat';

function Header({ onToggleSideBar, setCurrentPage }) {

    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    const admin = useAdminAuthStore((state) => state.admin);
    const clearStore = useAdminAuthStore((state) => state.logout);

    const { mutate: logoutAdmin, isPending } = useAdminLogout();
    const unread = useLiveChatUnreadCount();

    const [showDropdown, setShowDropdown] = useState(false);

    const handleLogout = () => {
        logoutAdmin(null, {
            onSuccess: (res) => {
                clearStore();
                navigate('/admin-login');
                toast.success(res.message || "Logout successful!")
            },
            onError: (error) => {
                clearStore();
            }
        });
    };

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
        <header className="sticky top-0 z-40 border-b border-amber-100 bg-white px-3 py-5 shadow-sm lg:px-6">
            <div className="flex items-center justify-between gap-2 lg:gap-4">

                {/* Left — hamburger + search */}
                <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-3">
                    
                    {/* Hamburger */}
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={onToggleSideBar}
                        aria-label="Toggle sidebar"
                        className="shrink-0 rounded-lg p-1.5 text-slate-600 transition-all hover:bg-slate-100 hover:text-[#0B1E3D]"
                    >
                        <Menu size={20} />
                    </motion.button>

                    <div className="flex max-w-50 flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 sm:max-w-md">
                        <input
                            type="text"
                            placeholder="Search by make, model, VIN or lot #"
                            className="w-full truncate bg-transparent text-xs text-slate-700 placeholder-slate-400 outline-none sm:text-sm"
                        />
                        <Search className="h-3.5 w-3.5 shrink-0 text-slate-400 md:h-4 md:w-4" />
                    </div>
                </div>

                {/* Right — icons + user */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                    {/* Notifications */}
                    <NotificationDropdown setCurrentPage={setCurrentPage} />

                    {/* mail */}
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => setCurrentPage("live-chat")}
                        aria-label="Open live chat"
                        className="relative p-1 text-slate-700 transition-colors hover:text-slate-400"
                    >
                        <MessageSquare size={20} />
                        {unread > 0 && (
                            <motion.span
                                key={unread > 99 ? "99+" : unread}
                                initial={{ scale: 0.75, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.18 }}
                                className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-linear-to-r from-amber-500 to-orange-600 px-1 text-[9px] font-bold text-white"
                            >
                                {unread > 99 ? "99+" : unread}
                            </motion.span>
                        )}
                    </motion.button>

                    {/* User */}
                    <div className="relative" ref={dropdownRef}>
                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center gap-1 rounded-lg px-1 py-1 transition-all hover:bg-amber-50 sm:gap-2 sm:px-2"
                        >
                            <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-amber-100 sm:h-8 sm:w-8">
                                {admin?.profilePhoto ? (
                                    <img
                                        src={admin.profilePhoto}
                                        alt="User"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <User className="h-7 w-7 text-white sm:h-8 sm:w-8" />
                                )}
                            </div>

                            {/* Name hidden on very small screens, visible on sm */}
                            <div className="hidden text-left sm:block">
                                <p className="text-xs leading-tight font-semibold text-[#0B1E3D]">
                                    {admin?.name || "Loading..."}
                                </p>
                                <p className="text-[10px] leading-tight text-slate-400 capitalize">
                                    {admin?.role
                                        ? admin.role.replace(/([a-z])([A-Z])/g, "$1 $2")
                                        : "System"}
                                </p>
                            </div>

                            <ChevronDown
                                size={14}
                                className={`text-slate-400 transition-transform duration-200 ${showDropdown ? "rotate-180" : ""
                                    }`}
                            />
                        </motion.button>

                        {/* Dropdown menu */}
                        <AnimatePresence>
                            {showDropdown && (
                                <motion.div
                                    key="profile-dropdown"
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                    className="absolute top-full right-0 z-50 mt-2 w-30 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl sm:w-48 md:w-40"
                                >
                                    <div className="border-b border-slate-100 px-3 py-2 md:px-4 md:py-3">
                                        <p className="text-[14px] font-semibold text-[#0B1E3D] md:text-sm">
                                            {admin?.name || "Loading..."}
                                        </p>
                                    </div>

                                    <div className="border-t border-slate-100 py-1">
                                        <motion.button
                                            type="button"
                                            whileTap={{ scale: 0.98 }}
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 px-3 py-2 text-[14px] text-red-500 transition-colors hover:bg-red-50 md:px-4 md:py-2.5 md:text-sm"
                                        >
                                            <LogOut className="h-4 w-4 shrink-0" />
                                            <span className="wrap-break-words">
                                                {isPending ? "LoggingOut..." : "Logout"}
                                            </span>
                                        </motion.button>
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

export default Header;