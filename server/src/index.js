import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import { seedIfEmpty } from './seed.js';
import stations from './routes/stations.js';
import misc from './routes/misc.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/stations', stations);
app.use('/api', misc);

// turn validation / cast errors into readable 400s
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    const msg = err.errors ? Object.values(err.errors).map((e) => e.message).join(' ') : 'Invalid value.';
    return res.status(400).json({ error: msg });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

const port = process.env.PORT || 5000;
await connectDB();
await seedIfEmpty();
app.listen(port, () => console.log(`[api] http://localhost:${port}`));
