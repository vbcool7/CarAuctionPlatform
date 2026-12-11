
import React, { useEffect, useRef, useState } from 'react';
import {
    BellRing, Bell, Trophy, Clock3, X, Info, CheckCheck, Car, ClipboardCheck, UserPlus, UserCheck, FileCheck, UserX,
    RefreshCw, FileEdit, MessageSquare, ClockAlert, Wallet, Headphones, PhoneCall, AlertCircle,
    CheckCircle, Ban,
} from 'lucide-react';

import { useGetAllNotifications, useMarkAllReadNotification, useReadNotification } from '../hooks/useNotification';

const getIcon = (type) => {
    switch (type) {
        case 'buyer_added': return <UserPlus size={18} />;
        case 'buyer_verification_changed': return <UserCheck size={18} />;
        case 'buyer_document_reviewed': return <FileCheck size={18} />;
        case 'buyer_suspended': return <UserX size={18} />;
        case 'buyer_reactivated': return <UserCheck size={18} />;
        case 'seller_added': return <UserPlus size={18} />;
        case 'seller_verification_changed': return <UserCheck size={18} />;
        case 'seller_document_reviewed': return <FileCheck size={18} />;
        case 'seller_suspended': return <UserX size={18} />;
        case 'seller_reactivated': return <UserCheck size={18} />;
        case 'auction_sold': return <Trophy size={18} />;
        case 'auction_canceled': return <X size={18} />;
        case 'auction_relisted': return <RefreshCw size={18} />;
        case 'auction_rescheduled': return <RefreshCw size={18} />;
        case 'vehicle_added': return <Car size={18} />;
        case 'vehicle_reviewed': return <ClipboardCheck size={18} />;
        case 'vehicle_edited': return <FileEdit size={18} />;
        case 'vehicle_resubmitted': return <Car size={18} />;
        case 'inquiry_received': return <MessageSquare size={18} />;
        case 'inquiry_updated': return <MessageSquare size={18} />;
        case 'payment_received': return <Wallet size={18} />;
        case 'payment_expired': return <ClockAlert size={18} />;
        case 'auction_sold': return <Trophy size={18} />;
        case 'payout_requested': return <Wallet size={18} />;
        case 'support_ticket_updated': return <Headphones size={18} />;
        case 'call_request_updated': return <PhoneCall size={18} />;
        case 'dispute_raised': return <AlertCircle size={18} />;
        case 'dispute_response_received': return <MessageSquare size={18} />;
        case 'dispute_under_review': return <Search size={18} />;
        case 'dispute_resolved': return <CheckCircle size={18} />;
        case 'dispute_withdrawn': return <Ban size={18} />;
        default: return <Info size={18} />;
    }
};

const getIconStyle = (type) => {
    switch (type) {
        case 'buyer_added': return 'bg-purple-50 text-purple-600';
        case 'buyer_verification_changed': return 'bg-green-50 text-green-600';
        case 'buyer_document_reviewed': return 'bg-amber-50 text-amber-600';
        case 'buyer_suspended': return 'bg-red-50 text-red-600';
        case 'buyer_reactivated': return 'bg-green-50 text-green-600';
        case 'seller_added': return 'bg-purple-50 text-purple-600';
        case 'seller_verification_changed': return 'bg-green-50 text-green-600';
        case 'seller_document_reviewed': return 'bg-amber-50 text-amber-600';
        case 'seller_suspended': return 'bg-red-50 text-red-600';
        case 'seller_reactivated': return 'bg-green-50 text-green-600';
        case 'auction_sold': return 'bg-green-50 text-green-600';
        case 'auction_canceled': return 'bg-red-50 text-red-600';
        case 'auction_relisted': return 'bg-amber-50 text-amber-600';
        case 'auction_rescheduled': return 'bg-blue-50 text-blue-600';
        case 'vehicle_added': return 'bg-blue-50 text-blue-600';
        case 'vehicle_reviewed': return 'bg-amber-50 text-amber-600';
        case 'vehicle_edited': return 'bg-blue-50 text-blue-600';
        case 'vehicle_resubmitted': return 'bg-blue-50 text-blue-600';
        case 'inquiry_received': return 'bg-amber-50 text-amber-600';
        case 'inquiry_updated': return 'bg-amber-50 text-amber-600';
        case 'payment_received': return 'bg-green-50 text-green-600';
        case 'payment_expired': return 'bg-red-50 text-red-600';
        case 'auction_sold': return 'bg-green-50 text-green-600';
        case 'payout_requested': return 'bg-amber-50 text-amber-600';
        case 'support_ticket_updated': return 'bg-blue-50 text-blue-600';
        case 'call_request_updated': return 'bg-blue-50 text-blue-600';
        case 'dispute_raised': return 'bg-red-50 text-red-600';
        case 'dispute_response_received': return 'bg-blue-50 text-blue-600';
        case 'dispute_under_review': return 'bg-amber-50 text-amber-600';
        case 'dispute_resolved': return 'bg-green-50 text-green-600';
        case 'dispute_withdrawn': return 'bg-slate-100 text-slate-600';
        default: return 'bg-slate-50 text-slate-600';
    }
};

