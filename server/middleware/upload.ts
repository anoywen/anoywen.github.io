import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { UPLOADS_DIR } from '../db';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB per image

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
    const randomName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`;
    cb(null, randomName);
  },
});

export const uploadImages = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Only JPG and PNG image files are allowed.'));
      return;
    }
    cb(null, true);
  },
});

/**
 * Safely deletes a locally uploaded image file inside UPLOADS_DIR while preventing path traversal.
 */
export function deleteUploadedFile(imageUrl: string): void {
  if (!imageUrl.startsWith('/uploads/') || imageUrl.startsWith('/uploads/seed/')) return;
  const filename = imageUrl.slice('/uploads/'.length);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup errors on missing/locked files
    }
  }
}
