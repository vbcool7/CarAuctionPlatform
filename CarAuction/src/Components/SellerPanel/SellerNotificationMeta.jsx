
import React from 'react';
import {
    CalendarClock, CheckCircle2, ClipboardCheck, Clock3, CreditCard, FileEdit, Gavel, Info,
    RotateCcw, Trophy, Wallet, X, XCircle, Headphones, PhoneCall, AlertCircle, MessageSquare, Search, CheckCircle,
    Ban, UserCheck, UserX, FileCheck, Star
} from 'lucide-react';

export const getIcon = (type) => {
    switch (type) {
        case 'vehicle_reviewed': return <ClipboardCheck size={18} />;
        case 'vehicle_edited': return <FileEdit size={17} />;
        case 'new_bid_received':
        case 'reserve_price_met':
        case 'reserve_not_met': return <Gavel size={17} />;
        case 'auction_sold':
        case 'auction_won': return <Trophy size={17} />;
        case 'auction_unsold': return <Clock3 size={17} />;
        case 'auction_canceled': return <X size={17} />;
        case 'auction_relisted': return <RotateCcw size={17} />;
        case 'auction_rescheduled': return <CalendarClock size={17} />;

        case 'purchase_pending': return <CreditCard size={17} />;
        case 'payment_received': return <CheckCircle2 size={17} />;
        case 'purchase_expired': return <XCircle size={17} />;
        case 'purchase_canceled': return <RotateCcw size={17} />;

        case 'payment_pending': return <Clock3 size={17} />;
        case 'payment_expired': return <XCircle size={17} />;
        case 'order_canceled': return <X size={17} />;

        case 'handover_confirmed':
        case 'payout_paid':
        case 'payout_rejected': return <Wallet size={17} />;

        case 'support_ticket_updated': return <Headphones size={17} />;
        case 'call_request_updated': return <PhoneCall size={17} />;
        case 'dispute_raised': return <AlertCircle size={17} />;
        case 'dispute_response_received': return <MessageSquare size={17} />;
        case 'dispute_under_review': return <Search size={17} />;
        case 'dispute_resolved': return <CheckCircle size={17} />;
        case 'dispute_withdrawn': return <Ban size={17} />;
        case 'review_received': return <Star size={17} />;
        case 'seller_verification_changed':
        case 'seller_reactivated': return <UserCheck size={17} />;
        case 'seller_suspended': return <UserX size={17} />;
        case 'seller_document_reviewed': return <FileCheck size={17} />;

        default: return <Info size={17} />;
    }
};

export const getIconStyle = (type) => {
    switch (type) {
        case 'vehicle_reviewed': return 'bg-amber-50 text-amber-600';
        case 'vehicle_edited':
        case 'new_bid_received':
        case 'auction_rescheduled': return 'bg-blue-50 text-blue-600';
        case 'reserve_price_met':
        case 'auction_sold':
        case 'auction_won':
        case 'auction_relisted':
        case 'payment_received':
        case 'handover_confirmed':
        case 'payout_paid': return 'bg-green-50 text-green-600';
        case 'auction_unsold':
        case 'purchase_pending':
        case 'payment_pending': return 'bg-orange-50 text-orange-600';
        case 'reserve_not_met':
        case 'payout_rejected': return 'bg-amber-50 text-amber-600';
        case 'auction_canceled':
        case 'purchase_expired':
        case 'purchase_canceled':
        case 'payment_expired':
        case 'order_canceled': return 'bg-red-50 text-red-600';
        case 'support_ticket_updated':
        case 'call_request_updated':
        case 'dispute_response_received':
        case 'dispute_raised':
        case 'seller_suspended': return 'bg-red-50 text-red-600';
        case 'dispute_under_review':
        case 'seller_document_reviewed':
        case 'review_received': return 'bg-amber-50 text-amber-600';
        case 'dispute_resolved':
        case 'seller_verification_changed':
        case 'seller_reactivated': return 'bg-green-50 text-green-600';
        case 'dispute_withdrawn': return 'bg-slate-100 text-slate-600';
        default: return 'bg-slate-50 text-slate-600';
    }
};

export const NOTIFICATION_REDIRECT_MAP = {
    vehicle_reviewed: 'my-vehicles',
    vehicle_edited: 'my-vehicles',
    new_bid_received: 'my-auctions',
    reserve_price_met: 'my-auctions',
    auction_unsold: 'my-auctions',
    reserve_not_met: 'my-auctions',
    auction_canceled: 'my-auctions',
    auction_relisted: 'my-auctions',
    auction_rescheduled: 'my-auctions',

    auction_sold: 'sales-history',
    payment_pending: 'sales-history',
    payment_expired: 'sales-history',
    order_canceled: 'sales-history',

    auction_won: 'my-purchases',
    purchase_pending: 'my-purchases',
    payment_received: 'my-purchases',
    purchase_expired: 'my-purchases',
    purchase_canceled: 'my-purchases',

    handover_confirmed: 'payouts',
    payout_paid: 'payouts',
    payout_rejected: 'payouts',

    support_ticket_updated: 'support',
    call_request_updated: 'support',

    dispute_raised: 'disputes',
    dispute_response_received: 'disputes',
    dispute_under_review: 'disputes',
    dispute_resolved: 'disputes',
    dispute_withdrawn: 'disputes',

    review_received: 'reviews',

    seller_verification_changed: 'profile-settings',
    seller_document_reviewed: 'profile-settings',
    seller_suspended: 'profile-settings',
    seller_reactivated: 'profile-settings',
};