const NOTIFICATION_REDIRECT_MAP = {
    buyer_added: 'buyers',
    buyer_verification_changed: 'buyers',
    buyer_document_reviewed: 'buyers',
    buyer_suspended: 'buyers',
    buyer_reactivated: 'buyers',
    seller_added: 'sellers',
    seller_verification_changed: 'sellers',
    seller_document_reviewed: 'sellers',
    seller_suspended: 'sellers',
    seller_reactivated: 'sellers',
    auction_sold: 'all-payments',
    auction_canceled: 'canceled-auctions',
    auction_relisted: 'upcoming-auctions',
    auction_rescheduled: 'upcoming-auctions',
    vehicle_added: 'vehicle-approvals',
    vehicle_reviewed: 'vehicle-approvals',
    vehicle_edited: 'vehicle-approvals',
    vehicle_resubmitted: 'vehicle-approvals',
    inquiry_received: 'inquiries',
    inquiry_updated: 'inquiries',
    payment_received: 'all-payments',
    payment_expired: 'all-payments',
    payout_requested: 'payouts',
    support_ticket_updated: 'all-tickets',
    call_request_updated: 'call',
    dispute_raised: 'all-disputes',
    dispute_response_received: 'all-disputes',
    dispute_under_review: 'all-disputes',
    dispute_resolved: 'all-disputes',
    dispute_withdrawn: 'all-disputes',
};

