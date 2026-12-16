
import Admin from '../models/adminModelSchema.js';
import Buyer from '../models/buyerModelSchema.js';
import Seller from '../models/sellerModelSchema.js';
import Vehicle from '../models/vehicleModelSchema.js';
import Payout from '../models/payoutModelSchema.js';
import Order from '../models/orderModelSchema.js';
import Dispute from '../models/disputeModelSchema.js';
import SupportTicket from '../models/supportTicketModelSchema.js';

const MIN_Q = 2;
const MAX_Q = 50;
const PER_GROUP = 4;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const escRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rx = (s) => new RegExp(escRx(s), 'i');
const pretty = (v) =>
    String(v || '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
const aed = (n) => (n != null ? `AED ${Number(n).toLocaleString('en-US')}` : null);
const join = (...parts) => parts.filter(Boolean).join(' · ');

// permission check
const getCan = async (user) => {
    if (user.role === 'admin') return () => true;
    if (user.role !== 'auctionManager') return null;

    const m = await Admin.findById(user.id).select('permissions isActive').lean();

    if (!m || !m.isActive) return null;
    return (key) => m.permissions?.[key] === true;
};

const tokenMatch = (q, fields, numericField = null) => q.split(' ').slice(0, 4).map((t) => {
    const r = rx(t);
    const or = fields.map((f) => ({ [f]: r }));

    if (numericField && /^\d{4}$/.test(t)) or.push({ [numericField]: Number(t) });
    return { $or: or };
});

const COMPLETED_STATUSES = ['sold', 'unsold', 'reserve-not-met', 'pending_payment'];

const vehicleTarget = (v, can) => {
    if (v.adminStatus === 'approved' && can('manageAuctions')) {
        if (v.auctionStatus === 'live') return 'live-auction-detail';
        if (v.auctionStatus === 'upcoming') return 'upcoming-auction-detail';
        if (v.auctionStatus === 'canceled') return 'canceled-auction-detail';
        if (COMPLETED_STATUSES.includes(v.auctionStatus)) return 'completed-auction-detail';
    }
    if (can('manageVehicles')) return 'vehicle-approvals-detail';
    return null;
};

const buyerName = (b) => b.companyName || `${b.firstName || ''} ${b.lastName || ''}`.trim() || b.email || 'Buyer';
const sellerName = (s) => s.businessName || s.fullName || s.email || 'Seller';

const GROUPS = [
    {
        key: 'vehicles', label: 'Vehicles',
        allowed: (can) => can('manageVehicles') || can('manageAuctions'),
        run: async (q, can) => {
            const vehicles = await Vehicle.find({
                $and: tokenMatch(q, ['listingId', 'vin', 'make', 'model'], 'year'),
            })
                .select('listingId make model year auctionStatus adminStatus')
                .sort({ createdAt: -1 })
                .limit(PER_GROUP * 3)
                .lean();

            return vehicles
                .map((v) => ({ v, page: vehicleTarget(v, can) }))
                .filter((x) => x.page)
                .slice(0, PER_GROUP)
                .map(({ v, page }) => ({
                    id: String(v._id),
                    page,
                    title: `${v.year || ''} ${pretty(v.make)} ${pretty(v.model)}`.trim(),
                    make: v.make,
                    subtitle: v.listingId,
                    badge: v.adminStatus === 'approved' ? pretty(v.auctionStatus) : pretty(v.adminStatus),
                }));
        },
    },
    {
        key: 'orders', label: 'Orders & Payments',
        allowed: (can) => can('managePayments'),
        run: async (q) => {
            const r = rx(q);
            const orders = await Order.find({ $or: [{ orderId: r }, { listingId: r }] })
                .select('orderId listingId status amount vehicleId')
                .populate('vehicleId', 'make model year')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return orders.map((o) => ({
                id: String(o._id),
                page: 'all-payments-detail',
                title: o.orderId,
                subtitle: join(
                    o.vehicleId ? `${o.vehicleId.year || ''} ${pretty(o.vehicleId.make)} ${pretty(o.vehicleId.model)}`.trim() : o.listingId,
                    aed(o.amount),
                ),
                badge: pretty(o.status),
            }));
        },
    },
    {
        key: 'payouts', label: 'Payouts',
        allowed: (can) => can('managePayouts'),
        run: async (q) => {
            const r = rx(q);
            const payouts = await Payout.find({ $or: [{ payoutId: r }, { listingId: r }, { transferReference: r }] })
                .select('payoutId listingId status netAmount')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return payouts.map((p) => ({
                id: String(p._id),
                page: 'payouts-detail',
                title: p.payoutId,
                subtitle: join(p.listingId, aed(p.netAmount)),
                badge: pretty(p.status),
            }));
        },
    },
    {
        key: 'disputes', label: 'Disputes',
        allowed: (can) => can('managePayments'),
        run: async (q) => {
            const r = rx(q);
            const disputes = await Dispute.find({ $or: [{ disputeId: r }, { orderNumber: r }, { listingId: r }] })
                .select('disputeId orderNumber vehicleTitle categoryName status')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return disputes.map((d) => ({
                id: String(d._id),
                page: 'all-disputes-detail',
                title: d.disputeId,
                subtitle: join(d.orderNumber, d.categoryName),
                badge: pretty(d.status),
            }));
        },
    },
    {
        key: 'buyers', label: 'Buyers',
        allowed: (can) => can('manageUsers'),
        run: async (q) => {
            const buyers = await Buyer.find({
                $and: tokenMatch(q, ['buyerId', 'firstName', 'lastName', 'companyName', 'email']),
            })
                .select('buyerId firstName lastName companyName email')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return buyers.map((b) => ({
                id: String(b._id), page: 'buyer-detail',
                title: buyerName(b), subtitle: join(b.buyerId, b.email), badge: null,
            }));
        },
    },
    {
        key: 'sellers', label: 'Sellers',
        allowed: (can) => can('manageUsers'),
        run: async (q) => {
            const sellers = await Seller.find({
                $and: tokenMatch(q, ['sellerId', 'fullName', 'businessName', 'email']),
            })
                .select('sellerId fullName businessName email')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return sellers.map((s) => ({
                id: String(s._id), page: 'seller-detail',
                title: sellerName(s), subtitle: join(s.sellerId, s.email), badge: null,
            }));
        },
    },
    {
        key: 'tickets', label: 'Support Tickets',
        allowed: (can) => can('manageLiveChat'),
        run: async (q) => {
            const r = rx(q);
            const tickets = await SupportTicket.find({ $or: [{ supportId: r }, { subject: r }] })
                .select('supportId subject status')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return tickets.map((t) => ({
                id: String(t._id), page: 'all-tickets-detail',
                title: t.supportId, subtitle: t.subject, badge: pretty(t.status),
            }));
        },
    },
];

// global search
export const globalSearch = async(req, res) => {
    try {
        const q = clean(req.query.q).replace(/\s+/g, ' ');

        if(q.length < MIN_Q || q.length > MAX_Q){
            res.status(400).json({
                success: false,
                message: `Search must be ${MIN_Q}-${MAX_Q} characters`
            });
        }

        const can = await getCan(req.user);

        if(!can){
            res.status(400).json({
                success: false,
                message: "Access Denied"
            });
        }

         const allowed = GROUPS.filter((g) => g.allowed(can));
        const results = await Promise.all(allowed.map((g) => g.run(q, can)));

        const groups = allowed
            .map((g, i) => ({ key: g.key, label: g.label, results: results[i] }))
            .filter((g) => g.results.length > 0);

        return res.status(200).json({ 
            success: true, 
            query: q, 
            groups 
        });

    } catch (err) {
        console.error('globalSearch error:', err);
        return res.status(500).json({ 
            success: false, 
            message: 'Server Error Occured' 
        });
    }
};