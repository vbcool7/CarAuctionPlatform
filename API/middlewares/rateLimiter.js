
import rateLimit from 'express-rate-limit';

const make = () => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again after 15 minutes.' },
});

export const contactLimiter = make();
export const sellCarLimiter = make();