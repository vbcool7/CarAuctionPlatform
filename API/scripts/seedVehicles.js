// Ek baar ka seed script: har vehicleType ki 5 vehicles, 5 sellers me baant kar (har seller ko har type ki 1).
// Sirf data add hota hai. Images/documents khali rehte hain (baad me seller edit se add karna).
// Vehicles adminStatus 'pending' + auctionStatus 'draft' me bante hain (approve hone tak seller edit kar sakta hai).
//
// Kahan rakhna hai: backend me `scripts/seedVehicles.js`
// Chalana (backend folder se):
//   node scripts/seedVehicles.js            -> DRY RUN (kuch save nahi hota, sirf list)
//   node scripts/seedVehicles.js --apply    -> asli me save
//
// Motorcycle SKIP hoti hai: schema me bodyType enum me motorcycle nahi hai aur doors/seats/drivetrain required hain.
// Har seeded vehicle me additionalNotes = 'seed-data' hai, taaki baad me pehchan/delete ho sake.
//
// GUESS (check karo): model import paths, MONGO_URI env naam, getNextListingId ka export naam (counterHelper me).

import 'dotenv/config';
import mongoose from 'mongoose';

import Vehicle from '../models/vehicleModelSchema.js';   // GUESS: path
import Seller from '../models/sellerModelSchema.js';     // GUESS: path
import { getNextListingId } from '../utils/counterHelper.js';   // GUESS: naam

const APPLY = process.argv.includes('--apply');
const MONGO_URI = process.env.MONGO_DB_URL || process.env.MONGODB_URI;   // GUESS: env naam
const SELLER_COUNT = 5;
// optional: --sellers=SLR-00001,SLR-00004,... (na diya to sabse purane 5 sellers)
const sellersArg = process.argv.find((a) => a.startsWith('--sellers='));
const SELLER_IDS = sellersArg ? sellersArg.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean) : [];

// [make, model, trim, engineSize, cylinders]
const CATALOG = {
    sedan: [
        ['Toyota', 'Camry', 'SE', '2.5L', '4'], ['Honda', 'Accord', 'EX', '1.5L', '4'], ['Nissan', 'Altima', 'SV', '2.5L', '4'],
        ['Hyundai', 'Sonata', 'Limited', '2.5L', '4'], ['Mazda', 'Mazda6', 'Signature', '2.5L', '4'],
    ],
    suv: [
        ['Toyota', 'Land Cruiser', 'GXR', '4.0L', '6'], ['Nissan', 'Patrol', 'SE', '5.6L', '8'], ['Kia', 'Sorento', 'EX', '2.5L', '4'],
        ['Ford', 'Explorer', 'XLT', '2.3L', '4'], ['Mitsubishi', 'Pajero', 'GLS', '3.8L', '6'],
    ],
    hatchback: [
        ['Volkswagen', 'Golf', 'GTI', '2.0L', '4'], ['Mazda', 'Mazda3', 'Sport', '2.0L', '4'], ['Hyundai', 'i30', 'N Line', '1.6L', '4'],
        ['Honda', 'Jazz', 'EX', '1.5L', '4'], ['Kia', 'Rio', 'LX', '1.6L', '4'],
    ],
    coupe: [
        ['BMW', '430i', 'M Sport', '2.0L', '4'], ['Mercedes-Benz', 'C300 Coupe', 'AMG Line', '2.0L', '4'], ['Audi', 'A5', 'Premium', '2.0L', '4'],
        ['Ford', 'Mustang', 'EcoBoost', '2.3L', '4'], ['Lexus', 'RC 350', 'F Sport', '3.5L', '6'],
    ],
    convertible: [
        ['BMW', '430i Convertible', 'M Sport', '2.0L', '4'], ['Mercedes-Benz', 'E450 Cabriolet', 'AMG Line', '3.0L', '6'], ['Audi', 'A5 Cabriolet', 'Premium', '2.0L', '4'],
        ['Ford', 'Mustang Convertible', 'GT', '5.0L', '8'], ['Mini', 'Cooper Convertible', 'S', '2.0L', '4'],
    ],
    wagon: [
        ['Volvo', 'V60', 'Momentum', '2.0L', '4'], ['Audi', 'A4 Avant', 'Premium', '2.0L', '4'], ['Mercedes-Benz', 'E250 Estate', 'Avantgarde', '2.0L', '4'],
        ['BMW', '330i Touring', 'Luxury', '2.0L', '4'], ['Subaru', 'Outback', 'Limited', '2.5L', '4'],
    ],
    pickup_truck: [
        ['Toyota', 'Hilux', 'GLX', '2.7L', '4'], ['Ford', 'F-150', 'XLT', '3.5L', '6'], ['Nissan', 'Navara', 'SE', '2.5L', '4'],
        ['Chevrolet', 'Silverado', 'LT', '5.3L', '8'], ['Mitsubishi', 'L200', 'GLS', '2.4L', '4'],
    ],
    van: [
        ['Toyota', 'Hiace', 'GL', '2.7L', '4'], ['Nissan', 'Urvan', 'NV350', '2.5L', '4'], ['Ford', 'Transit', 'Trend', '2.2L', '4'],
        ['Mercedes-Benz', 'Sprinter', '316', '2.1L', '4'], ['Hyundai', 'H1', 'GLS', '2.4L', '4'],
    ],
    minivan: [
        ['Toyota', 'Previa', 'GL', '2.4L', '4'], ['Honda', 'Odyssey', 'EX-L', '3.5L', '6'], ['Kia', 'Carnival', 'EX', '3.5L', '6'],
        ['Chrysler', 'Pacifica', 'Touring', '3.6L', '6'], ['Nissan', 'Serena', 'Highway Star', '2.0L', '4'],
    ],
    sports_car: [
        ['Porsche', '911 Carrera', 'S', '3.0L', '6'], ['Chevrolet', 'Corvette', 'Stingray', '6.2L', '8'], ['Nissan', 'GT-R', 'Premium', '3.8L', '6'],
        ['Ferrari', '488 GTB', 'Base', '3.9L', '8'], ['Lamborghini', 'Huracan', 'EVO', '5.2L', '10'],
    ],
    luxury_car: [
        ['Mercedes-Benz', 'S500', 'AMG Line', '3.0L', '6'], ['BMW', '740Li', 'M Sport', '3.0L', '6'], ['Audi', 'A8L', 'Premium Plus', '3.0L', '6'],
        ['Lexus', 'LS 500', 'Luxury', '3.5L', '6'], ['Bentley', 'Flying Spur', 'V8', '4.0L', '8'],
    ],
    electric_vehicle: [
        ['Tesla', 'Model 3', 'Long Range', 'Electric', ''], ['Tesla', 'Model Y', 'Performance', 'Electric', ''], ['Porsche', 'Taycan', '4S', 'Electric', ''],
        ['Hyundai', 'Ioniq 5', 'Limited', 'Electric', ''], ['Audi', 'e-tron GT', 'Premium', 'Electric', ''],
    ],
};

