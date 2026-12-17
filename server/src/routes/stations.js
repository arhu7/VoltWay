import { Router } from 'express';
import Station from '../models/Station.js';
import { haversine } from '../lib/geo.js';
import { HOME } from '../data.js';

const r = Router();

const withDistance = (s, origin) => ({ ...s, distanceKm: Math.round(haversine(origin, s) * 10) / 10 });

// GET /api/stations?q=&status=Available,Busy&connector=CCS2&minKw=50&sort=distance
r.get('/', async (req, res) => {
  const { q, status, connector, minKw, sort = 'distance' } = req.query;
  const filter = {};
  const rx = q && new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (rx) filter.$or = [{ name: rx }, { area: rx }, { city: rx }];
  if (status) filter.status = { $in: String(status).split(',') };
  if (connector) filter.connectors = connector;
  if (minKw) filter.powerKw = { $gte: Number(minKw) };

  const origin = { lat: Number(req.query.lat) || HOME.lat, lng: Number(req.query.lng) || HOME.lng };
  const list = (await Station.find(filter).lean()).map((s) => withDistance(s, origin));
  const sorters = {
    distance: (a, b) => a.distanceKm - b.distanceKm,
    power: (a, b) => b.powerKw - a.powerKw,
    price: (a, b) => (a.pricePerKwh ?? 1e9) - (b.pricePerKwh ?? 1e9),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  list.sort(sorters[sort] || sorters.distance);
  res.json({ total: await Station.countDocuments(), items: list });
});

// GET /api/stations/summary – numbers for the overview
r.get('/summary', async (_req, res) => {
  const all = (await Station.find().lean()).map((s) => withDistance(s, HOME));
  const near = all.filter((s) => s.distanceKm <= 10);
  const priced = near.filter((s) => s.pricePerKwh != null);
  const count = (st) => near.filter((s) => s.status === st).length;
  res.json({
    total: all.length,
    nearCount: near.length,
    available: count('Available'),
    busy: count('Busy'),
    offline: count('Offline'),
    avgPrice: priced.length ? Math.round(priced.reduce((a, s) => a + s.pricePerKwh, 0) / priced.length) : null,
  });
});

r.get('/:id', async (req, res) => {
  const s = await Station.findById(req.params.id).lean();
  if (!s) return res.status(404).json({ error: 'Station not found' });
  res.json(withDistance(s, HOME));
});

r.post('/', async (req, res) => {
  const s = await Station.create(req.body);
  res.status(201).json(withDistance(s.toObject(), HOME));
});

r.put('/:id', async (req, res) => {
  const s = await Station.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).lean();
  if (!s) return res.status(404).json({ error: 'Station not found' });
  res.json(withDistance(s, HOME));
});

r.delete('/:id', async (req, res) => {
  const s = await Station.findByIdAndDelete(req.params.id);
  if (!s) return res.status(404).json({ error: 'Station not found' });
  res.json({ ok: true });
});

export default r;
