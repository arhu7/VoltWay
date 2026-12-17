import mongoose from 'mongoose';

const place = { name: String, lat: Number, lng: Number };

const tripSchema = new mongoose.Schema(
  {
    from: place,
    to: place,
    batteryPct: { type: Number, min: 0, max: 100 },
    distanceKm: Number,
    durationMin: Number,
    stops: Number,
  },
  { timestamps: true }
);

export default mongoose.model('Trip', tripSchema);