const BODY_OF = {
    sedan: 'sedan', suv: 'suv', hatchback: 'hatchback', coupe: 'coupe', convertible: 'convertible', wagon: 'wagon',
    pickup_truck: 'pickup_truck', van: 'van', minivan: 'minivan', sports_car: 'coupe', luxury_car: 'sedan', electric_vehicle: 'crossover',
};
const DOORS_OF = { coupe: '2', convertible: '2', sports_car: '2', pickup_truck: '4', van: '4', hatchback: '5', suv: '5', wagon: '5', minivan: '5' };
const SEATS_OF = { coupe: '4', convertible: '4', sports_car: '2', van: '9', minivan: '7', suv: '7', pickup_truck: '5' };
const CITY_OF = { dubai: 'Dubai', abu_dhabi: 'Abu Dhabi', sharjah: 'Sharjah', ajman: 'Ajman', ras_al_khaimah: 'Ras Al Khaimah' };

const pick = (arr, i) => arr[i % arr.length];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const round = (n, step) => Math.round(n / step) * step;

const makeVin = () => {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789'; // I, O, Q nahi hote VIN me
    return Array.from({ length: 17 }, () => chars[rand(0, chars.length - 1)]).join('');
};

const buildVehicle = (type, row, i, sellerId, typeIdx) => {
    const [make, model, trim, engineSize, cylinders] = row;
    const bodyType = BODY_OF[type];
    const isEv = type === 'electric_vehicle';
    const emirate = pick(Object.keys(CITY_OF), i + rand(0, 4));
    // typeIdx offset se total 60 me 30 reserve + 30 fixed aate hain
    const priceType = (i + typeIdx) % 2 === 0 ? 'reserve_price' : 'fixed_price';
    const base = round(rand(35, 400) * 1000, 1000);

    const start = new Date();
    start.setUTCDate(start.getUTCDate() + rand(3, 10));
    start.setUTCHours(0, 0, 0, 0);

    const doc = {
        sellerId,
        vehicleType: type,
        vin: makeVin(),
        make, model, trim,
        year: rand(2018, 2024),
        bodyType,
        mileage: rand(5, 140) * 1000,
        transmission: isEv ? 'automatic' : pick(['automatic', 'automatic', 'automatic', 'cvt', 'semi_automatic'], i),
        fuelType: isEv ? 'electric' : pick(['petrol', 'petrol', 'diesel', 'hybrid'], i),
        drivetrain: type === 'suv' || type === 'pickup_truck' ? pick(['awd', '4wd'], i) : pick(['fwd', 'rwd', 'awd'], i),
        exteriorColor: pick(['black', 'white', 'silver', 'grey', 'red', 'blue'], i),
        interiorColor: pick(['black', 'beige', 'brown', 'grey'], i),
        vehicleDescription: `${make} ${model} ${trim} - well maintained, GCC specs, full service history.`,
        country: 'united_arab_emirates',
        emirate,
        city: CITY_OF[emirate],
        titleStatus: 'clean',
        accidentHistory: pick(['no', 'no', 'no', 'not_sure', 'yes'], i),

        overallCondition: pick(['excellent', 'good', 'good', 'fair'], i),
        mechanicalCondition: pick(['excellent', 'good', 'good'], i),
        interiorCondition: pick(['excellent', 'good', 'fair'], i),
        exteriorCondition: pick(['excellent', 'good', 'good'], i),
        doors: DOORS_OF[type] || '4',
        seats: SEATS_OF[type] || '5',
        engineSize,
        numberOfKeys: 2,
        zipCode: '00000',
        keyType: pick(['standard', 'remote', 'smart_key', 'keyless_start'], i),
        repainted: 'no',
        smokeOdor: 'no',
        petFriendly: 'no',
        paintType: 'factory_original',
        glassCondition: pick(['no_cracks', 'no_cracks', 'minor_cracks'], i),
        tiresCondition: pick(['excellent', 'good', 'fair'], i),
        tireBrand: pick(['Michelin', 'Continental', 'Bridgestone', 'Pirelli', 'Goodyear'], i),
        tireSize: pick(['215/55R17', '225/45R18', '245/40R19', '265/50R20'], i),
        seatMaterial: pick(['leather', 'fabric', 'synthetic_leather'], i),
        sunroof: pick(['yes', 'no', 'panoramic'], i),
        acHeater: 'Automatic climate control',
        audioSystem: `${make} premium audio`,
        navigation: pick(['built_in', 'yes', 'no'], i),
        powerWindows: 'yes',
        powerLocks: 'yes',
        additionalNotes: 'seed-data',
        allowBiddersToSave: true,
        shareOnSocialMedia: true,

        priceType,
        auctionType: pick(['live', 'timed'], i + typeIdx),
        auctionStartDate: start,
        auctionStartTime: '10:00 AM',
        auctionDuration: pick(['3_days', '5_days', '7_days'], i),

        adminStatus: 'pending',
        auctionStatus: 'draft',
    };

    if (cylinders) doc.cylinders = cylinders;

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
        console.error('Mongo URI env me nahi mila. Script me MONGO_URI ka naam apne .env se match karo.');
        process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    console.log(APPLY ? 'MODE: APPLY (asli save)' : 'MODE: DRY RUN (kuch save nahi hoga)');

    // sirf wo sellers jo sellerLogin pass kar sakte hain (login API ke checks jaisa)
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
    if (sellers.length < SELLER_COUNT) {
        console.log(`Sirf ${sellers.length} sellers mile (chahiye ${SELLER_COUNT}). Phir bhi chalate hain, vehicles unme baant diye jayenge.`);
    }
    if (!sellers.length) {
        console.log('Koi seller nahi mila. Ruk gaye.');
        await mongoose.disconnect();
        process.exit(2);
    }
    console.log('Sellers:', sellers.map((s) => `${s.sellerId || s._id} (${s.fullName || ''})`).join(', '), '\n');

    let created = 0;
    for (const [typeIdx, [type, rows]] of Object.entries(CATALOG).entries()) {
        for (let i = 0; i < rows.length; i++) {
            const seller = sellers[i % sellers.length];
            const data = buildVehicle(type, rows[i], i, seller._id, typeIdx);

            if (!APPLY) {
                console.log(`  [dry-run] ${type.padEnd(16)} ${data.year} ${data.make} ${data.model}  ${data.priceType}  -> ${seller.sellerId || seller._id}`);
                continue;
            }

            const v = new Vehicle(data);
            v.listingId = await getNextListingId();
            await v.save();   // save() se pre-save hook chalta hai (auctionEndDateTime banta hai)
            created++;
            console.log(`  ${v.listingId}  ${type}  ${data.year} ${data.make} ${data.model}  -> ${seller.sellerId || seller._id}`);
        }
    }

    console.log(APPLY ? `\nBane: ${created} vehicles.` : '\nDRY RUN khatam. Theek lage to `--apply` ke saath chalao.');
    await mongoose.disconnect();
};

main().catch(async (err) => {
    console.error('Seed error:', err);
    try { await mongoose.disconnect(); } catch { /* ignore */ }
    process.exit(1);
});