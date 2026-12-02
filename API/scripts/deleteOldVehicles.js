// Ek baar ka script: purane vehicles (LST-00001 .. LST-00020) + unki bids + notifications + Cloudinary files delete.
//
// Kahan rakhna hai: backend me `scripts/deleteOldVehicles.js`
// Chalana (backend folder se):
//   node scripts/deleteOldVehicles.js            -> DRY RUN (kuch delete nahi hota, sirf report)
//   node scripts/deleteOldVehicles.js --apply    -> asli delete (Cloudinary + DB). WAPAS NAHI AATA.
//   node scripts/deleteOldVehicles.js --max=25   -> LST-00025 tak (default 20)
//
// CHALANE SE PEHLE: Compass se `vehicles`, `bids`, `notifications`, `watchlists` export (backup) lo.
//
// Safety: agar in vehicles se jude orders / payouts / reviews / disputes jaise koi aur records mile,
// to script KUCH BHI delete kiye bina ruk jayegi aur batayegi kaun si collection me kitne hain.
//
// GUESS (check karo): Mongo URI env ka naam (MONGO_URI?), cloudinary config ka path.

import 'dotenv/config';
import mongoose from 'mongoose';
import cloudinary from '../config/cloudinary.js';   // tumhari helper file me yahi path tha (utils/ se ../config/)

const APPLY = process.argv.includes('--apply');
const maxArg = process.argv.find((a) => a.startsWith('--max='));
const MAX = maxArg ? Number(maxArg.split('=')[1]) : 20;
// --only=LST-00023,LST-00024  -> sirf ye vehicles (range ignore hoti hai)
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.split('=')[1].split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) : [];
const MONGO_URI = process.env.MONGO_DB_URL || process.env.MONGODB_URI;   // GUESS: env naam

// in collections ko vehicleId se seedha delete karna safe maana hai
const SAFE_DELETE = ['bids', 'notifications'];

const listingNumber = (listingId) => {
    const m = /^LST-(\d+)$/.exec(String(listingId || ''));
    return m ? parseInt(m[1], 10) : null;
};

// asset ka public_id + type: pehle stored publicId, na ho to URL se
const resolveAsset = (asset, defaultType) => {
    const url = asset?.url || '';
    const isRaw = asset?.resourceType ? asset.resourceType === 'raw' : url.includes('/raw/upload/');
    const resourceType = isRaw ? 'raw' : (asset?.resourceType || defaultType);

    if (asset?.publicId) return { publicId: asset.publicId, resourceType };

    const m = url.match(/\/upload\/(?:v\d+\/)?(.+)$/);
    if (!m) return null;
    let publicId = decodeURIComponent(m[1].split('?')[0]);
    if (resourceType !== 'raw') publicId = publicId.replace(/\.[a-zA-Z0-9]+$/, '');
    return { publicId, resourceType };
};

