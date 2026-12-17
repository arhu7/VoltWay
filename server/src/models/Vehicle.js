import mongoose from 'mongoose';
import { CONNECTORS } from './Station.js';

// Single-user prototype: one vehicle profile document.
const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'MG ZS EV', trim: true, maxlength: 60 },
    year: { type: Number, default: 2023, min: 2010, max: 2030 },
    connector: { type: String, enum: CONNECTORS, default: 'CCS2' },
    rangeKm: { type: Number, default: 248, min: 50, max: 1000 },
    capacityKwh: { type: Number, default: 51, min: 10, max: 200 },
    batteryPct: { type: Number, default: 78, min: 0, max: 100 },
    minPowerKw: { type: Number, default: 50, enum: [0, 50, 150] },
    reservePct: { type: Number, default: 15, enum: [10, 15, 20, 25] },
  },
  { timestamps: true }
);

export default mongoose.model('Vehicle', vehicleSchema);
