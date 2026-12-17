import mongoose from 'mongoose';

export const CONNECTORS = ['CCS2', 'Type 2', 'CHAdeMO', 'GB/T'];
export const STATUSES = ['Available', 'Busy', 'Offline'];

const stationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, required: true, trim: true, maxlength: 80 },
    city: { type: String, default: 'Karachi', trim: true },
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 },
    connectors: {
      type: [{ type: String, enum: CONNECTORS }],
      validate: (v) => v.length > 0,
    },
    powerKw: { type: Number, required: true, min: 3, max: 400 },
    pricePerKwh: { type: Number, min: 0 }, // Rs; optional when unknown
    bays: { type: Number, default: 2, min: 1, max: 20 },
    baysFree: { type: Number, default: 1, min: 0 },
    status: { type: String, enum: STATUSES, default: 'Available' },
    hours: { type: String, default: 'Open 24 hours' },
  },
  { timestamps: true }
);

// keep the status consistent with free bays
stationSchema.pre('validate', function (next) {
  if (this.baysFree > this.bays) this.baysFree = this.bays;
  next();
});

export default mongoose.model('Station', stationSchema);
