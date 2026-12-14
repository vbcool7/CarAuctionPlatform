
import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import requirePermission from '../middlewares/requirePermission.js';
import {rateLimit, ipKeyGenerator} from 'express-rate-limit';
import { 
    generateVehicleDescription, generateDisputeSummary, reviewVehicleWithAI, getAiUsageStats, suggestDisputeCategory, vehicleChat,
    draftTicketReply, searchFilters, helpChat, compareVehicles
} from '../controllers/aiController.js';

const router = express.Router();

// each seller: 10 AI requests in 15 minute 
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // limit on user id if find, otherwise on IP
    keyGenerator: (req) => {
        const userId = req.user?._id || req.user?.id;
        return userId ? `user:${userId}` : ipKeyGenerator(req.ip);
    },
    handler: (req, res) => res.status(429).json({
        success: false,
        message: 'Too many AI requests. Please try again in a few minutes.',
        code: 'AI_RATE_LIMIT',
    }),
});

const chatLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 15,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(req.ip),
    handler: (req, res) => res.status(429).json({
        success: false,
        message: 'Too many messages. Please wait a few minutes.',
        code: 'AI_RATE_LIMIT',
    }),
});

const searchLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many searches. Please try again in a few minutes.' },
});

// ============================================= PUBLIC 
router.post('/vehicle-chat/:id', chatLimiter, vehicleChat);
router.post('/search-filters', searchLimiter, searchFilters);
router.post('/help-chat', chatLimiter, helpChat);
router.post('/compare', searchLimiter, compareVehicles);

// ============================================= BUYER + SELLER 
router.post('/dispute-category', authMiddleware(['buyer', 'seller']), aiLimiter, suggestDisputeCategory);

// ============================================= SELLER
router.post('/vehicle-description', authMiddleware(['seller']), aiLimiter, generateVehicleDescription);

// ============================================= ADMIN 
router.post('/vehicle-description-staff', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), aiLimiter, generateVehicleDescription);
router.post('/dispute-summary/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), aiLimiter, generateDisputeSummary);
router.post('/vehicle-review/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), aiLimiter, reviewVehicleWithAI);
router.post('/ticket-reply/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), aiLimiter, draftTicketReply);

router.get('/usage', authMiddleware(['admin']), getAiUsageStats);

export default router;