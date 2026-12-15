
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BidDriveLogo from '../assets/Images/BidDriveLogoImage.png';
import { ChevronDown, LogOut, Headphones, } from 'lucide-react';
import {
    RiDashboardLine, RiUserLine, RiCarLine, RiAuctionLine, RiHandCoinLine, RiBankCardLine, RiShieldCheckLine,
    RiFileList3Line, RiBarChartGroupedLine, RiSparklingLine, RiSettings3Line, RiVerifiedBadgeLine, RiMessage2Line,
    RiMoneyDollarCircleLine, RiStarLine,
    RiMailLine,
    RiLineChartLine
} from "react-icons/ri";
import { RiMailCheckLine } from "react-icons/ri";

import { motion, AnimatePresence } from "framer-motion";

import useAdminAuthStore from '../store/useAdminAuthStore';
import { useLiveChatUnreadCount } from '../hooks/useLiveChat';

const menuItems = [
    {
        id: "dashboard",
        icon: RiDashboardLine,
        label: "Dashboard",
        adminOnly: true,
        active: true,
    },
    {
        id: "user-management",
        icon: RiUserLine,
        label: "User Management",
        permissionKey: "manageUsers",
        submenu: [
            { id: "buyers", label: "Buyers" },
            { id: "sellers", label: "Sellers" },
            { id: "manager", label: "Manager", adminOnly: true },
        ]
    },
    {
        id: "vehicle-approvals",
        icon: RiCarLine,
        label: "Vehicle Approvals",
        permissionKey: "manageVehicles",
        active: false,
    },
    {
        id: "auction-management",
        icon: RiAuctionLine,
        label: "Auction Management",
        permissionKey: "manageAuctions",
        active: false,
        submenu: [
            { id: "all-auctions", label: "All Auctions" },
            { id: "live-auctions", label: "Live Auctions", badge: "Live" },
            { id: "upcoming-auctions", label: "Upcoming Auctions" },
            { id: "completed-auctions", label: "Completed Auctions" },
            { id: "canceled-auctions", label: "Canceled Auctions" },
        ]
    },
    {
        id: "bid-management",
        icon: RiHandCoinLine,
        label: "Bid Management",
        permissionKey: "manageBids",
        active: false,
    },
    {
        id: "payment-management",
        icon: RiBankCardLine,
        label: "Payment Management",
        permissionKey: "managePayments",
        active: false,
        submenu: [
            { id: "all-payments", label: "All Payments" },
            { id: "sales", label: "Sales" },
            { id: "refunds", label: "Refunds", adminOnly: true },
            { id: "transactions", label: "Transactions" },
            { id: "payment-gateways", label: "Payment Gateways", adminOnly: true },
        ]
    },
    {
        id: "payout-management",
        icon: RiMoneyDollarCircleLine,
        label: "Payouts",
        permissionKey: "managePayouts",
        active: false,
        submenu: [
            { id: "payouts", label: "Payouts" },
        ]
    },
    {
        id: "dispute-management",
        icon: RiShieldCheckLine,
        label: "Dispute Management",
        permissionKey: "managePayments",
        active: false,
        submenu: [
            { id: "dispute-categories", label: "Dispute Categories", adminOnly: true },
            { id: "all-disputes", label: "All Disputes" },
        ]
    },
    {
        id: "review",
        icon: RiStarLine,
        label: "Reviews & Moderation",
        adminOnly: true,
        active: false,
    },
    {
        id: "support-management",
        icon: Headphones,
        label: "Support Management",
        permissionKey: "manageLiveChat",
        active: false,
        submenu: [
            { id: "all-tickets", label: "All Tickets" },
            { id: "call", label: "Call Requests" },
        ]
    },
    {
        id: "cms-management",
        icon: RiFileList3Line,
        label: "CMS Management",
        adminOnly: true,
        active: false,
        submenu: [
            { id: "all-pages", label: "All Pages" },
            { id: "all-blogs", label: "Blog post" },
            { id: "faq-management", label: "FAQs" },
            { id: "site-setting", label: "Site Setting" },
        ]
    },
    {
        id: "inquiries",
        icon: RiMailLine,
        label: "Inquiries",
        permissionKey: "manageLiveChat",
        active: false,
    },
    {
        id: "reports-analytics",
        icon: RiBarChartGroupedLine,
        label: "Reports & Analytics",
        permissionKey: "manageReports",
        active: false,
    },
    {
        id: "ai-features",
        icon: RiSparklingLine,
        label: "AI & Advanced Features",
        adminOnly: true,
        active: false,
        badge: "New",
    },
    {
        id: "ai-usage",
        icon: RiLineChartLine,
        label: "AI Usage",
        adminOnly: true,
        active: false,
    },
    {
    id: "subscribers",
    icon: RiMailCheckLine,
    label: "Subscribers",
    adminOnly: true,
    active: false,
},
    {
        id: "system-settings",
        icon: RiSettings3Line,
        label: "System Settings",
        adminOnly: true,
        active: false,
    },
    {
        id: "kyc-verification",
        icon: RiVerifiedBadgeLine,
        label: "KYC Verification",
        permissionKey: "manageUsers",
        active: false,
        submenu: [
            { id: "buyer-kyc", label: "Buyers" },
            { id: "seller-kyc", label: "Sellers" },
        ]
    },
    {
        id: "live-chat",
        icon: RiMessage2Line,
        label: "Live Chat",
        permissionKey: "manageLiveChat",
        active: false,
    },
];