function NotificationDropdown({ setCurrentPage }) {

    const notificationRef = useRef(null);

    const [showNotifications, setShowNotifications] = useState(false);
    const [page, setPage] = useState(1);

    const { data: notificationData, isLoading, isError } = useGetAllNotifications(page);
    const { mutate: markOne } = useReadNotification();
    const { mutate: markAllRead } = useMarkAllReadNotification();

    const notifications = notificationData?.data;
    const unreadCount = notificationData?.unreadCount;
    const totalPages = notificationData?.totalPages;

    // noti time
    const getRelativeTime = (dateString) => {
        const diffMs = Date.now() - new Date(dateString).getTime();
        const diffMin = Math.floor(diffMs / 60000);

        if (diffMin < 1) return 'Just now';
        if (diffMin < 60) return `${diffMin} min ago`;

        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr} hr ago`;

        const diffDay = Math.floor(diffHr / 24);
        return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
    };

    // single noti. clicker
    const handleNotificationClick = (notification) => {
        if (!notification.isRead) {
            markOne(notification._id);
        }
        setShowNotifications(false);

        const targetPath = NOTIFICATION_REDIRECT_MAP[notification.type];
        if (targetPath) {
            setCurrentPage(targetPath);
        }
    };

    // all mark 
    const handleMarkAllRead = () => {
        if (unreadCount === 0) return;
        markAllRead();
    };

    // click outside - drop down close
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className='relative' ref={notificationRef}>

            {/* Bell Button */}
            <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-lg transition-all cursor-pointer
                    ${showNotifications
                        ? 'bg-amber-50 text-amber-600'
                        : 'text-slate-700 hover:bg-amber-50 hover:text-amber-600'
                    }`}
            >
                {unreadCount > 0 ? (
                    <BellRing size={20} />
                ) : (
                    <Bell size={20} />
                )}

                {/* Unread Badge */}
                {unreadCount > 0 && (
                    <span className='absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white'>
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {showNotifications && (
                <div className='absolute right-0 top-full mt-3 w-87 sm:w-95 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50'>

                    {/* Header */}
                    <div className='flex items-center justify-between px-4 py-3.5 border-b border-slate-100'>
                        <div>
                            <h3 className='text-sm font-bold text-[#0B1E3D]'>
                                Notifications
                            </h3>

                            <p className='text-[11px] text-slate-400 mt-0.5'>
                                {unreadCount > 0
                                    ? `You have ${unreadCount} unread notifications`
                                    : 'You are all caught up'}
                            </p>
                        </div>

                        {unreadCount > 0 && (
                            <div className='px-4 py-2 border-b border-slate-100 bg-slate-50/60'>
                                <button
                                    onClick={handleMarkAllRead}
                                    className='flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold text-[#D97706] hover:text-[#b45309] transition-colors'
                                >
                                    <CheckCheck size={14} />
                                    Mark all read
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Notification list */}
                    <div className='max-h-85 overflow-y-auto'>

                        {isLoading ? (
                            <div className='py-12 text-center text-xs text-slate-400'>Loading...</div>
                        ) : isError ? (
                            <div className='py-12 text-center text-xs text-red-500'>Failed to load notifications</div>
                        ) : notifications?.length > 0 ? (
                            notifications.map((notification) => (
                                <button
                                    key={notification._id}
                                    onClick={() => handleNotificationClick(notification)}
                                    className={`w-full text-left px-4 py-3.5 flex gap-3 border-b border-slate-100 transition-all cursor-pointer
                                        ${notification.isRead
                                            ? 'bg-white hover:bg-slate-50'
                                            : 'bg-amber-50/40 hover:bg-amber-50'
                                        }`}
                                >

                                    <div
                                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 
                                            ${getIconStyle(notification.type)}`}>
                                        {getIcon(notification.type)}
                                    </div>

                                    <div className='min-w-0 flex-1'>

                                        <div className='flex items-start justify-between gap-2'>
                                            <p
                                                className={`text-xs font-semibold leading-5
                                                    ${notification.isRead
                                                        ? 'text-slate-700'
                                                        : 'text-[#0B1E3D]'
                                                    }`}
                                            >
                                                {notification.title}
                                            </p>

                                            {!notification.isRead && (
                                                <span className='w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5' />
                                            )}
                                        </div>

                                        <p className='text-[11px] text-slate-500 leading-4 mt-0.5 line-clamp-2'>
                                            {notification.message}
                                        </p>

                                        <div className='flex items-center gap-1 mt-1.5 text-[10px] text-slate-400'>
                                            <Clock3 size={10} />
                                            {getRelativeTime(notification.createdAt)}
                                        </div>
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className='py-12 text-center'>
                                <div className='w-12 h-12 mx-auto rounded-full bg-slate-50 flex items-center justify-center mb-3'>
                                    <Bell size={20} className='text-slate-300' />
                                </div>

                                <p className='text-sm font-semibold text-slate-600'>
                                    No notifications
                                </p>

                                <p className='text-xs text-slate-400 mt-1'>
                                    You're all caught up!
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className='flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-white'>
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className='px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#0B1E3D] border border-slate-200 bg-white hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer'
                            >
                                Previous
                            </button>

                            <div className='flex items-center gap-1.5'>
                                <span className='flex items-center justify-center min-w-7 h-7 px-2 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold border border-amber-100'>
                                    {page}
                                </span>

                                <span className='text-[11px] font-medium text-slate-400'>
                                    of
                                </span>

                                <span className='text-[11px] font-semibold text-[#0B1E3D]'>
                                    {totalPages}
                                </span>
                            </div>

                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className='px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#0B1E3D] border border-slate-200 bg-white hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer'
                            >
                                Next
                            </button>
                        </div>
                    )}

                    {/* Footer */}
                    <div className='border-t border-slate-100'>

                        <button
                            onClick={() => {
                                setShowNotifications(false);
                                setCurrentPage('notifications');
                            }}
                            className='w-full py-3 text-xs font-semibold text-[#0B1E3D] hover:bg-amber-50 hover:text-[#D97706] transition-colors'
                        >
                            View all notifications
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
};

export default NotificationDropdown;