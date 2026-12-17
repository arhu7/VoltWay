import { Router } from 'express';
import Vehicle from '../models/Vehicle.js';
import Trip from '../models/Trip.js';
import Station from '../models/Station.js';
import { places, HOME } from '../data.js';
import { planTrip } from '../lib/planner.js';

const r = Router();

async function getVehicle() {
  return (await Vehicle.findOne()) || (await Vehicle.create({}));
}

// ---- vehicle ----
r.get('/vehicle', async (_req, res) => res.json(await getVehicle()));

r.put('/vehicle', async (req, res) => {
  const v = await getVehicle();
  const fields = ['name', 'year', 'connector', 'rangeKm', 'capacityKwh', 'batteryPct', 'minPowerKw', 'reservePct'];
  for (const f of fields) if (req.body[f] !== undefined) v[f] = req.body[f];
  await v.save();
  res.json(v);
});

// ---- places ----
r.get('/places', async (_req, res) => {
  const stations = await Station.find({}, 'name area lat lng').lean();
  res.json({
    home: HOME,
    items: [...places, ...stations.map((s) => ({ name: `${s.name} (${s.area})`, lat: s.lat, lng: s.lng, station: true }))],
  });
});

// ---- trip planning ----
r.post('/plan', async (req, res) => {
  const { from, to, batteryPct } = req.body;
  const bad = (p) => !p || typeof p.lat !== 'number' || typeof p.lng !== 'number';
  if (bad(from) || bad(to)) return res.status(400).json({ error: 'Choose a start and a destination from the list.' });
  if (from.lat === to.lat && from.lng === to.lng) return res.status(400).json({ error: 'Start and destination are the same place.' });
  const pct = Number(batteryPct);
  if (!(pct >= 1 && pct <= 100)) return res.status(400).json({ error: 'Battery must be between 1% and 100%.' });

  const [vehicle, stations] = await Promise.all([getVehicle(), Station.find().lean()]);
  res.json(await planTrip({ from, to, batteryPct: pct, vehicle, stations }));
});

// ---- saved trips ----
r.get('/trips', async (_req, res) => res.json(await Trip.find().sort({ createdAt: -1 }).limit(8).lean()));
r.post('/trips', async (req, res) => res.status(201).json(await Trip.create(req.body)));
r.delete('/trips/:id', async (req, res) => {
  await Trip.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default r;
