
// Ek baar ka seed script: 10 motorcycles, 5 sellers me 2-2. 5 reserve + 5 fixed price.
// Sirf data add hota hai. Images/documents khali (baad me seller edit se add karna).
// adminStatus 'pending' + auctionStatus 'draft', additionalNotes = 'seed-data'.
// Motorcycle me drivetrain, interior, doors, seats, power windows waghera set NAHI hote (schema me required nahi).
// make lowercase CODE me jata hai (frontend BIKE_MAKES / MAKE_LABELS se match).
//
// Kahan rakhna hai: backend me `scripts/seedMotorcycles.js`
// Chalana (backend folder se):
//   node scripts/seedMotorcycles.js --sellers=SLR-00001,SLR-00002,SLR-00003,SLR-00005,SLR-00006            -> DRY RUN
//   node scripts/seedMotorcycles.js --sellers=SLR-00001,SLR-00002,SLR-00003,SLR-00005,SLR-00006 --apply    -> asli save
// Dobara chalane se rokta hai (pehle se seeded motorcycles hon to exit 3). Zabardasti: --force
//
// Import paths / env naam seedVehicles.js jaise hi hain (wo script chali thi).

import 'dotenv/config';
import mongoose from 'mongoose';

import Vehicle from '../models/vehicleModelSchema.js';
import Seller from '../models/sellerModelSchema.js';
import { getNextListingId } from '../utils/counterHelper.js';

const APPLY = process.argv.includes('--apply');
const FORCE = process.argv.includes('--force');
const MONGO_URI = process.env.MONGO_URI || process.env.MONGO_DB_URL || process.env.MONGODB_URI;
const SELLER_COUNT = 5;
const sellersArg = process.argv.find((a) => a.startsWith('--sellers='));
const SELLER_IDS = sellersArg ? sellersArg.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean) : [];

// [make code, model, trim, engineSize, cylinders, base price AED, transmission, tireSize]
const BIKES = [
    ['harley_davidson', 'Street Glide', 'Special', '1868cc', '2', 95000, 'manual', '130/60 B19'],
    ['ducati', 'Panigale V4', 'S', '1103cc', '4', 130000, 'manual', '120/70 ZR17'],
    ['yamaha', 'YZF-R1', '', '998cc', '4', 80000, 'manual', '120/70 ZR17'],
    ['kawasaki', 'Ninja ZX-10R', '', '998cc', '4', 70000, 'manual', '120/70 ZR17'],
    ['suzuki', 'Hayabusa', '', '1340cc', '4', 75000, 'manual', '120/70 ZR17'],
    ['ktm', '890 Duke R', '', '889cc', '2', 45000, 'manual', '120/70 ZR17'],
    ['triumph', 'Street Triple RS', '', '765cc', '3', 48000, 'manual', '120/70 ZR17'],
    ['honda', 'CBR1000RR-R', 'Fireblade', '999cc', '4', 85000, 'manual', '120/70 ZR17'],
    ['bmw', 'R 1250 GS', 'Adventure', '1254cc', '2', 70000, 'semi_automatic', '120/70 R19'],
    ['royal_enfield', 'Interceptor 650', '', '648cc', '2', 25000, 'manual', '100/90 R18'],
];

const CITY_OF = { dubai: 'Dubai', abu_dhabi: 'Abu Dhabi', sharjah: 'Sharjah', ajman: 'Ajman', ras_al_khaimah: 'Ras Al Khaimah' };

const pick = (arr, i) => arr[i % arr.length];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const round = (n, step) => Math.round(n / step) * step;

const makeVin = () => {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    return Array.from({ length: 17 }, () => chars[rand(0, chars.length - 1)]).join('');
};

const MAKE_NAME = {
    harley_davidson: 'Harley-Davidson', ducati: 'Ducati', yamaha: 'Yamaha', kawasaki: 'Kawasaki', suzuki: 'Suzuki',
    ktm: 'KTM', triumph: 'Triumph', honda: 'Honda', bmw: 'BMW', royal_enfield: 'Royal Enfield',
};

