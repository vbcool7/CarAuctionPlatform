
import crypto from 'crypto';
import Subscriber from '../models/subscriberModelSchema.js';
import sendEmail from '../utils/sendEmail.js';

// ================================================= ADMIN

const STATUSES = ['pending', 'active', 'unsubscribed'];
const escRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Excel =, +, -, @ se shuru hone wale cell ko formula samajhta hai
const csvCell = (value) => {
    let s = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
};

// get subscribers
export const getSubscribers = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

        const { status } = req.query;
        const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';

        const filter = {};
        if (STATUSES.includes(status)) filter.status = status;
        if (search) filter.email = new RegExp(escRx(search), 'i');

        const [rows, total, active, unsubscribed, pending] = await Promise.all([
            Subscriber.find(filter)
                .select('email status createdAt unsubscribedAt')
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Subscriber.countDocuments(filter),
            Subscriber.countDocuments({ status: 'active' }),
            Subscriber.countDocuments({ status: 'unsubscribed' }),
            Subscriber.countDocuments({ status: 'pending' }),
        ]);

        return res.status(200).json({
            success: true,
            subscribers: rows,
            stats: { active, unsubscribed, pending },
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (err) {
        console.error('getSubscribers error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server Error Occured'
        });
    }
};

// export subscribers
export const exportSubscribers = async (req, res) => {
    try {
        const rows = await Subscriber.find({ status: 'active' })
            .select('email createdAt')
            .sort({ createdAt: -1 })
            .lean();

        const lines = [
            ['Email', 'Subscribed On'],
            ...rows.map((r) => [r.email, r.createdAt?.toISOString().slice(0, 10)]),
        ].map((line) => line.map(csvCell).join(','));

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="subscribers.csv"');
        res.setHeader('Cache-Control', 'no-store');

        return res.status(200).send(lines.join('\r\n'));
    } catch (err) {
        console.error('exportSubscribers error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server Error Occured'
        });
    }
};

// ================================================= PUBLIC 

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUBSCRIBED_MSG = 'Please check your email to confirm your subscription.';
const RESEND_GAP_MS = 10 * 60 * 1000;

const siteUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');

const confirmMail = (token) => `
    <h2>Confirm your subscription</h2>
    <p>Click below to start receiving BidDrive auction alerts.</p>
    <p><a href="${siteUrl()}/confirm-subscription/${token}">Confirm subscription</a></p>
    <p style="font-size:12px;color:#64748b">
        If you did not ask for this, ignore this email, or
        <a href="${siteUrl()}/unsubscribe/${token}">unsubscribe</a>.
    </p>`;

// subscribe
export const subscribe = async (req, res) => {
    try {
        const raw = req.body?.email;
        const email = typeof raw === 'string' ? raw.trim().toLowerCase() : '';

        if (email.length > 254 || !EMAIL_RX.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address'
            });
        }

        let sub = null;
        try {
            sub = await Subscriber.findOneAndUpdate(
                {
                    email,
                    $nor: [{ status: 'active', confirmedAt: { $ne: null } }],
                    $or: [{ confirmSentAt: null }, { confirmSentAt: { $lt: new Date(Date.now() - RESEND_GAP_MS) } }],
                },
                {
                    $set: { status: 'pending', confirmedAt: null, unsubscribedAt: null, confirmSentAt: new Date() },
                    $setOnInsert: { token: crypto.randomBytes(32).toString('hex') },
                },
                { upsert: true, returnDocument: 'after' },
            );
        } catch (err) {
            if (err?.code !== 11000 || !err?.keyPattern?.email) throw err;
        }

        if (sub) {
            try {
                await sendEmail(sub.email, 'Confirm your BidDrive subscription', confirmMail(sub.token));
            } catch {
                await Subscriber.updateOne({ _id: sub._id }, { $set: { confirmSentAt: null } });
                return res.status(502).json({
                    success: false,
                    message: 'Could not send the email. Please try again later.'
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: SUBSCRIBED_MSG
        });
    } catch (err) {
        console.error('subscribe error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server Error Occured'
        });
    }
};

const findByToken = async (req) => {
    const token = String(req.params.token || '');
    return /^[a-f0-9]{64}$/.test(token) ? Subscriber.findOne({ token }) : null;
};

// subscription confirm
export const confirmSubscription = async (req, res) => {
    try {
        const sub = await findByToken(req);

        if (!sub || sub.status === 'unsubscribed') {
            return res.status(404).json({ 
                success: false, 
                message: 'Invalid or expired confirmation link' 
            });
        }

        if (sub.status !== 'active' || !sub.confirmedAt) {
            sub.status = 'active';
            sub.confirmedAt = new Date();
            await sub.save();
        }

        return res.status(200).json({ 
            success: true, 
            message: 'Your subscription is confirmed' 
        });
    } catch (err) {
        console.error('confirmSubscription error:', err);
        return res.status(500).json({ 
            success: false, 
            message: 'Server Error Occured' 
        });
    }
};

// unsubscribe
export const unsubscribe = async (req, res) => {
    try {
        const sub = await findByToken(req);

        if (!sub) return res.status(404).json({ 
            success: false, 
            message: 'Invalid unsubscribe link' 
        });

        if (sub.status !== 'unsubscribed') {
            sub.status = 'unsubscribed';
            sub.unsubscribedAt = new Date();
            sub.confirmSentAt = null;         // instant mail on again subscription 
            await sub.save();
        }

        return res.status(200).json({ 
            success: true, 
            message: 'You have been unsubscribed' 
        });
    } catch (err) {
        console.error('unsubscribe error:', err);
        return res.status(500).json({ 
            success: false, 
            message: 'Server Error Occured' 
        });
    }
};