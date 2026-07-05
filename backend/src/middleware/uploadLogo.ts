import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import path from 'path';
import crypto from 'crypto';
import { UPLOAD_DIR } from '../config';

const ALLOWED = ['image/png', 'image/jpeg', 'image/webp'];

export const uploadLogo = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, path.join(UPLOAD_DIR, 'logos')),
    filename:    (_req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname)),
  }),
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new Error('Logo harus PNG, JPG, atau WEBP.'));
  },
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});