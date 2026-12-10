
import React, { useState } from 'react';
import BidDriveLogo from '../../assets/Images/BidDriveLogoForBuyerPanel.png';
import { Link } from 'react-router-dom';
import {
    LayoutDashboard, Gavel, Radio, CalendarDays, Heart, Trophy, XCircle, Tag, CreditCard, FileText, User,
    Headset, LogOut, ChevronDown, ShieldAlert, Star, X
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { useSupportUnreadCount } from '../../hook/useSupportChat';

const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard", active: true },
    { id: "browse-auctions", icon: Gavel, label: "Browse Auctions", active: false },
    { id: "live-auctions", icon: Radio, label: "Live Auctions", active: false, badge: "LIVE" },
    { id: "upcoming-auctions", icon: CalendarDays, label: "Upcoming Auctions", active: false },
    { id: "watchlist", icon: Heart, label: "Watchlist", active: false, badge: 12 },
    { id: "bids", icon: Gavel, label: "Bids", active: false },
    { id: "won-auctions", icon: Trophy, label: "Won Auctions", active: false },
    { id: "lost-auctions", icon: XCircle, label: "Lost Auctions", active: false },
    { id: "my-offers", icon: Tag, label: "My Offers", active: false },
    { id: "payments", icon: CreditCard, label: "Payments", active: false },
    { id: "invoices", icon: FileText, label: "Invoices", active: false },
    { id: "disputes", icon: ShieldAlert, label: "Dispute", active: false },
    { id: "my-reviews", icon: Star, label: "My Reviews", active: false },
    { id: "profile", icon: User, label: "Profile Settings", active: false },
    { id: "support", icon: Headset, label: "Support", active: false },
    { id: "logout", icon: LogOut, label: "Log Out", active: false },
];

