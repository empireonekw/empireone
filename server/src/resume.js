import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import mongoose from 'mongoose';
import multer from 'multer';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

// The type is decided by extension plus the file's first bytes, never by what the browser claims.
const TYPES = {
  '.pdf': { contentType: 'application/pdf', magic: Buffer.from('%PDF-') },
  '.doc': { contentType: 'application/msword', magic: Buffer.from([0xd0, 0xcf, 0x11, 0xe0]) },
  '.docx': {
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    magic: Buffer.from([0x50, 0x4b, 0x03, 0x04]),
  },
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES, files: 1, fields: 10, fieldSize: 16 * 1024 },
});

export function identify(file) {
  const type = TYPES[path.extname(file.originalname).toLowerCase()];
  return type && file.buffer.subarray(0, type.magic.length).equals(type.magic) ? type.contentType : null;
}

// Stored in MongoDB (GridFS), so resumes survive redeploys on hosts with temporary disks.
export const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'resumes' });

export async function saveResume(file, contentType) {
  const filename = path.basename(file.originalname).replace(/[^\w.\- ]+/g, '_').slice(-120);
  const stream = bucket().openUploadStream(filename, { metadata: { contentType } });
  await pipeline(Readable.from(file.buffer), stream);
  return { fileId: stream.id, filename, contentType, size: file.size };
}
