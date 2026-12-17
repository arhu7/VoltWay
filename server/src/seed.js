import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import Station from './models/Station.js';
import Vehicle from './models/Vehicle.js';
import Trip from './models/Trip.js';
import { stations, places } from './data.js';

const place = (name) => places.find((p) => p.name === name);

export async function seedIfEmpty({ force = false } = {}) {
  if (force) await Promise.all([Station.deleteMany(), Vehicle.deleteMany(), Trip.deleteMany()]);
  if ((await Station.countDocuments()) === 0) {
    await Station.insertMany(stations);
    console.log(`[seed] ${stations.length} stations`);
  }
  if ((await Vehicle.countDocuments()) === 0) await Vehicle.create({});
  if ((await Trip.countDocuments()) === 0) {
    await Trip.insertMany([
      { from: place('Saddar, Karachi'), to: place('Jinnah Airport, Karachi'), batteryPct: 60, distanceKm: 19, durationMin: 32, stops: 0 },
      { from: place('DHA Phase 6, Karachi'), to: place('Gulshan-e-Iqbal, Karachi'), batteryPct: 70, distanceKm: 21, durationMin: 38, stops: 0 },
      { from: place('Clifton, Karachi'), to: place('Hyderabad, Sindh'), batteryPct: 45, distanceKm: 164, durationMin: 155, stops: 1 },
    ]);
  }
}

// `npm run seed` resets everything to the demo data
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { connectDB, disconnectDB } = await import('./db.js');
  await connectDB();
  await seedIfEmpty({ force: true });
  console.log('[seed] done');
  await disconnectDB();
}
