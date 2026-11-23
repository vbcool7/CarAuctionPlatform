
import mongoose from "mongoose";
import { getNextContactId } from "../utils/counterHelper.js";

export const CONTACT_SUBJECTS = [
    'general_inquiry',
    'account_registration',
    'account_verification',
    'buying',
    'selling',
    'auction',
    'bidding_issue',
    'payment',
    'refund',
    'vehicle_information',
    'document_verification',
    'delivery_and_handover',
    'technical_support',
    'complaint',
    'feedback',
    'other',
];

export const CONTACT_TYPES = ['contact', 'sell_car'];
export const CONTACT_STATUSES = ['new', 'contacted', 'closed', 'spam'];

const contactSchema = new mongoose.Schema(
    {
        contactId: { 
            type: String, 
            required: true, 
            unique: true 
        },

        // contact = Contact Us form, sell_car = "Request a Callback" (Sell Your Car page)
        type: { 
            type: String,
            enum: CONTACT_TYPES, 
            default: 'contact', 
            index: true 
        },

        fullName: { 
            type: String, 
            required: true, 
            trim: true, 
            maxlength: 120 
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
        },

        phone: { 
            type: String, 
            required: true, 
            trim: true, 
            maxlength: 30 
        },

        // only in contact type
        subject: {
            type: String,
            enum: CONTACT_SUBJECTS,
            required: function () { return this.type === 'contact'; },
        },

        // required in contact, optional in sell_car
        message: {
            type: String,
            trim: true,
            maxlength: 5000,
            required: function () { return this.type === 'contact'; },
        },

        // only in sell_car type
        vehicle: {
            make: { type: String, trim: true, maxlength: 60 },
            model: { type: String, trim: true, maxlength: 60 },
            year: { type: Number },
            mileage: { type: Number },
        },

        privacyAccepted: {
            type: Boolean,
            required: true,
            validate: {
                validator: (value) => value === true,
                message: 'Privacy Policy must be accepted',
            },
        },

        status: { 
            type: String, 
            enum: CONTACT_STATUSES, 
            default: 'new', 
            index: true 
        },

        // internal note (not show to user)
        adminNote: { 
            type: String, 
            trim: true, 
            maxlength: 2000, 
            default: '' 
        },

        handledBy: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'Admin', 
            default: null 
        },

        handledAt: { 
            type: Date, 
            default: null 
        },
    },
    { timestamps: true }
);

contactSchema.pre('validate', async function () {
    if (this.isNew && !this.contactId) {
        this.contactId = await getNextContactId();
    }
});

contactSchema.index({ createdAt: -1 });
contactSchema.index({ email: 1, type: 1, createdAt: -1 });

export default mongoose.model('Contact', contactSchema);