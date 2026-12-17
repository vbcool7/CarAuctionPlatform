
import mongoose from 'mongoose';

const notMotorcycle = function () { return this.vehicleType !== 'motorcycle'; };

const vehicleSchema = new mongoose.Schema(
    {
        sellerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Seller',
            required: true
        },

        listingId: { type: String, unique: true },

        // ============ 1st-step
        vehicleType: {
            type: String,
            enum: [
                'sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'wagon', 'pickup_truck', 'van', 'minivan',
                'sports_car', 'luxury_car', 'electric_vehicle', 'motorcycle'
            ],
            required: true
        },
        vin: { type: String, required: true, uppercase: true, trim: true },
        make: { type: String, required: true },
        model: { type: String, required: true },
        year: { type: Number, required: true },
        trim: { type: String, },
        bodyType: {
            type: String,
            enum: [
                'sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'wagon', 'pickup_truck', 'van', 'minivan', 
                'roadster', 'crossover', 'motorcycle'
            ],
            required: true
        },
        mileage: { type: Number, required: true },
        transmission: {
            type: String,
            enum: ['automatic', 'manual', 'cvt', 'semi_automatic'],
            required: true
        },
        fuelType: {
            type: String,
            enum: ['petrol', 'diesel', 'electric', 'hybrid', 'plug_in_hybrid', 'cng', 'lpg'],
            required: true
        },
        drivetrain: {
            type: String,
            enum: ['fwd', 'rwd', 'awd', '4wd'],
            required: notMotorcycle
        },
        exteriorColor: {
            type: String,
            enum: [
                'black', 'white', 'silver', 'grey', 'red', 'blue', 'green', 'brown', 'gold', 'beige', 'orange', 'yellow', 'purple',
                'charcoal', 'navy', 'maroon', 'burgundy', 'bronze', 'champagne', 'cream', 'pearl_white', 'metallic_grey', 'matte_black',
                'other'
            ],
            required: true
        },
        interiorColor: {
            type: String,
            enum: [
                'black', 'white', 'grey', 'beige', 'brown', 'tan', 'red', 'blue', 'cream', 'burgundy', 'camel', 
                'ivory', 'charcoal', 'two_tone', 'other'
            ],
            required: notMotorcycle
        },
        vehicleDescription: { type: String, required: true, trim: true, maxlength: 2000 },
        country: {
            type: String,
            enum: ['united_arab_emirates'],
            required: true
        },
        emirate: {
            type: String,
            enum: ['abu_dhabi', 'dubai', 'sharjah', 'ajman', 'umm_al_quwain', 'ras_al_khaimah', 'fujairah'],
            required: true
        },
        city: { type: String, required: true },
        zipCode: { type: String },
        titleStatus: {
            type: String,
            enum: ['clean', 'salvage', 'rebuilt'],
            required: true
        },
        accidentHistory: {
            type: String,
            enum: ["yes", "no", "not_sure"],
            required: true,
        },

        // ============ 2nd-step
        overallCondition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor'],
            required: true
        },
        mechanicalCondition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor'],
            required: true
        },
        interiorCondition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor'],
            required: notMotorcycle 
        },
        exteriorCondition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor'],
            required: true
        },
        doors: {
            type: String,
            enum: ['2', '3', '4', '5'],
            required: notMotorcycle
        },
        seats: {
            type: String,
            enum: ['2', '3', '4', '5', '6', '7', '8', '9'],
            required: notMotorcycle
        },
        engineSize: { type: String, required: true },
        cylinders: { type: String },
        keyType: {
            type: String,
            enum: ['standard', 'remote', 'smart_key', 'keyless_entry', 'keyless_start'],
        },
        additionalFeatures: { type: String },
        numberOfKeys: { type: Number },
        repainted: {
            type: String,
            enum: ["yes", "no", "not_sure"]
        },
        smokeOdor: {
            type: String,
            enum: ["yes", "no", "not_sure"]
        },
        petFriendly: {
            type: String,
            enum: ["yes", "no", "not_sure"]
        },
        paintType: {
            type: String,
            enum: ["factory_original", "repainted"]
        },
        glassCondition: {
            type: String,
            enum: ["no_cracks", "minor_cracks", "major_cracks"]
        },
        tiresCondition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'needs_replacement'],
        },
        tireBrand: { type: String },
        tireSize: { type: String },
        seatMaterial: {
            type: String,
            enum: ['fabric', 'leather', 'synthetic_leather', 'suede', 'alcantara', 'vinyl'],
        },
        sunroof: {
            type: String,
            enum: ["yes", "no", "panoramic"]
        },
        acHeater: { type: String },
        audioSystem: { type: String },
        navigation: {
            type: String,
            enum: ["yes", "no", "built_in"]
        },
        powerWindows: {
            type: String,
            enum: ["yes", "no"]
        },
        powerLocks: {
            type: String,
            enum: ["yes", "no"]
        },
        additionalNotes: { type: String },

        // ============ 3rd-step
        images: {
            type: [{ url: String, publicId: String, resourceType: { type: String, default: 'image' } }],
            default: []
        },

        // ============ 4th-step
        documents: [{
            url: { type: String, required: true },
            publicId: { type: String, required: true },
            resourceType: { type: String, default: 'raw' },
            name: { type: String, required: true }
        }],

        // ============ 5th-step
        priceType: {
            type: String,
            enum: ["fixed_price", "reserve_price"]
        },
        startingBidPrice: {
            type: Number,
            required: function () { return this.priceType === 'reserve_price'; }
        },
        buyNowPrice: {
            type: Number,
            required: function () { return this.priceType === 'fixed_price'; }
        },
        reservePrice: {
            type: Number,
            required: function () { return this.priceType === 'reserve_price'; }
        },
        auctionType: {
            type: String,
            enum: ["live", "timed"]
        },
        auctionStartDate: { type: Date },
        auctionStartTime: { type: String },
        auctionStartDateTime: { type: Date },

        auctionDuration: { type: String, enum: ["1_day", "3_days", "5_days", "7_days", "14_days", "21_days", "30_days", "60_days"] },

        antiSnipingWindow: { type: Number, default: 2 },
        antiSnipingExtension: { type: Number, default: 2 },
        extensionCount: { type: Number, default: 0 },

        vinDecoded: { type: Boolean, default: false },

        auctionEndDateTime: { type: Date },

        allowBiddersToSave: { type: Boolean, default: false },
        shareOnSocialMedia: { type: Boolean, default: false },
        featuredListing: { type: Boolean, default: false },
        autoRelist: { type: Boolean, default: false },

        currentBid: { type: Number, default: null },
        views: { type: Number, default: 0 },

        adminStatus: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        auctionStatus: {
            type: String,
            enum: ['draft', 'upcoming', 'live', 'sold', 'unsold', 'reserve-not-met', 'canceled', 'pending_payment'],
            default: 'draft',
        },
        rejectionReason: { type: String },
        reviewedAt: { type: Date },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Admin'
        },

        // if auct cancelled by admin/seller
        canceledBy: {
            type: String,
            enum: ['seller', 'admin', 'auctionManager', null],
            default: null,
        },
        cancellationReason: {
            type: String,
            default: null,
        },
        statusAtCancellation: {
            type: String,
            enum: ['upcoming', 'live'],
            default: null
        },
        canceledByUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Admin',
            default: null
        },
        canceledAt: {
            type: Date,
            default: null
        },
        soldOn: {
            type: Date,
            default: null
        },

        // reschedule / relist
        relistCount: { type: Number, default: 0 },

        scheduleHistory: {
            type: [{
                _id: false,
                at: { type: Date, default: Date.now },
                byRole: { type: String },
                byId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
                mode: { type: String, enum: ['rescheduled', 'relisted'] },
                fromStatus: { type: String },
                prevStartDateTime: { type: Date },
                prevEndDateTime: { type: Date },
                newStartDateTime: { type: Date },
                newEndDateTime: { type: Date },
                reason: { type: String },
            }],
            default: [],
            select: false,
        },

        // edit vehicle
        editHistory: {
            type: [{
                _id: false,
                at: { type: Date, default: Date.now },
                byRole: { type: String },
                byId: { type: mongoose.Schema.Types.ObjectId, },
                changes: [{
                    _id: false,
                    field: { type: String },
                    from: { type: mongoose.Schema.Types.Mixed },
                    to: { type: mongoose.Schema.Types.Mixed },
                }],
            }],
            default: [],
            select: false,
        },
    },
    { timestamps: true }
);

