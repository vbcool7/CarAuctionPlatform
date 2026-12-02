// Seed vehicles ke make ko platform ke make codes me badalta hai (frontend makeOptions ke hisaab se).
//
// Kahan rakhna hai: backend me `scripts/fixSeedMakes.js`
// Chalana (backend folder se):
//   node scripts/fixSeedMakes.js            -> DRY RUN (kya badlega, sirf dikhata hai)
//   node scripts/fixSeedMakes.js --apply    -> asli update
//   --from=63 --to=122                      -> LST range (default: seed wali 63..122)
//
// Rules:
//   * make list me hai   -> sirf make code badalta hai  (Mercedes-Benz -> mercedes, Toyota -> toyota)
//   * make list me nahi  -> make = 'other', aur model = "<purana make> <model>"
//                           (jaise tumhare 'other Volkswagen' wale vehicle me hai)
//   * jinka make pehle se sahi code hai wo skip hote hain, to dobara chalana safe hai.
// Raw update hota hai: adminStatus, images, editHistory kuch nahi chhoota.
//
// GUESS: MONGO_URI env naam.

import 'dotenv/config';
import { pathToFileURL } from 'url';
import mongoose from 'mongoose';

// frontend makeOptions ke value (Other ke alawa)
export const VALID_CODES = new Set([
    'toyota', 'nissan', 'honda', 'mercedes', 'bmw', 'land_rover', 'lexus', 'mitsubishi', 'hyundai',
    'kia', 'audi', 'ford', 'chevrolet', 'porsche', 'volkswagen', 'gmc', 'jeep',
    'mazda', 'tesla', 'ferrari', 'lamborghini', 'bentley',   // naye jode gaye (check: tumhari list ke value se match hone chahiye)
    'other',
]);

const ALIASES = { 'mercedes-benz': 'mercedes', 'mercedes benz': 'mercedes', 'land rover': 'land_rover' };

// pure function: ek vehicle ke liye naya {make, model} ya null (kuch nahi badalna)
export const fixFor = (make, model) => {
    const raw = String(make || '').trim();
    if (VALID_CODES.has(raw)) return null;   // pehle se sahi code

    const key = raw.toLowerCase();
    const code = ALIASES[key] || key;
    if (VALID_CODES.has(code) && code !== 'other') return { make: code, model };

    return { make: 'other', model: `${raw} ${model || ''}`.trim() };
};

const listingNumber = (id) => {
    const m = /^LST-(\d+)$/.exec(String(id || ''));
    return m ? parseInt(m[1], 10) : null;
};

const main = async () => {
    const APPLY = process.argv.includes('--apply');
    const arg = (n, d) => {
        const a = process.argv.find((x) => x.startsWith(`--${n}=`));
        return a ? Number(a.split('=')[1]) : d;
    };
    const FROM = arg('from', 63);
    const TO = arg('to', 122);
    const MONGO_URI = process.env.MONGO_DB_URL || process.env.MONGODB_URI;   // GUESS: env naam

    if (!MONGO_URI) {
        console.error('Mongo URI env me nahi mila. Script me MONGO_URI ka naam apne .env se match karo.');
        process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    const col = mongoose.connection.db.collection('vehicles');
    console.log(APPLY ? 'MODE: APPLY (asli update)' : 'MODE: DRY RUN (kuch badlega nahi)');
    console.log(`Range: LST-${String(FROM).padStart(5, '0')} .. LST-${String(TO).padStart(5, '0')}\n`);

    const all = await col.find({ listingId: { $regex: /^LST-\d+$/ } }).project({ listingId: 1, make: 1, model: 1 }).toArray();
    const vehicles = all
        .filter((v) => { const n = listingNumber(v.listingId); return n !== null && n >= FROM && n <= TO; })
        .sort((a, b) => listingNumber(a.listingId) - listingNumber(b.listingId));

    let changed = 0, skipped = 0;
    for (const v of vehicles) {
        const fix = fixFor(v.make, v.model);
        if (!fix) { skipped++; continue; }

        console.log(`  ${v.listingId}  ${v.make} | ${v.model}   ->   ${fix.make} | ${fix.model}`);
        if (APPLY) await col.updateOne({ _id: v._id }, { $set: { make: fix.make, model: fix.model } });
        changed++;
    }

    console.log(`\nVehicles in range: ${vehicles.length}, ${APPLY ? 'badle' : 'badlenge'}: ${changed}, pehle se sahi: ${skipped}`);
    if (!APPLY) console.log('Theek lage to `--apply` ke saath chalao.');
    await mongoose.disconnect();
};

// sirf seedha chalane par main chale (import par nahi)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main().catch(async (err) => {
        console.error('fixSeedMakes error:', err);
        try { await mongoose.disconnect(); } catch { /* ignore */ }
        process.exit(1);
    });
}