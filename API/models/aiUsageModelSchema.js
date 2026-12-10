
import mongoose from 'mongoose';

const aiUsageSchema = new mongoose.Schema(
    {
        // vehicle-description | dispute-summary | vehicle-review
        feature: {
            type: String,
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId
        },

        role: {
            type: String
        },

        status: {
            type: String,
            enum: ['ok', 'cached', 'error'],
            required: true
        },

        // if error then AIError.code
        code: {
            type: String
        },

        tokens: {
            type: Number,
            default: 0
        },
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false
        }
    }
);

aiUsageSchema.index({ feature: 1, createdAt: -1 });
aiUsageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export default mongoose.model('AiUsage', aiUsageSchema);