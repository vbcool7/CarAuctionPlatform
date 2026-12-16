
import express from 'express';
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { upload } from '../middlewares/imageStorage.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import requirePermission from '../middlewares/requirePermission.js';
import {
    adminSignup, login, adminGet, adminLogout,
    addNewBuyer, getAllBuyers, toggleBuyerVerification, getBuyerById, buyerDocVerification, suspendBuyer, reactivateBuyer, getBuyerStats, updateBuyer, getBuyerActivityStats,
    addNewSeller, getAllSellers, toggleSellerVerification, getSellerById, sellerDocVerification, suspendSeller, reactivateSeller, getSellerStats, updateSeller,
    getAllVehicles, getVehiclesBySeller, getSellerListingStats, getVehicleById, reviewVehicle, getVehicleApprovalSummary, getDistinctMakes, adminEditVehicle,
    getAllAuctions, getAuctionDetail, getAllAuctionStats, getUpcomingAuctionsCalendar, getLiveAuctionStats, getUpcomingAuctionStats, getCompletedAuctionStats, getCanceledAuctionStats, rescheduleAuction,
    getAllBids, getBidDetail, getBidStats, getTopBidders,
    addManager, getAllManagers, getManagerById, editManagerPermissions, toggleManagerStatus,
    getAllPayouts, getPayoutById, confirmHandover, markPayoutPaid, rejectPayoutRequest,
    cancelAndRefundOrder, getAllRefunds, getRefundById,
    getAllSales,
    getAllPayments, getPaymentById,
    getAllTransactions, getTransactionById,
    getAllSupportTickets, getSupportTicketById, updateSupportTicketStatus, addSupportTicketReply, getAllSupportCallRequests, getSupportCallRequestById, updateCallRequestStatus,
    adminDashboardStats,
    getReportAnalytics,
} from '../controllers/adminController.js';

import { globalSearch } from '../controllers/adminSearchController.js';

const router = express.Router();

const searchLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => (req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
    handler: (req, res) => res.status(429).json({
        success: false,
        message: 'Too many searches, slow down.'
    }),
});

const identityDocsUpload = upload.fields([
    { name: 'profileImageUrl', maxCount: 1 },
    { name: 'frontImageUrl', maxCount: 1 },
    { name: 'backImageUrl', maxCount: 1 },
    { name: 'selfieImageUrl', maxCount: 1 },
    { name: 'documentUrl', maxCount: 1 },
    { name: 'landlordIdUrl', maxCount: 1 },
]);

const sellerDocsUpload = upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'tradeLicense', maxCount: 1 },
    { name: 'emiratesId', maxCount: 1 },
    { name: 'bankStatement', maxCount: 1 },
    { name: 'vatCertificate', maxCount: 1 },
]);

// ============================ ADMIN
router.post('/admin-signup', upload.single('profilePhoto'), adminSignup);
router.post('/login', login);
router.get('/admin-get', authMiddleware(['admin']), adminGet);
router.post('/admin-logout', adminLogout);

// ============================ MANAGER
router.post('/add-manager', authMiddleware(['admin']), upload.single('profilePhoto'), addManager);
router.get('/all-managers-list', authMiddleware(['admin']), getAllManagers);
router.get('/get-manager/:id', authMiddleware(['admin']), getManagerById);
router.patch('/edit-manager-permissions/:id', authMiddleware(['admin']), editManagerPermissions);
router.patch('/toggle-manager-status/:id', authMiddleware(['admin']), toggleManagerStatus);

// ============================ BUYER
router.post('/add-new-buyer', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), (req, res, next) => {
    identityDocsUpload(req, res, (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    success: false,
                    message: "File size exceeds 10MB limit"
                });
            }
            return res.status(400).json({
                success: false,
                message: err.message || "Invalid file upload"
            });
        }
        next();
    })
}, addNewBuyer);

router.get('/all-buyers-list', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getAllBuyers);
router.patch('/toggle-buyer-verification/:buyerId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), toggleBuyerVerification);
router.get('/get-buyer/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getBuyerById);
router.get('/buyer-activity-stats/:buyerId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getBuyerActivityStats);
router.patch('/buyer-document-verification/:id/:group', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), buyerDocVerification);
router.patch('/suspend-buyer/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), suspendBuyer);
router.patch('/reactivate-buyer/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), reactivateBuyer);
router.get('/buyer-stats', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getBuyerStats);
router.patch('/update-buyer/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'),
    upload.fields([
        { name: 'profileImageUrl', maxCount: 1 }
    ]),
    updateBuyer
);

// ============================ SELLER
router.post('/add-new-seller', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), (req, res, next) => {
    sellerDocsUpload(req, res, (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    success: false,
                    message: "File size exceeds 10MB limit"
                });
            }

            return res.status(400).json({
                success: false,
                message: err.message || "Invalid file upload"
            });
        }

        next();
    });
}, addNewSeller);

