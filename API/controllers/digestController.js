
import Vehicle from '../models/vehicleModelSchema.js';
import Blog from '../models/blogModelSchema.js';
import Subscriber from '../models/subscriberModelSchema.js';
import DigestLog from '../models/digestLogModelSchema.js';
import sendEmail from '../utils/sendEmail.js';

const SUBJECT = 'This week on BidDrive';
const ENDING_SOON_HOURS = 48;
const MAX_ENDING_SOON = 4;

const MAX_RECIPIENTS = 80;
const SEND_GAP_MS = 600;
const BLOG_PATH = '/blog';
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const siteUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const pretty = (v) => String(v || '').replace(/[_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const uaeDay = (d) => new Date(d.getTime() + 4 * 3600 * 1000).toISOString().slice(0, 10);
const uaeDateTime = (d) => new Date(d).toLocaleString('en-GB', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' });
const audience = { status: 'active', confirmedAt: { $ne: null } };

const collectContent = async () => {
    const now = new Date();
    const last = await DigestLog.findOne({ sent: { $gt: 0 } }).sort({ startedAt: -1 }).lean();
    const since = last?.startedAt || new Date(now.getTime() - 7 * 24 * 3600 * 1000);

    const [auctions, blogs] = await Promise.all([
        Vehicle.find({
            adminStatus: 'approved',
            $and: [
                {
                    $or: [
                        { auctionStatus: 'live', auctionEndDateTime: { $gt: now } },
                        { auctionStatus: 'upcoming', auctionStartDateTime: { $gt: now } },
                    ]
                },
                // approve hone ka time; na ho to listing banne ka
                { $or: [{ reviewedAt: { $gt: since } }, { reviewedAt: null, createdAt: { $gt: since } }] },
            ],
        })
            .select('make model year priceType startingBidPrice buyNowPrice auctionStatus auctionStartDateTime auctionEndDateTime images')
            .sort({ auctionStatus: 1, auctionStartDateTime: 1 })
            .limit(6)
            .lean(),
        Blog.find({ status: 'published', publishedAt: { $gt: since, $lte: now } })
            .select('title slug excerpt')
            .sort({ publishedAt: -1 })
            .limit(3)
            .lean(),
    ]);

    const endingSoon = await Vehicle.find({
        adminStatus: 'approved',
        auctionStatus: 'live',
        auctionEndDateTime: { $gt: now, $lte: new Date(now.getTime() + ENDING_SOON_HOURS * 3600 * 1000) },
        _id: { $nin: auctions.map((a) => a._id) },
    })
        .select('make model year priceType startingBidPrice buyNowPrice auctionStatus auctionStartDateTime auctionEndDateTime images')
        .sort({ auctionEndDateTime: 1 })
        .limit(MAX_ENDING_SOON)
        .lean();

    return { auctions, blogs, endingSoon, since };
};

const auctionRow = (v) => {
    const live = v.auctionStatus === 'live';
    const link = `${siteUrl()}/${live ? 'live' : 'upcoming'}-auction-detail/${v._id}`;
    const fixed = v.priceType === 'fixed_price';
    const price = fixed ? v.buyNowPrice : v.startingBidPrice;
    const image = v.images?.[0]?.url;
    return `
    <tr>
        <td style="padding:10px 12px 10px 0;width:110px">
            ${image ? `<img src="${esc(image)}" width="100" alt="" style="border-radius:8px;display:block">` : ''}
        </td>
        <td style="padding:10px 0;font-size:14px;color:#0B1E3D">
            <a href="${esc(link)}" style="color:#0B1E3D;font-weight:700">${esc(`${v.year} ${pretty(v.make)} ${pretty(v.model)}`)}</a><br>
            ${price ? `${fixed ? 'Buy Now' : 'Starting bid'}: AED ${esc(Number(price).toLocaleString('en-US'))}<br>` : ''}
            <span style="color:#64748b">${live ? 'Ends' : 'Starts'}: ${esc(uaeDateTime(live ? v.auctionEndDateTime : v.auctionStartDateTime))} (UAE)</span>
        </td>
    </tr>`;
};

const buildHtml = ({ auctions, blogs, endingSoon }, token) => `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:16px">
    <h2 style="color:#0B1E3D">BidDrive weekly update</h2>
    ${endingSoon.length ? `<h3 style="color:#D97706">Ending soon</h3><table style="width:100%;border-collapse:collapse">${endingSoon.map(auctionRow).join('')}</table>` : ''}
    ${auctions.length ? `<h3 style="color:#D97706">New auctions</h3><table style="width:100%;border-collapse:collapse">${auctions.map(auctionRow).join('')}</table>` : ''}
    ${blogs.length ? `<h3 style="color:#D97706">From our blog</h3>${blogs.map((b) => `
        <p style="font-size:14px">
            <a href="${esc(`${siteUrl()}${BLOG_PATH}/${b.slug}`)}" style="color:#0B1E3D;font-weight:700">${esc(b.title)}</a><br>
            <span style="color:#64748b">${esc(b.excerpt)}</span>
        </p>`).join('')}` : ''}
    <p style="font-size:12px;color:#64748b;margin-top:24px">
        You get this because you subscribed to BidDrive alerts.
        <a href="${siteUrl()}/unsubscribe/${token}">Unsubscribe</a>
    </p>
</div>`;

const fail = (res, err, label) => {
    console.error(`${label} error:`, err);
    return res.status(500).json({ success: false, message: 'Server Error Occured' });
};

// ================================================= ADMIN

// digext preview
export const previewDigest = async (req, res) => {
    try {
        const content = await collectContent();

        const [recipients, today] = await Promise.all([
            Subscriber.countDocuments(audience),
            DigestLog.findOne({ day: uaeDay(new Date()) }).lean(),
        ]);

        return res.status(200).json({
            success: true,
            data: {
                subject: SUBJECT,
                html: buildHtml(content, '0'.repeat(64)),
                auctions: content.auctions.length,
                endingSoon: content.endingSoon.length,
                blogs: content.blogs.length,
                since: content.since,
                recipients,
                maxRecipients: MAX_RECIPIENTS,
                today: today ? { sent: today.sent, failed: today.failed, finished: !!today.finishedAt } : null,
            },
        });
    } catch (err) {
        return fail(res, err, 'previewDigest');
    }
};

// digest test
export const sendTestDigest = async (req, res) => {
    try {
        const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        if (!EMAIL_RX.test(email)) return res.status(400).json({
            success: false,
            message: 'Enter a valid test email'
        });

        const content = await collectContent();
        if (!content.auctions.length && !content.blogs.length && !content.endingSoon.length) {
            return res.status(400).json({
                success: false,
                message: 'Nothing new to send'
            });
        }
        try {
            await sendEmail(email, `[TEST] ${SUBJECT}`, buildHtml(content, '0'.repeat(64)));
        } catch {
            return res.status(502).json({
                success: false,
                message: 'Test email could not be sent'
            });
        }
        return res.status(200).json({
            success: true,
            message: 'Test email sent'
        });
    } catch (err) {
        return fail(res, err, 'sendTestDigest');
    }
};

const deliver = async (log, content, subscribers) => {
    let sent = 0;
    let failed = 0;
    for (const s of subscribers) {
        try {
            await sendEmail(s.email, SUBJECT, buildHtml(content, s.token));
            sent += 1;
        } catch {
            failed += 1;
        }
        await DigestLog.updateOne({ _id: log._id }, { $set: { sent, failed } });
        await new Promise((r) => setTimeout(r, SEND_GAP_MS));
    }
    // ek bhi nahi gaya to aaj dobara try ho sake
    if (!sent) await DigestLog.deleteOne({ _id: log._id });
    else await DigestLog.updateOne({ _id: log._id }, { $set: { finishedAt: new Date() } });
    console.log(`[digest] sent=${sent} failed=${failed}`);
};

// send digest
export const sendDigest = async (req, res) => {
    try {
        const content = await collectContent();

        if (!content.auctions.length && !content.blogs.length && !content.endingSoon.length) {
            return res.status(400).json({
                success: false,
                message: 'Nothing new to send'
            });
        }
        const subscribers = await Subscriber.find(audience).select('email token').lean();
        if (!subscribers.length) return res.status(400).json({
            success: false,
            message: 'No confirmed subscribers'
        });
        if (subscribers.length > MAX_RECIPIENTS) {
            return res.status(400).json({
                success: false,
                message: `Too many subscribers for the free email plan (limit ${MAX_RECIPIENTS})`
            });
        }

        const now = new Date();
        let log;
        try {
            log = await DigestLog.create({ day: uaeDay(now), startedAt: now });
        } catch (err) {
            if (err?.code !== 11000) throw err;
            return res.status(409).json({
                success: false,
                message: 'A digest was already sent today'
            });
        }

        // don't stop request, send in background
        deliver(log, content, subscribers).catch((err) => console.error('[digest] deliver error:', err));
        return res.status(202).json({
            success: true,
            message: `Sending to ${subscribers.length} subscribers`
        });
    } catch (err) {
        return fail(res, err, 'sendDigest');
    }
};