
import mongoose from "mongoose";

const digestLogSchema = new mongoose.Schema(
    {
        day: {
            type: String,
            required: true,
            unique: true
        },

        startedAt: {
            type: Date,
            required: true
        },

        finishedAt: {
            type: Date,
            default: null
        },

        sent: {
            type: Number,
            default: 0
        },

        failed: {
            type: Number,
            default: 0
        }
    },
    {timestamps: true}
);

export default mongoose.model('DigestLog', digestLogSchema);