function BuyerSidebar({ collapsed, onToggle, currentPage, onPageChange, mobileOpen, onCloseMobile, openLogoutModal }) {

    const [expandedItems, setExpandedItems] = useState(new Set(['dashboard']));
    const unread = useSupportUnreadCount();

    const toggleEcpanded = (itemid) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(itemid)) {
            newExpanded.delete(itemid);
        } else {
            newExpanded.add(itemid);
        }
        setExpandedItems(newExpanded);
    };

    return (
        <>
            <div
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-[0_20px_50px_-15px_rgba(11,30,61,0.14)] transition-[transform,width] duration-300 ease-in-out
                ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${collapsed ? "lg:w-20" : "lg:w-72"}`}
            >
                {/* Logo Header */}
                <div className={`flex items-center p-5 ${collapsed ? "justify-center" : "justify-between"}`}>
                    <Link
                        to="/"
                        className="flex items-center gap-2 hover:opacity-85 transition-opacity"
                    >
                        <img
                            src={BidDriveLogo}
                            alt="BidDrive"
                            className="h-12 w-auto object-contain"
                        />
                    </Link>

                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={onCloseMobile}
                        aria-label="Close navigation"
                        className="rounded-xl bg-slate-50 p-2 text-slate-500 hover:bg-amber-50 hover:text-[#D97706] transition-colors lg:hidden cursor-pointer"
                    >
                        <X size={18} />
                    </motion.button>
                </div>

                {/* Soft Divider Strip */}
                <div className="mx-5 h-px bg-slate-100/90" />

                {/* Navigation Items */}
                <nav className="flex-1 px-3.5 py-4 space-y-1.5 overflow-y-auto no-scrollbar">
                    {menuItems.map((item) => {
                        const isSubActive =
                            Array.isArray(item.submenu) &&
                            item.submenu.some((sub) => sub.id === currentPage);
                        const isActive = currentPage === item.id || isSubActive;
                        const isExpanded = expandedItems.has(item.id);
                        const Icon = item.icon;
                        const isLogout = item.id === "logout";
                        const badge =
                            item.id === "support"
                                ? unread > 0
                                    ? unread > 99
                                        ? "99+"
                                        : unread
                                    : null
                                : item.badge;

                        return (
                            <div key={item.id}>
                                <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.98 }}
                                    title={collapsed ? item.label : undefined}
                                    className={`group relative w-full flex items-center ${collapsed ? "justify-center px-2" : "justify-between px-3.5"
                                        } py-3 rounded-2xl transition-colors duration-200 cursor-pointer ${isActive
                                            ? "text-white"
                                            : isLogout
                                                ? "text-slate-600 hover:bg-rose-50/80 hover:text-rose-600"
                                                : "text-slate-600 hover:bg-slate-50 hover:text-[#0B1E3D]"
                                        }`}
                                    onClick={() => {
                                        if (collapsed) {
                                            onToggle();
                                            return;
                                        }
                                        if (isLogout) {
                                            openLogoutModal();
                                            return;
                                        }
                                        if (item.submenu) {
                                            toggleEcpanded(item.id);
                                        } else {
                                            onPageChange(item.id);
                                        }
                                    }}
                                >
                                    {/* Sliding Active Pill Background */}
                                    {isActive && (
                                        <motion.span
                                            layoutId="sidebar-active-pill"
                                            transition={{ type: "spring", stiffness: 360, damping: 30 }}
                                            className="absolute inset-0 rounded-2xl bg-linear-to-r from-[#0B1E3D] to-[#16325B] shadow-md shadow-[#0B1E3D]/20"
                                        />
                                    )}

                                    <div className="relative z-10 flex items-center gap-3 min-w-0">
                                        {/* Icon */}
                                        <div
                                            className={`relative shrink-0 transition-colors duration-200 ${isActive
                                                    ? "text-[#F59E0B]"
                                                    : isLogout
                                                        ? "text-slate-400 group-hover:text-rose-500"
                                                        : "text-slate-400 group-hover:text-[#D97706]"
                                                }`}
                                        >
                                            <Icon size={18} strokeWidth={2} />

                                            {/* Compact Indicator Dot When Sidebar Is Collapsed */}
                                            {collapsed && badge && (
                                                <span
                                                    className={`absolute -top-1 -right-1 h-2 w-2 rounded-full ${item.id === "live-auctions"
                                                            ? "bg-rose-500"
                                                            : "bg-[#D97706]"
                                                        }`}
                                                />
                                            )}
                                        </div>

                                        {/* Label + Badge */}
                                        {!collapsed && (
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="text-sm font-medium truncate">
                                                    {item.label}
                                                </span>

                                                {badge && (
                                                    <span
                                                        className={`text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${item.id === "live-auctions"
                                                                ? "bg-rose-500 text-white"
                                                                : isActive
                                                                    ? "bg-white/15 text-amber-200"
                                                                    : "bg-amber-50 text-[#D97706]"
                                                            }`}
                                                    >
                                                        {badge}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Submenu Chevron */}
                                    {!collapsed && item.submenu && (
                                        <ChevronDown
                                            size={16}
                                            className={`relative z-10 shrink-0 transition-transform duration-200 ${isActive ? "text-amber-200" : "text-slate-400"
                                                } ${isExpanded ? "rotate-180" : ""}`}
                                        />
                                    )}
                                </motion.button>

                                {/* Animated Borderless Submenu */}
                                <AnimatePresence initial={false}>
                                    {!collapsed && item.submenu && isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.22, ease: "easeInOut" }}
                                            className="overflow-hidden"
                                        >
                                            <div className="ml-6 mt-1.5 space-y-1 rounded-2xl bg-slate-50/85 p-1.5">
                                                {item.submenu.map((subitem, index) => {
                                                    const isSubItemActive = currentPage === subitem.id;
                                                    return (
                                                        <motion.button
                                                            type="button"
                                                            key={subitem.id ?? index}
                                                            whileTap={{ scale: 0.98 }}
                                                            onClick={() => onPageChange(subitem.id)}
                                                            className={`w-full flex items-center gap-2.5 text-left px-3 py-2 text-sm rounded-xl transition-colors duration-200 cursor-pointer ${isSubItemActive
                                                                    ? "bg-white text-[#D97706] font-semibold shadow-2xs"
                                                                    : "text-slate-500 hover:text-[#0B1E3D] hover:bg-white/70 font-normal"
                                                                }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${isSubItemActive ? "bg-[#D97706]" : "bg-slate-300"
                                                                    }`}
                                                            />
                                                            <span className="truncate">{subitem.label}</span>
                                                        </motion.button>
                                                    );
                                                })}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </nav>
            </div>
        </>
    );
}

export default BuyerSidebar;