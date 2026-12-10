
import AiUsage from '../models/aiUsageModelSchema.js';

// Never throws an error: the AI feature continues working even if usage logging fails.
export const logAiUsage = (req, feature, { status = 'ok', tokens = 0, err = null } = {}) => {
    AiUsage.create({
        feature,
        userId: req.user?.id || req.user?._id || undefined,
        role: req.user?.role,
        status,
        code: err ? (err.code || 'UNEXPECTED') : undefined,
        tokens,
    }).catch((e) => console.error('[ai] usage log failed:', e.message));
};