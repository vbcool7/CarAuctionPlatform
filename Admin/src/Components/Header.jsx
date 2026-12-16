
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, X, ChevronDown, User, LogOut, MessageSquare, ArrowRight, Loader2 } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from "framer-motion";

import useAdminAuthStore from '../store/useAdminAuthStore';
import {makeLabel} from './utils/makeLabels';
import { useAdminLogout } from '../hooks/useAdmin';
import { useLiveChatUnreadCount } from '../hooks/useLiveChat';
import { useGlobalSearch } from '../hooks/useSearch';

const displayTitle = (r) => {
    if (!r.make) return r.title;
    const pretty = String(r.make).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    return r.title.replace(pretty, makeLabel(r.make));
};

function AdminSearchBar({ onSelect }) {

    const wrapRef = useRef(null);
    const [value, setValue] = useState('');
    const [debounced, setDebounced] = useState('');
    const [focused, setFocused] = useState(false);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    const typed = value.trim().replace(/\s+/g, ' ');

    useEffect(() => {
        const t = setTimeout(() => setDebounced(typed), 300);
        return () => clearTimeout(t);
    }, [typed]);

    useEffect(() => { setActive(-1); }, [debounced]);

    useEffect(() => {
        const handler = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const { data, isFetching, isError } = useGlobalSearch(debounced);

    const groups = debounced.length >= 2 ? (data?.groups || []) : [];
    const flat = groups.flatMap((g) => g.results);
    const waiting = typed !== debounced || isFetching;
    const showPanel = open && typed.length >= 2;

    const choose = (r) => {
        onSelect?.(r);
        setOpen(false);
        setValue('');
        setDebounced('');
        setActive(-1);
    };

    const onKeyDown = (e) => {
        if (e.key === 'Escape') { setOpen(false); e.currentTarget.blur(); return; }
        if (!flat.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault(); setOpen(true);
            setActive((i) => (i + 1) % flat.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => (i <= 0 ? flat.length - 1 : i - 1));
        } else if (e.key === 'Enter' && !waiting) {
            e.preventDefault();
            choose(flat[active >= 0 ? active : 0]);
        }
    };

    let idx = -1;

    return (
        <div ref={wrapRef} className="relative max-w-64 flex-1 sm:max-w-md">
            <motion.div
                animate={{
                    boxShadow: focused
                        ? '0 12px 30px -12px rgba(11, 30, 61, 0.22)'
                        : '0 2px 8px -4px rgba(11, 30, 61, 0.08)',
                }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={`flex w-full items-center gap-2 rounded-full border bg-white py-1.5 pr-1.5 pl-4 transition-colors duration-200 ${
                    focused
                        ? 'border-[#D97706] ring-3 ring-[#D97706]/15'
                        : 'border-slate-200 hover:border-slate-300'
                }`}
            >
                <input
                    type="text"
                    value={value}
                    maxLength={50}
                    onChange={(e) => { setValue(e.target.value); setOpen(true); }}
                    onFocus={() => { setFocused(true); setOpen(true); }}
                    onBlur={() => setFocused(false)}
                    onKeyDown={onKeyDown}
                    placeholder="Search listing, order, dispute, user..."
                    aria-label="Search listings, orders, disputes, payouts, users and tickets"
                    className="min-w-0 flex-1 truncate bg-transparent text-xs font-medium text-[#0B1E3D] placeholder:font-normal placeholder:text-slate-400 outline-none sm:text-sm"
                />

                <AnimatePresence>
                    {value.length > 0 && (
                        <motion.button
                            type="button"
                            onClick={() => { setValue(''); setDebounced(''); }}
                            aria-label="Clear search"
                            initial={{ opacity: 0, scale: 0.75 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.75 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ duration: 0.14 }}
                            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X className="h-3.5 w-3.5" />
                        </motion.button>
                    )}
                </AnimatePresence>

                <motion.span
                    animate={{ scale: focused ? 1.04 : 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                        focused || value.length > 0
                            ? 'bg-linear-to-br from-[#D97706] to-[#B45309] text-white shadow-xs'
                            : 'bg-gray-100 text-gray-500 border-gray-200'
                    }`}
                >
                    {waiting && typed.length >= 2 ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : value.length > 0 ? (
                        <ArrowRight className="h-3.5 w-3.5" />
                    ) : (
                        <Search className="h-3.5 w-3.5" />
                    )}
                </motion.span>
            </motion.div>

            <AnimatePresence>
                {showPanel && (
                    <motion.div
                        key="search-panel"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className="absolute top-full left-0 z-50 mt-2 max-h-[70vh] w-[min(90vw,28rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-xl"
                    >
                        {isError ? (
                            <p className="px-4 py-6 text-center text-xs text-red-500">Search failed. Please try again.</p>
                        ) : flat.length === 0 ? (
                            <p className="px-4 py-6 text-center text-xs text-slate-500">
                                {waiting ? 'Searching...' : `No results for "${typed}"`}
                            </p>
                        ) : (
                            <div className={waiting ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                                {groups.map((g) => (
                                    <div key={g.key} className="pb-1">
                                        <p className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            {g.label}
                                        </p>
                                        {g.results.map((r) => {
                                            idx += 1;
                                            const isActive = idx === active;
                                            const myIdx = idx;
                                            return (
                                                <button
                                                    key={`${g.key}-${r.id}`}
                                                    type="button"
                                                    onClick={() => choose(r)}
                                                    onMouseEnter={() => setActive(myIdx)}
                                                    className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
                                                        isActive ? 'bg-amber-50' : 'hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-[13px] font-semibold text-[#0B1E3D]">{displayTitle(r)}</p>
                                                        {r.subtitle && (
                                                            <p className="truncate text-[11px] text-slate-500">{r.subtitle}</p>
                                                        )}
                                                    </div>
                                                    {r.badge && (
                                                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                            {r.badge}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function Header({ onToggleSideBar, setCurrentPage, onSelectSearchResult }) {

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

                    {/* search bar */}
                    <AdminSearchBar onSelect={onSelectSearchResult} />
                    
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