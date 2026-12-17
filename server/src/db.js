import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
let memoryServer = null;

/**
 * Connects to MONGO_URI if provided, otherwise starts a local MongoDB
 * that stores its files in server/.data so data survives restarts.
 */
export async function connectDB() {
  let uri = process.env.MONGO_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.join(here, '..', '.data');
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: 'wiredTiger', port: 27018 },
    });
    uri = memoryServer.getUri('voltway');
    console.log('[db] using built-in MongoDB (data in server/.data)');
  }
  await mongoose.connect(uri);
  console.log('[db] connected');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop({ doCleanup: false });
}
