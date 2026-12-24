import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });

let uri = process.env.MONGODB_URI;
if (!uri) {
  if (process.env.NODE_ENV === 'production') {
    console.error('MONGODB_URI is missing. Copy server/.env.example to server/.env and fill it in.');
    process.exit(1);
  }
  // Local development only: runs a private MongoDB with its data kept in server/.data
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = path.join(root, '.data');
  fs.mkdirSync(dbPath, { recursive: true });
  const mongo = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: 'wiredTiger' } });
  uri = mongo.getUri('empireone');
  console.log('Using the local development MongoDB (server/.data)');
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  console.error('Check that MongoDB is running and that MONGODB_URI has the right user, password and database.');
  process.exit(1);
}
const port = Number(process.env.PORT || 5050);
// The live server sets HOST=127.0.0.1, so only the web server in front can reach the app.
createApp().listen(port, process.env.HOST, () => console.log(`EmpireOne API on http://localhost:${port}`));