router.get('/all-sellers-list', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getAllSellers);
router.patch('/toggle-seller-verification/:sellerId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), toggleSellerVerification);
router.get('/get-seller/:sellerId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getSellerById);
router.patch('/seller-document-verification/:id/:document', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), sellerDocVerification);
router.patch('/suspend-seller/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), suspendSeller);
router.patch('/reactivate-seller/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), reactivateSeller);
router.get('/seller-stats', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'), getSellerStats);
router.patch('/update-seller/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageUsers'),
    upload.fields([
        { name: 'profileImage', maxCount: 1 }
    ]),
    updateSeller
);

// ============================ VEHICLE
router.get('/distinct-makes', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), getDistinctMakes);
router.get('/all-vehicles-list', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), getAllVehicles);
router.get('/get-seller-vehicles/:sellerId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), getVehiclesBySeller);
router.get('/seller-listing-stats/:sellerId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), getSellerListingStats);
router.get('/get-vehicle/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), getVehicleById);
router.patch('/vehicle-review/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), reviewVehicle);
router.get('/vehicle-approval-summary', authMiddleware(['admin', 'auctionManager']), requirePermission('manageVehicles'), getVehicleApprovalSummary);

router.patch('/vehicle-edit/:id', authMiddleware(['admin', 'auctionManager']), requirePermission(['manageVehicles', 'manageAuctions']),
    upload.fields([
        { name: 'images', maxCount: 15 },
        { name: 'documents', maxCount: 5 },
    ]),
    adminEditVehicle
);

// ============================ AUCTION
router.get('/all-auctions', authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getAllAuctions);
router.get('/auction-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getAuctionDetail);
router.get("/all-auction-stats", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getAllAuctionStats);
router.get("/upcoming-auctions-calendar", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getUpcomingAuctionsCalendar);
router.get("/live-auction-stats", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getLiveAuctionStats);
router.get("/upcoming-auction-stats", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getUpcomingAuctionStats);
router.get("/completed-auction-stats", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getCompletedAuctionStats);
router.get("/canceled-auction-stats", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), getCanceledAuctionStats);
router.patch("/reschedule-auction/:id", authMiddleware(['admin', 'auctionManager']), requirePermission('manageAuctions'), rescheduleAuction);

// ============================ BID
router.get('/bids-stats', authMiddleware(['admin', 'auctionManager']), requirePermission('manageBids'), getBidStats);
router.get('/all-bids', authMiddleware(['admin', 'auctionManager']), requirePermission('manageBids'), getAllBids);
router.get('/bid-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageBids'), getBidDetail);
router.get('/top-bidders', authMiddleware(['admin', 'auctionManager']), requirePermission('manageBids'), getTopBidders);

// ============================ PAYOUT
router.get('/get-all-payouts', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayouts'), getAllPayouts);
router.get('/payout-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayouts'), getPayoutById);
router.patch('/confirm-handover/:orderId', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayouts'), confirmHandover);
router.patch('/mark-payout-paid/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayouts'), markPayoutPaid);
router.patch('/reject-payout-request/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayouts'), rejectPayoutRequest);

// ============================ SALES
router.get('/get-all-sales', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getAllSales);

// ============================ REFUND
router.post('/cancel-refund/:id', authMiddleware(['admin']), cancelAndRefundOrder);
router.get('/get-all-refunds', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getAllRefunds);
router.get('/refund-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getRefundById);

// ============================ PAYMENT
router.get('/get-all-payments', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getAllPayments);
router.get('/payment-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getPaymentById);

// ============================ TRANSACTION
router.get('/get-all-transactions', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getAllTransactions);
router.get('/transaction-detail/:key', authMiddleware(['admin', 'auctionManager']), requirePermission('managePayments'), getTransactionById);

// ============================ SUPPORT / CALL REQ
router.get('/get-all-tickets', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), getAllSupportTickets);
router.get('/ticket-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), getSupportTicketById);
router.patch('/update-ticket-status/:supportId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), updateSupportTicketStatus);
router.post('/reply-ticket/:supportId', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), addSupportTicketReply);

router.get('/get-all-call-requests', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), getAllSupportCallRequests);
router.get('/call-request-detail/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), getSupportCallRequestById);
router.patch('/update-call-request-status/:id', authMiddleware(['admin', 'auctionManager']), requirePermission('manageLiveChat'), updateCallRequestStatus);

// ============================ GLOBAL SEARCH
router.get('/global-search', authMiddleware(['admin', 'auctionManager']), searchLimiter, globalSearch);

// ============================ DASHBOARD STATS
router.get('/admin-dashboard-stats', authMiddleware(['admin']), adminDashboardStats);

// ============================ REPORT ANALYTICS
router.get('/report-analytics', authMiddleware(['admin', 'auctionManager']), requirePermission('manageReports'), getReportAnalytics);

export default router;