function Sidebar({ collapsed, onToggle, currentPage, onPageChange, mobileOpen, onCloseMobile, openLogoutModal }) {

    const admin = useAdminAuthStore((state) => state.admin);

    const canLiveChat = admin?.role === 'admin' || admin?.permissions?.manageLiveChat === true;
    const liveChatUnread = useLiveChatUnreadCount(canLiveChat);

    const visibleMenuItems = menuItems
        .filter((item) => {
            if (admin?.role === 'admin') return true;
            if (item.adminOnly) return false;
            if (item.permissionKey) return admin?.permissions?.[item.permissionKey] === true;
            return true;
        })
        .map((item) => {
            if (admin?.role === 'admin' || !item.submenu) return item;

            // filter out adminOnly submenu items for managers
            const filteredSubmenu = item.submenu.filter((sub) => !sub.adminOnly);

            return { ...item, submenu: filteredSubmenu };
        });

    const [expandedItems, setExpandedItems] = useState(new Set(['dashboard']));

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
        <aside className={`fixed inset-y-0 left-0 z-60 flex w-72 flex-col border-r border-white/10 bg-linear-to-b from-[#06101F] via-[#0B1E3D] to-[#132A52] shadow-xl transition-[transform,width] duration-300 ease-in-out
    ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
    ${collapsed ? "lg:w-20" : "lg:w-68"}
  `}
        >
            {/* Logo */}
            <div className={`flex items-center px-4 py-2 ${collapsed ? "justify-center" : "justify-between"}`}>
                <Link
                    to="/"
                    className="flex items-center gap-3 transition-opacity hover:opacity-90">
                    <img
                        src={BidDriveLogo}
                        alt="BidDrive"
                        className="h-14 md:h-17 w-auto object-contain"
                    />
                </Link>

                <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={onCloseMobile}
                    aria-label="Close navigation menu"
                    className="rounded-xl p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
                >
                    ✕
                </motion.button>
            </div>

            {/* Nav */}
            <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-4">
                {visibleMenuItems.map((item) => {
                    const isActive = currentPage === item.id;
                    const isExpanded = expandedItems.has(item.id);
                    const Icon = item.icon;
                    const badgeValue =
                        item.id === "live-chat"
                            ? liveChatUnread > 0
                                ? liveChatUnread
                                : null
                            : item.badge;

                    return (
                        <div key={item.id}>
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                title={collapsed ? item.label : undefined}
                                className={`relative flex w-full cursor-pointer items-center ${collapsed ? "justify-center" : "justify-between"
                                    } rounded-xl px-3 py-2.5 transition-colors duration-200 ${isActive
                                        ? "text-white shadow-lg shadow-amber-600/20"
                                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                                    }`}
                                onClick={() => {
                                    if (collapsed) {
                                        onToggle();
                                        return;
                                    }
                                    if (item.id === "logout") {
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
                                {/* Gliding active indicator */}
                                {isActive && (
                                    <motion.span
                                        layoutId="sidebarActivePill"
                                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                        className="pointer-events-none absolute inset-0 rounded-xl bg-linear-to-r from-[#FBBF24] via-amber-600 to-amber-700"
                                    />
                                )}

                                <div className="relative z-10 flex min-w-0 items-center gap-3">
                                    {/* Icon */}
                                    <div
                                        className={`shrink-0 transition-colors ${isActive ? "text-white" : "text-slate-400"
                                            }`}
                                    >
                                        <Icon size={18} />
                                    </div>

                                    {/* Label + Badge */}
                                    {!collapsed && (
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span className="truncate text-sm font-medium">
                                                {item.label}
                                            </span>

                                            {badgeValue && (
                                                <motion.span
                                                    key={String(badgeValue)}
                                                    initial={{ scale: 0.85, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    transition={{ duration: 0.18 }}
                                                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${isActive
                                                        ? "bg-white/20 text-white"
                                                        : "border border-amber-200 bg-linear-to-r from-amber-100 to-orange-100 text-[#B45309]"
                                                        }`}
                                                >
                                                    {badgeValue}
                                                </motion.span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Chevron */}
                                {!collapsed && item.submenu && (
                                    <motion.span
                                        animate={{ rotate: isExpanded ? 180 : 0 }}
                                        transition={{ duration: 0.2, ease: "easeInOut" }}
                                        className="relative z-10 shrink-0 text-slate-400"
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </motion.span>
                                )}
                            </motion.button>

                            {/* Submenu */}
                            <AnimatePresence initial={false}>
                                {!collapsed && item.submenu && isExpanded && (
                                    <motion.div
                                        key="submenu"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                        className="overflow-hidden"
                                    >
                                        <div className="mt-2 ml-10 space-y-1 border-l border-slate-700 pl-4">
                                            {item.submenu.map((subitem, index) => {
                                                const isSubActive = currentPage === subitem.id;
                                                return (
                                                    <motion.button
                                                        key={subitem.id ?? index}
                                                        type="button"
                                                        whileTap={{ scale: 0.98 }}
                                                        onClick={() => onPageChange(subitem.id)}
                                                        className={`w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm transition-colors duration-200 ${isSubActive
                                                            ? "bg-white/10 font-medium text-[#FBBF24]"
                                                            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                                                            }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-3">
                                                            <span className="truncate">{subitem.label}</span>

                                                            {subitem.badge && (
                                                                <span
                                                                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition-colors ${isSubActive
                                                                        ? "bg-green-600 text-white"
                                                                        : "border border-slate-500 bg-transparent text-slate-500"
                                                                        }`}
                                                                >
                                                                    {subitem.badge}
                                                                </span>
                                                            )}
                                                        </div>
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

            {/* Logout */}
            <div className="border-t border-white/10 p-4">
                <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={openLogoutModal}
                    title={collapsed ? "Logout" : undefined}
                    className={`flex w-full cursor-pointer items-center ${collapsed ? "justify-center" : "gap-3"
                        } rounded-xl px-3 py-3 text-slate-300 transition-colors duration-200 hover:bg-white/10 hover:text-white`}
                >
                    <LogOut size={18} className="shrink-0 text-slate-300" />

                    {!collapsed && (
                        <span className="text-sm font-medium">Logout</span>
                    )}
                </motion.button>
            </div>
        </aside>
    )
}

export default Sidebar;