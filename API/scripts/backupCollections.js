// Backup script: collections ko JSON files me dump karta hai (Extended JSON, ObjectId/Date safe).
// Sirf PADHTA hai, DB me kuch change nahi karta.
//
// Kahan rakhna hai: backend me `scripts/backupCollections.js`
// Chalana (backend folder se):
//   node scripts/backupCollections.js
//   node scripts/backupCollections.js vehicles bids     -> sirf ye collections
//
// Default collections: vehicles, bids, notifications, watchlists
// Files jayengi: backend/backups/<aaj-ki-date>/<collection>.json
//
// Wapas load karna ho: Compass desktop me Add Data > Import JSON, ya mujhse restore script maang lena.
// GUESS: MONGO_URI env ka naam.

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_DB_URL || process.env.MONGODB_URI;   // GUESS: env naam
const EJSON = mongoose.mongo.EJSON || mongoose.mongo.BSON?.EJSON;

const requested = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const COLLECTIONS = requested.length ? requested : ['vehicles', 'bids', 'notifications', 'watchlists'];

const main = async () => {
    if (!MONGO_URI) {
        console.error('Mongo URI env me nahi mila. Script me MONGO_URI ka naam apne .env se match karo.');
        process.exit(1);
    }
    if (!EJSON) {
        console.error('EJSON nahi mila. mongoose version check karo.');
        process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = path.resolve('backups', stamp);
    fs.mkdirSync(dir, { recursive: true });

    const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));

    for (const name of COLLECTIONS) {
        if (!existing.has(name)) {
            console.log(`  ${name}: collection nahi mili (skip)`);
            continue;
        }
        const docs = await db.collection(name).find({}).toArray();
        const file = path.join(dir, `${name}.json`);
        fs.writeFileSync(file, EJSON.stringify(docs, { relaxed: false }, 2));
        console.log(`  ${name}: ${docs.length} documents -> ${file}`);
    }

    await mongoose.disconnect();
    console.log('\nBackup done. Is folder ko kahin safe copy kar lo.');
};

main().catch(async (err) => {
    console.error('Backup error:', err);
    try { await mongoose.disconnect(); } catch { /* ignore */ }
    process.exit(1);
});