const main = async () => {
    if (!MONGO_URI) {
        console.error('Mongo URI env me nahi mila. Script me MONGO_URI ka naam apne .env se match karo.');
        process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;
    console.log(APPLY ? 'MODE: APPLY (asli delete)' : 'MODE: DRY RUN (kuch delete nahi hoga)');
    console.log(ONLY.length
        ? `Target (--only): ${ONLY.join(', ')}\n`
        : `Target: LST-00001 se LST-${String(MAX).padStart(5, '0')} tak\n`);

    // 1. vehicles
    const all = await db.collection('vehicles').find({ listingId: { $regex: /^LST-\d+$/ } }).toArray();
    const vehicles = all
        .filter((v) => {
            if (ONLY.length) return ONLY.includes(v.listingId);
            const n = listingNumber(v.listingId);
            return n !== null && n <= MAX;
        })
        .sort((a, b) => listingNumber(a.listingId) - listingNumber(b.listingId));

    if (ONLY.length) {
        const foundIds = new Set(vehicles.map((v) => v.listingId));
        const notFound = ONLY.filter((x) => !foundIds.has(x));
        if (notFound.length) {
            console.log('Ye listingId nahi mile (spelling check karo):', notFound.join(', '));
            await mongoose.disconnect();
            process.exit(2);
        }
    }

    if (!vehicles.length) {
        console.log('Koi vehicle nahi mila. Kuch delete nahi karna.');
        await mongoose.disconnect();
        return;
    }

    const ids = vehicles.map((v) => v._id);

    console.log(`Vehicles (${vehicles.length}):`);
    for (const v of vehicles) {
        console.log(`  ${v.listingId}  ${v.year || ''} ${v.make || ''} ${v.model || ''}  [${v.adminStatus}/${v.auctionStatus}]  images:${(v.images || []).length} docs:${(v.documents || []).length}`);
    }

    // 2. in vehicles se jude baaki records (vehicleId wali har collection)
    const collections = (await db.listCollections().toArray())
        .map((c) => c.name)
        .filter((n) => !n.startsWith('system.') && n !== 'vehicles');

    const found = {};
    for (const name of collections) {
        const n = await db.collection(name).countDocuments({ vehicleId: { $in: ids } });
        if (n) found[name] = n;
    }
    const watchlistHits = await db.collection('watchlists').countDocuments({ 'items.vehicleId': { $in: ids } });

    console.log('\nJude hue records:');
    const entries = Object.entries(found);
    if (!entries.length && !watchlistHits) console.log('  (koi nahi)');
    for (const [name, n] of entries) {
        console.log(`  ${name}: ${n}  ${SAFE_DELETE.includes(name) ? '(delete hoga)' : '(BLOCKING)'}`);
    }
    if (watchlistHits) console.log(`  watchlists: ${watchlistHits} documents (items se hata diye jayenge)`);

    const blocking = entries.filter(([name]) => !SAFE_DELETE.includes(name));
    if (blocking.length) {
        console.log('\nRUK GAYI: in vehicles se jude ye records bhi hain jo script nahi chhoo rahi:');
        for (const [name, n] of blocking) console.log(`  ${name}: ${n}`);
        console.log('Inhe pehle dekho (orders/payouts/reviews/disputes paisa ya history hain). Mujhe bata do, phir ek alag step banate hain.');
        await mongoose.disconnect();
        process.exit(2);
    }

    // 3. Cloudinary files
    const assets = [];
    for (const v of vehicles) {
        for (const img of v.images || []) {
            const a = resolveAsset(img, 'image');
            if (a) assets.push({ ...a, listingId: v.listingId });
            else console.log(`  WARNING: ${v.listingId} ki ek image ka public_id nahi nikla (skip)`);
        }
        for (const doc of v.documents || []) {
            const a = resolveAsset(doc, 'raw');
            if (a) assets.push({ ...a, listingId: v.listingId });
            else console.log(`  WARNING: ${v.listingId} ke ek document ka public_id nahi nikla (skip)`);
        }
    }
    console.log(`\nCloudinary files: ${assets.length}`);

    if (!APPLY) {
        console.log('\nDRY RUN khatam. Sab theek lage to `--apply` ke saath chalao.');
        await mongoose.disconnect();
        return;
    }

    // ---- APPLY ----
    // pehle Cloudinary (dobara chalane par "not found" aayega, koi dikkat nahi), phir DB
    let ok = 0, missing = 0, failed = 0;
    for (const a of assets) {
        try {
            const r = await cloudinary.uploader.destroy(a.publicId, { resource_type: a.resourceType });
            if (r?.result === 'ok') ok++;
            else if (r?.result === 'not found') missing++;
            else { failed++; console.log(`  ${a.listingId} ${a.publicId}: ${r?.result}`); }
        } catch (err) {
            failed++;
            console.log(`  ${a.listingId} ${a.publicId}: ${err.message}`);
        }
    }
    console.log(`Cloudinary: deleted ${ok}, pehle se nahi tha ${missing}, fail ${failed}`);

    if (failed) {
        console.log('\nKuch Cloudinary delete fail hue, isliye DB se kuch nahi hataya. Dobara chalao ya mujhe error bhejo.');
        await mongoose.disconnect();
        process.exit(3);
    }

    const b = await db.collection('bids').deleteMany({ vehicleId: { $in: ids } });
    const n = await db.collection('notifications').deleteMany({ vehicleId: { $in: ids } });
    const w = await db.collection('watchlists').updateMany(
        { 'items.vehicleId': { $in: ids } },
        { $pull: { items: { vehicleId: { $in: ids } } } }
    );
    const v = await db.collection('vehicles').deleteMany({ _id: { $in: ids } });

    console.log(`\nDB: vehicles ${v.deletedCount}, bids ${b.deletedCount}, notifications ${n.deletedCount}, watchlists updated ${w.modifiedCount}`);
    await mongoose.disconnect();
    console.log('Done.');
};

main().catch(async (err) => {
    console.error('Delete script error:', err);
    try { await mongoose.disconnect(); } catch { /* ignore */ }
    process.exit(1);
});