
import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254
    },

    status: {
        type: String,
        enum: ['pending', 'active', 'unsubscribed'],
        default: 'pending'
    },

    // for unsubscribe link 
    token: {
        type: String,
        required: true,
        unique: true
    },

    confirmedAt: {
        type: Date,
        default: null
    },

    confirmSentAt: {
        type: Date,
        default: null
    },

    unsubscribedAt: {
        type: Date,
        default: null
    },

}, { timestamps: true });

export default mongoose.model("Subscriber", subscriberSchema);