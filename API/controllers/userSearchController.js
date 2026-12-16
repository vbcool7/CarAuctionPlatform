
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import Vehicle from '../models/vehicleModelSchema.js';
import Order from '../models/orderModelSchema.js';
import Payout from '../models/payoutModelSchema.js';
import Dispute from '../models/disputeModelSchema.js';

const SELLER_FIELD = 'sellerId';   // Vehicle me seller ka field, verify karna
const MIN_Q = 2;
const MAX_Q = 50;
const PER_GROUP = 4;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const escRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rx = (s) => new RegExp(escRx(s), 'i');
const pretty = (v) => String(v || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const aed = (n) => (n != null ? `AED ${Number(n).toLocaleString('en-US')}` : null);
const join = (...parts) => parts.filter(Boolean).join(' · ');
const vTitle = (v) => `${v?.year || ''} ${pretty(v?.make)} ${pretty(v?.model)}`.trim();

const tokenMatch = (q, fields, numericField = null) => q.split(' ').slice(0, 4).map((t) => {
    const r = rx(t);
    const or = fields.map((f) => ({ [f]: r }));
    if (numericField && /^\d{4}$/.test(t)) or.push({ [numericField]: Number(t) });
    return { $or: or };
});

export const userSearchLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => (req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
    handler: (req, res) => res.status(429).json({ success: false, message: 'Too many searches, slow down.' }),
});

// orders jinme field (buyerId / sellerId) = me, query listing / order id / make / model se match
const findMyOrders = async (field, q, me, extra = {}) => {
    const r = rx(q);
    const vehicleIds = await Vehicle.find({ $and: tokenMatch(q, ['listingId', 'make', 'model'], 'year') }).distinct('_id');
    return Order.find({
        [field]: me,
        ...extra,
        $or: [{ orderId: r }, { listingId: r }, { vehicleId: { $in: vehicleIds } }],
    })
        .select('orderId listingId status amount vehicleId')
        .populate('vehicleId', 'make model year')
        .sort({ createdAt: -1 })
        .limit(PER_GROUP)
        .lean();
};

const disputeGroup = {
    key: 'disputes', label: 'My Disputes',
    run: async (q, me) => {
        const r = rx(q);
        const ds = await Dispute.find({
            $and: [
                { $or: [{ 'raisedBy.id': me }, { 'against.id': me }] },
                { $or: [{ disputeId: r }, { orderNumber: r }, { listingId: r }, { vehicleTitle: r }] },
            ],
        })
            .select('disputeId orderNumber vehicleTitle categoryName status')
            .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
        return ds.map((d) => ({
            id: String(d._id),
            page: 'disputes-detail',
            title: d.disputeId,
            subtitle: join(d.orderNumber, d.categoryName),
            badge: pretty(d.status),
        }));
    },
};

// ================= BUYER
const BUYER_GROUPS = [
    {
        key: 'auctions', label: 'Auctions',
        run: async (q) => {
            const vehicles = await Vehicle.find({
                adminStatus: 'approved',
                auctionStatus: { $in: ['live', 'upcoming'] },
                $and: tokenMatch(q, ['listingId', 'make', 'model'], 'year'),
            })
                .select('listingId make model year auctionStatus')
                .sort({ auctionStatus: 1, createdAt: -1 })
                .limit(PER_GROUP).lean();
            return vehicles.map((v) => ({
                id: String(v._id),
                page: 'browse-auctions-detail',
                title: vTitle(v),
                make: v.make,
                subtitle: v.listingId || null,
                badge: pretty(v.auctionStatus),
            }));
        },
    },
    {
        key: 'orders', label: 'My Orders',
        run: async (q, me) => {
            const orders = await findMyOrders('buyerId', q, me);
            return orders
                .filter((o) => o.vehicleId?._id)
                .map((o) => ({
                    id: String(o.vehicleId._id),      // won-auctions-detail vehicleId leta hai
                    page: 'won-auctions-detail',
                    title: vTitle(o.vehicleId),
                    make: o.vehicleId.make,
                    subtitle: join(o.orderId, aed(o.amount)),
                    badge: pretty(o.status),
                }));
        },
    },
    disputeGroup,
];

// ================= SELLER
const SELLER_GROUPS = [
    {
        key: 'listings', label: 'My Listings',
        run: async (q, me) => {
            const vehicles = await Vehicle.find({
                [SELLER_FIELD]: me,
                $and: tokenMatch(q, ['listingId', 'vin', 'make', 'model'], 'year'),
            })
                .select('listingId make model year auctionStatus adminStatus')
                .sort({ createdAt: -1 }).limit(PER_GROUP).lean();
            return vehicles.map((v) => ({
                id: String(v._id),
                page: 'my-vehicles-detail',
                title: vTitle(v),
                make: v.make,
                subtitle: v.listingId || null,
                badge: v.adminStatus === 'approved' ? pretty(v.auctionStatus) : pretty(v.adminStatus),
            }));
        },
    },
    {
        key: 'sales', label: 'My Sales',
        run: async (q, me) => {
            const orders = await findMyOrders('sellerId', q, me);
            return orders.map((o) => ({
                id: String(o._id),                     // frontend me tay hoga salesId kya hai
                vehicleId: o.vehicleId?._id ? String(o.vehicleId._id) : null,
                page: 'sales-history-detail',
                title: vTitle(o.vehicleId) || o.listingId,
                make: o.vehicleId?.make,
                subtitle: join(o.orderId, aed(o.amount)),
                badge: pretty(o.status),
            }));
        },
    },
    {
        key: 'payouts', label: 'My Payouts',
        run: async (q, me) => {
            const r = rx(q);
            const orderIds = await Order.find({ sellerId: me }).distinct('_id');
            if (!orderIds.length) return [];
            const payouts = await Payout.find({
                orderId: { $in: orderIds },
                $or: [{ payoutId: r }, { listingId: r }, { transferReference: r }],
            })
                .select('payoutId listingId status netAmount orderId')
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
    disputeGroup,
];

const makeHandler = (groups, label) => async (req, res) => {
    try {
        const q = clean(req.query.q).replace(/\s+/g, ' ');
        if (q.length < MIN_Q || q.length > MAX_Q) {
            return res.status(400).json({ success: false, message: `Search must be ${MIN_Q}-${MAX_Q} characters` });
        }
        const me = req.user.id;
        const results = await Promise.all(groups.map((g) => g.run(q, me)));
        const out = groups
            .map((g, i) => ({ key: g.key, label: g.label, results: results[i] }))
            .filter((g) => g.results.length > 0);
        return res.status(200).json({ success: true, query: q, groups: out });
    } catch (err) {
        console.error(`${label} error:`, err);
        return res.status(500).json({ success: false, message: 'Server Error Occured' });
    }
};

export const buyerSearch = makeHandler(BUYER_GROUPS, 'buyerSearch');
export const sellerSearch = makeHandler(SELLER_GROUPS, 'sellerSearch');