// calculate auction time
export const DURATION_MS = {
    '1_day': 1 * 24 * 60 * 60 * 1000,
    '3_days': 3 * 24 * 60 * 60 * 1000,
    '5_days': 5 * 24 * 60 * 60 * 1000,
    '7_days': 7 * 24 * 60 * 60 * 1000,
    '14_days': 14 * 24 * 60 * 60 * 1000,
    '21_days': 21 * 24 * 60 * 60 * 1000,
    '30_days': 30 * 24 * 60 * 60 * 1000,
    '60_days': 60 * 24 * 60 * 60 * 1000,
};

export const UAE_UTC_OFFSET_HOURS = 4; // HARDCODED — UAE-only platform. Revisit if/when multi-country expansion happens (see `country` field comment).

export const parseTime12h = (timeStr) => {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
    if (!match) return null;

    let [, hours, minutes, meridiem] = match;
    hours = parseInt(hours, 10);
    minutes = parseInt(minutes, 10);
    meridiem = meridiem.toUpperCase();

    if (hours === 12) hours = 0;
    if (meridiem === 'PM') hours += 12;

    return { hours, minutes };
}

vehicleSchema.pre('save', function () {
    if (this.isModified('auctionStartDate') ||
        this.isModified('auctionStartTime') ||
        this.isModified('auctionDuration')) {

        if (!this.auctionStartDate || !this.auctionStartTime || !this.auctionDuration) {
            throw new Error('auctionStartDate, auctionStartTime, and auctionDuration are required to compute auctionEndDateTime');
        }

        const durationMs = DURATION_MS[this.auctionDuration];
        if (!durationMs) {
            throw new Error(`Invalid auctionDuration: ${this.auctionDuration}`);
        }

        const parsed = parseTime12h(this.auctionStartTime);
        if (!parsed) {
            throw new Error(`Invalid auctionStartTime format: ${this.auctionStartTime}`);
        }

        const startDateTime = new Date(this.auctionStartDate);
        startDateTime.setUTCHours(
            parsed.hours - UAE_UTC_OFFSET_HOURS,
            parsed.minutes,
            0,
            0
        );

        this.auctionStartDateTime = startDateTime;
        this.auctionEndDateTime = new Date(startDateTime.getTime() + durationMs);
    }
    // no next() call needed — sync function, Mongoose 7+ handles completion automatically
});

export default mongoose.model('Vehicle', vehicleSchema);