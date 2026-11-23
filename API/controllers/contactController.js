
import Contact, { CONTACT_SUBJECTS, CONTACT_STATUSES, CONTACT_TYPES } from '../models/contactModelSchema.js';
import Admin from '../models/adminModelSchema.js';
import { escRx } from '../utils/blogHelper.js';
import { createNotification } from '../services/notificationService.js';

const fail = (res, message, status = 400, errors) =>
    res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const esc = (v) => String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// ---------- validation ----------
const validateBase = (b) => {
    const errors = {};
    const fullName = str(b.fullName);
    const email = str(b.email).toLowerCase();
    const phone = str(b.phone);
    const digits = phone.replace(/\D/g, '');

    if (!fullName) errors.fullName = 'Full name is required';
    else if (fullName.length > 120) errors.fullName = 'Full name is too long';

    if (!email) errors.email = 'Email is required';
    else if (email.length > 254 || !EMAIL_RX.test(email)) errors.email = 'Enter a valid email address';

    if (!phone) errors.phone = 'Phone number is required';
    else if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
        errors.phone = 'Enter a valid phone number';
    }

    if (b.privacyAccepted !== true) errors.privacyAccepted = 'Please accept the Privacy Policy';

    return { errors, clean: { fullName, email, phone } };
};

const validateContact = (b) => {
    const { errors, clean } = validateBase(b);
    const subject = str(b.subject);
    const message = str(b.message);

    if (!CONTACT_SUBJECTS.includes(subject)) errors.subject = 'Please select a subject';
    if (message.length < 10 || message.length > 5000) errors.message = 'Message must be between 10 and 5000 characters';

    return { errors, clean: { ...clean, subject, message } };
};

const validateSellCar = (b) => {
    const { errors, clean } = validateBase(b);
    const make = str(b.make);
    const model = str(b.model);
    const year = Number(b.year);
    const mileageRaw = b.mileage;
    let mileage;
    if (mileageRaw !== '' && mileageRaw != null) {
        mileage = Number(mileageRaw);
        if (!Number.isFinite(mileage) || mileage < 0 || mileage > 2000000) errors.mileage = 'Enter a valid mileage';
    }
    const currentYear = new Date().getFullYear();

    if (!make || make.length > 60) errors.make = 'Select the make';
    if (!model || model.length > 60) errors.model = 'Select the model';
    if (!Number.isInteger(year) || year < 1980 || year > currentYear + 1) {
        errors.year = `Year must be between 1980 and ${currentYear + 1}`;
    }
    return { errors, clean: { ...clean, vehicle: { make, model, year, mileage } } };
};

// ---------- notification to admin ----------
const notifyAdmin = async (c) => {
    try {
        const isSell = c.type === 'sell_car';
        const v = c.vehicle || {};
        const car = [v.year, v.make, v.model].filter(Boolean).join(' ');

        const title = isSell ? 'New Callback Request' : 'New Contact Message';
        const message = isSell
            ? `${c.fullName} wants to sell ${car || 'a car'}. (${c.contactId})`
            : `${c.fullName} sent a message about ${String(c.subject).replace(/_/g, ' ')}. (${c.contactId})`;

        const admins = await Admin.find({
            isActive: true,
            $or: [{ role: 'admin' }, { 'permissions.manageLiveChat': true }],
        }).select('_id');

        await Promise.allSettled(
            admins.map((a) =>
                createNotification({
                    recipientId: a._id,
                    recipientType: 'Admin',
                    type: 'inquiry_received',
                    title,
                    message,
                })
            )
        );
    } catch (err) {
        console.error('Inquiry notification failed:', err.message);
    }
};

// =============================================== ADMIN

const notifyAdminOfInquiryUpdate = async (managerId, contact) => {
    try {
        const [manager, admins] = await Promise.all([
            Admin.findById(managerId).select('name').lean(),
            Admin.find({ role: 'admin' }).select('_id').lean(),
        ]);
        await Promise.allSettled(admins.map((a) => createNotification({
            recipientId: a._id,
            recipientType: 'Admin',
            type: 'inquiry_updated',
            title: 'Inquiry updated',
            message: `${manager?.name || 'A manager'} updated ${contact.contactId} (${contact.status}).`,
        })));
    } catch (err) {
        console.error('Inquiry update notification failed:', err.message);
    }
};

