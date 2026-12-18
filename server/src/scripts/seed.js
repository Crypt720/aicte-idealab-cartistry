import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Saree } from '../models/Saree.js';
import { SEED_SAREES } from '../data/seedSarees.js';

async function runSeed() {
  const ok = await connectDB();
  if (!ok) {
    console.error('[Seed] Could not connect to MongoDB. Check MONGODB_URI.');
    process.exit(1);
  }
  await Saree.deleteMany({});
  await Saree.insertMany(SEED_SAREES);
  console.log(`[Seed] Replaced catalog with ${SEED_SAREES.length} sarees.`);
  await mongoose.disconnect();
}

runSeed();
