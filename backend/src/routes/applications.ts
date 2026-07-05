import { Router, Request, Response } from 'express';
import path from 'path';
import multer from 'multer';
import pool from '../db/pool';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { uploadCV } from '../middleware/upload';
import { UPLOAD_DIR } from '../config';
import { StatusLamaran } from '../types';

const router = Router();

// POST /api/applications
router.post('/', requireAuth, (req: Request, res: Response) => {
  uploadCV.single('cv')(req, res, async (err: unknown) => {
    if (err) {
      const msg = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran CV melebihi 5MB.' : (err as Error).message;
      res.status(400).json({ message: msg }); return;
    }
    const { lowongan_id, cover_letter } = req.body as { lowongan_id?: string; cover_letter?: string };
    if (!lowongan_id || !cover_letter || !req.file) {
      res.status(400).json({ message: 'Lowongan, cover letter, dan CV wajib diisi.' }); return;
    }
    try {
      const { rows } = await pool.query(
        `INSERT INTO applications (user_id, lowongan_id, cv_url, cv_original_name, cover_letter)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [req.user!.id, lowongan_id, `/uploads/cv/${req.file.filename}`, req.file.originalname, cover_letter]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') {
        res.status(409).json({ message: 'Anda sudah melamar lowongan ini.' }); return;
      }
      console.error(err);
      res.status(500).json({ message: 'Gagal mengirim lamaran.' });
    }
  });
});

// GET /api/applications/me
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.id, a.status, a.cover_letter, a.cv_url, a.created_at, a.updated_at,
              l.title, l.location,
              c.name AS company_name
       FROM applications a
       JOIN lowongan l ON l.id = a.lowongan_id
       LEFT JOIN companies c ON c.id = l.company_id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [req.user!.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat lamaran.' });
  }
});

// GET /api/applications/:id/cv
router.get('/:id/cv', requireAuth, async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      'SELECT cv_url, cv_original_name FROM applications WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user!.id]
    );
    if (!rows.length) { res.status(404).json({ message: 'Lamaran tidak ditemukan.' }); return; }
    const filePath = path.join(UPLOAD_DIR, rows[0].cv_url.replace(/^\/uploads\//, ''));
    res.download(filePath, rows[0].cv_original_name || 'CV.pdf', (err) => {
      if (err && !res.headersSent) res.status(404).json({ message: 'File tidak ditemukan.' });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengunduh CV.' });
  }
});

// PATCH /api/applications/:id/status - admin
router.patch('/:id/status', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { status } = req.body as { status: StatusLamaran };
  const valid: StatusLamaran[] = ['menunggu', 'diproses', 'interview', 'diterima', 'ditolak'];
  if (!valid.includes(status)) { res.status(400).json({ message: 'Status tidak valid.' }); return; }
  try {
    const { rows } = await pool.query(
      'UPDATE applications SET status = $1, updated_at = now() WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!rows.length) { res.status(404).json({ message: 'Lamaran tidak ditemukan.' }); return; }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui status.' });
  }
});

export default router;