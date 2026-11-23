
import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import requirePermission from '../middlewares/requirePermission.js';
import { contactLimiter, sellCarLimiter } from '../middlewares/rateLimiter.js';
import verifyTurnstile from '../middlewares/verifyTurnstile.js';
import {
    createContact, createSellInquiry,
    getAllContacts, updateContact,
} from '../controllers/contactController.js';

const router = express.Router();

// =============================================== ADMIN

router.get('/contacts', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), getAllContacts);
router.patch('/update-contact/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), updateContact);

// =============================================== PUBLIC

router.post('/create-contact', contactLimiter, verifyTurnstile, createContact);
router.post('/create-sell-inquiry', sellCarLimiter, verifyTurnstile, createSellInquiry);

export default router;