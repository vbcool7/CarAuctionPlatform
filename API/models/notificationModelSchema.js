
import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
    {
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: 'recipientType',
        },

        recipientType: {
            type: String,
            required: true,
            enum: ['Buyer', 'Seller', 'Admin'],
        },

        type: {
            type: String,
            required: true,
            enum: [
                'buyer_added', 'buyer_verification_changed', 'buyer_document_reviewed', 'buyer_suspended', 'buyer_reactivated', 'buyer_documents_resubmitted',
                'seller_added', 'seller_verification_changed', 'seller_document_reviewed', 'seller_suspended', 'seller_reactivated', 'seller_documents_resubmitted',
                'vehicle_added', 'vehicle_reviewed', 'vehicle_edited', 'vehicle_status_check',
                'new_bid_received', 'reserve_price_met', 'vehicle_resubmitted',
                'auction_sold', 'auction_unsold', 'reserve_not_met', 'auction_canceled', 'auction_won', 'auction_relisted', 'auction_rescheduled',
                'payment_pending', 'payment_received', 'payment_expired',
                'payout_requested', 'payout_paid', 'payout_rejected', 'handover_confirmed', 
                'order_canceled', 
                'purchase_pending', 'purchase_expired', 'purchase_canceled',
                'dispute_raised', 'dispute_response_received', 'dispute_under_review', 'dispute_resolved', 'dispute_withdrawn',
                'review_received', 'review_replied',
                'inquiry_received',
                'support_ticket_updated', 'call_request_updated',
                'inquiry_updated'
            ],
        },

        vehicleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Vehicle',
            required: false,
        },

        title: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        },
    },
    { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);