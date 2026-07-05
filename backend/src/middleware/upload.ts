import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import path from 'path';
import crypto from 'crypto';
import { UPLOAD_DIR } from '../config';

export const uploadCV = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, path.join(UPLOAD_DIR, 'cv')),
    filename:    (_req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname)),
  }),
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    file.mimetype === 'application/pdf' ? cb(null, true) : cb(new Error('CV harus berupa file PDF.'));
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});