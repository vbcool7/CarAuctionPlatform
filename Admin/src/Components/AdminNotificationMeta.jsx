
import {
    Trophy, X, Info, Search, RefreshCw, ClipboardCheck, Car, UserPlus, UserCheck, FileCheck, UserX, FileEdit, 
    MessageSquare, ClockAlert, Wallet, Headphones, PhoneCall,
    AlertCircle, CheckCircle, Ban,
} from 'lucide-react';

export const getIcon = (type) => {
    switch (type) {
        case 'buyer_added': return <UserPlus size={18} />;
        case 'buyer_verification_changed': return <UserCheck size={18} />;
        case 'buyer_document_reviewed': return <FileCheck size={18} />;
        case 'buyer_suspended': return <UserX size={18} />;
        case 'buyer_reactivated': return <UserCheck size={18} />;
        case 'buyer_documents_resubmitted':
        case 'seller_documents_resubmitted': return <FileCheck size={18} />;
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

export const getIconStyle = (type) => {
    switch (type) {
        case 'buyer_added': return 'bg-purple-50 text-purple-600';
        case 'buyer_verification_changed': return 'bg-green-50 text-green-600';
        case 'buyer_document_reviewed': return 'bg-amber-50 text-amber-600';
        case 'buyer_suspended': return 'bg-red-50 text-red-600';
        case 'buyer_reactivated': return 'bg-green-50 text-green-600';
        case 'buyer_documents_resubmitted':
        case 'seller_documents_resubmitted': return 'bg-amber-50 text-amber-600';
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

export const NOTIFICATION_REDIRECT_MAP = {
    buyer_added: 'buyers',
    buyer_verification_changed: 'buyers',
    buyer_document_reviewed: 'buyers',
    buyer_suspended: 'buyers',
    buyer_reactivated: 'buyers',
    buyer_documents_resubmitted: 'buyers',
    seller_documents_resubmitted: 'sellers',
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