// get all contacts
export const getAllContacts = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(parseInt(req.query.limit) || 10, 50);
        const { type, status } = req.query;
        const search = str(req.query.search);

        const filter = {};
        if (CONTACT_TYPES.includes(type)) filter.type = type;
        if (CONTACT_STATUSES.includes(status)) filter.status = status;

        if (search) {
            const rx = new RegExp(escRx(search), 'i');
            filter.$or = [
                { contactId: rx }, { fullName: rx }, { email: rx }, { phone: rx },
                { 'vehicle.make': rx }, { 'vehicle.model': rx },
            ];
        }

        const [contacts, total, byStatus, byType] = await Promise.all([
            Contact.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            Contact.countDocuments(filter),
            Contact.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            Contact.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
        ]);

        const stats = { total: 0, new: 0, contacted: 0, closed: 0, spam: 0, contact: 0, sell_car: 0 };
        byStatus.forEach((s) => { if (s._id in stats) stats[s._id] = s.count; stats.total += s.count; });
        byType.forEach((t) => { if (t._id in stats) stats[t._id] = t.count; });

        return res.status(200).json({
            success: true,
            contacts,
            stats,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });

    } catch (err) {
        console.log('getAllContacts error :', err);
        return fail(res, 'Server Error Occured', 500);
    }
};

// update contact
export const updateContact = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNote } = req.body || {};

        if (!/^[a-f\d]{24}$/i.test(id)) return fail(res, 'Invalid id');

        const update = {};
        if (status !== undefined) {
            if (!CONTACT_STATUSES.includes(status)) return fail(res, 'Invalid status');
            update.status = status;
        }
        if (adminNote !== undefined) {
            if (typeof adminNote !== 'string' || adminNote.trim().length > 2000) return fail(res, 'Note is too long (max 2000)');
            update.adminNote = adminNote.trim();
        }
        if (!Object.keys(update).length) return fail(res, 'Nothing to update');

        update.handledBy = req.user.id;
        update.handledAt = new Date();

        const contact = await Contact.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
        if (!contact) return fail(res, 'Not found', 404);

        if (req.user.role === 'auctionManager') notifyAdminOfInquiryUpdate(req.user.id, contact);

        return res.status(200).json({ success: true, message: 'Updated', contact });

    } catch (err) {
        console.log('updateContact error :', err);
        return fail(res, 'Server Error Occured', 500);
    }
};

// =================================================== PUBLIC

const createInquiry = (type) => async (req, res) => {
    try {
        const body = req.body || {};

        // Honeypot: If a bot fills the hidden field, return a fake success response without saving the data.
        if (body.website) {
            return res.status(201).json({
                success: true,
                message: 'Your request has been sent successfully'
            });
        }

        const { errors, clean } = type === 'sell_car' ? validateSellCar(body) : validateContact(body);
        const firstError = Object.values(errors)[0];
        if (firstError) return fail(res, firstError, 400, errors);

        // Prevent same email + review type from submitting another review within 10 minutes.
        const recent = await Contact.findOne({
            email: clean.email,
            type,
            createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
        }).select('_id').lean();

        if (recent) return fail(res, 'You have already sent a request recently. Please wait a few minutes.', 429);

        const contact = await Contact.create({ ...clean, type, privacyAccepted: true });

        notifyAdmin(contact);

        return res.status(201).json({
            success: true,
            message: type === 'sell_car'
                ? 'Your request has been received. Our team will contact you.'
                : 'Your message has been sent successfully',
            contact: { contactId: contact.contactId, status: contact.status, createdAt: contact.createdAt },
        });

    } catch (err) {
        console.log('createInquiry error :', err);
        return fail(res, 'Server Error Occured', 500);
    }
};

export const createContact = createInquiry('contact');
export const createSellInquiry = createInquiry('sell_car');