
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import authMiddleware from '../middlewares/authMiddleware.js';
import { 
    getSubscribers, exportSubscribers, 
    subscribe, unsubscribe, confirmSubscription, 
} from '../controllers/subscriberController.js';

import { 
    previewDigest, sendTestDigest, sendDigest 
} from '../controllers/digestController.js';

const router = express.Router();

const limiter = (limit) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({
        success: false,
        message: 'Too many attempts. Please try again in a few minutes.',
    }),
});

// ================================================= ADMIN

// -------------------- subscriber
router.get('/subscribers', authMiddleware(['admin']), getSubscribers);
router.get('/export', authMiddleware(['admin']), exportSubscribers);

// -------------------- digest
router.get('/digest-preview', authMiddleware(['admin']), previewDigest);
router.post('/digest-test', authMiddleware(['admin']), sendTestDigest);
router.post('/digest-send', authMiddleware(['admin']), sendDigest);

// ================================================= PUBLIC

router.post('/subscribe', limiter(5), subscribe);
router.post('/unsubscribe/:token', limiter(20), unsubscribe);
router.post('/confirm/:token', limiter(20), confirmSubscription);

export default router;