const buildBike = (row, i, sellerId) => {
    const [make, model, trim, engineSize, cylinders, price, transmission, tireSize] = row;
    const emirate = pick(Object.keys(CITY_OF), i + rand(0, 4));
    const priceType = i % 2 === 0 ? 'reserve_price' : 'fixed_price';
    const base = round(price * (0.85 + Math.random() * 0.3), 500);

    const start = new Date();
    start.setUTCDate(start.getUTCDate() + rand(3, 10));
    start.setUTCHours(0, 0, 0, 0);

    const doc = {
        sellerId,
        vehicleType: 'motorcycle',
        bodyType: 'motorcycle',
        vin: makeVin(),
        make, model,
        year: rand(2018, 2024),
        mileage: rand(5, 40) * 1000,
        transmission,
        fuelType: 'petrol',
        exteriorColor: pick(['black', 'red', 'white', 'blue', 'grey', 'orange'], i),
        vehicleDescription: `${MAKE_NAME[make]} ${model}${trim ? ' ' + trim : ''} - well maintained, GCC specs, full service history.`,
        country: 'united_arab_emirates',
        emirate,
        city: CITY_OF[emirate],
        zipCode: '00000',
        titleStatus: 'clean',
        accidentHistory: pick(['no', 'no', 'no', 'not_sure'], i),

        overallCondition: pick(['excellent', 'good', 'good', 'fair'], i),
        mechanicalCondition: pick(['excellent', 'good', 'good'], i),
        exteriorCondition: pick(['excellent', 'good', 'good'], i),
        engineSize,
        cylinders,
        numberOfKeys: 2,
        keyType: pick(['standard', 'remote', 'smart_key'], i),
        repainted: 'no',
        paintType: 'factory_original',
        tiresCondition: pick(['excellent', 'good', 'fair'], i),
        tireBrand: pick(['Pirelli', 'Michelin', 'Bridgestone', 'Dunlop'], i),
        tireSize,
        additionalNotes: 'seed-data',
        allowBiddersToSave: true,
        shareOnSocialMedia: true,

        priceType,
        auctionType: pick(['live', 'timed'], i),
        auctionStartDate: start,
        auctionStartTime: '10:00 AM',
        auctionDuration: pick(['3_days', '5_days', '7_days'], i),

        adminStatus: 'pending',
        auctionStatus: 'draft',
    };

    if (trim) doc.trim = trim;

    if (priceType === 'reserve_price') {
        doc.startingBidPrice = round(base * 0.6, 500);
        doc.reservePrice = round(base * 0.85, 500);
    } else {
        doc.buyNowPrice = base;
    }
    return doc;
};

const main = async () => {
    if (!MONGO_URI) {
        console.error('Mongo URI env me nahi mila (MONGO_URI / MONGO_DB_URL / MONGODB_URI).');
        process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    console.log(APPLY ? 'MODE: APPLY (asli save)' : 'MODE: DRY RUN (kuch save nahi hoga)');

    const already = await Vehicle.countDocuments({ vehicleType: 'motorcycle', additionalNotes: 'seed-data' });
    if (already && !FORCE) {
        console.log(`Pehle se ${already} seeded motorcycles hain. Dobara nahi chalate. Zabardasti chalani ho to --force.`);
        await mongoose.disconnect();
        process.exit(3);
    }

    const ELIGIBLE = {
        isComplete: true,
        isEmailVerified: true,
        accountStatus: { $ne: 'suspended' },
        status: { $nin: ['pending', 'rejected'] },
    };

    const sellers = SELLER_IDS.length
        ? await Seller.find({ ...ELIGIBLE, sellerId: { $in: SELLER_IDS } }).sort({ sellerId: 1 }).select('_id sellerId fullName').lean()
        : await Seller.find({ ...ELIGIBLE, sellerId: { $exists: true, $ne: null } }).sort({ sellerId: 1 }).limit(SELLER_COUNT).select('_id sellerId fullName').lean();

    if (SELLER_IDS.length && sellers.length !== SELLER_IDS.length) {
        const got = sellers.map((s) => s.sellerId);
        console.log('Ye sellerId nahi mile ya login-eligible nahi hain:', SELLER_IDS.filter((id) => !got.includes(id)).join(', '));
        await mongoose.disconnect();
        process.exit(2);
    }
    if (!sellers.length) {
        console.log('Koi seller nahi mila. Ruk gaye.');
        await mongoose.disconnect();
        process.exit(2);
    }
    console.log('Sellers:', sellers.map((s) => `${s.sellerId || s._id} (${s.fullName || ''})`).join(', '), '\n');

    let created = 0;
    for (let i = 0; i < BIKES.length; i++) {
        const seller = sellers[i % sellers.length];
        const data = buildBike(BIKES[i], i, seller._id);

        if (!APPLY) {
            console.log(`  [dry-run] ${data.year} ${data.make} ${data.model}  ${data.priceType}  ${data.mileage}km  -> ${seller.sellerId || seller._id}`);
            continue;
        }

        const v = new Vehicle(data);
        v.listingId = await getNextListingId();
        await v.save();   // pre-save hook auctionEndDateTime banata hai
        created++;
        console.log(`  ${v.listingId}  ${data.year} ${data.make} ${data.model}  -> ${seller.sellerId || seller._id}`);
    }

    console.log(APPLY ? `\nBane: ${created} motorcycles.` : '\nDRY RUN khatam. Theek lage to `--apply` ke saath chalao.');
    await mongoose.disconnect();
};

main().catch(async (err) => {
    console.error('Seed error:', err);
    try { await mongoose.disconnect(); } catch { /* ignore */ }
    process.exit(1);
});