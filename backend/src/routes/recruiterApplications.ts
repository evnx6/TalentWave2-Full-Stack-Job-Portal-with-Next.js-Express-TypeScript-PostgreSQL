import { Router, Request, Response, NextFunction } from 'express';
import path from 'path';
import pool from '../db/pool';
import { requireAuth } from '../middleware/auth';
import { requireRecruiter, attachCompany } from '../middleware/recruiter';
import { sendStatusChangeEmail } from '../services/emailService';
import { UPLOAD_DIR } from '../config';
import { StatusLamaran } from '../types';

const router = Router();
router.use(requireAuth, requireRecruiter, attachCompany);

async function loadOwnedApplication(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { rows } = await pool.query(
      `SELECT a.*, l.company_id, l.title, l.company_name, u.email, u.name AS applicant_name
       FROM lamaran a JOIN lowongan l ON l.id=a.lowongan_id JOIN users u ON u.id=a.user_id
       WHERE a.id=$1 AND l.company_id=$2`,
      [req.params.id, req.user!.company_id]
    );
    if (!rows.length) { res.status(404).json({ message: 'Lamaran tidak ditemukan.' }); return; }
    req.application = rows[0]; next();
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memverifikasi lamaran.' }); }
}

// GET /api/recruiter/applications/:id/cv — unduh CV pelamar (privat)
router.get('/:id/cv', loadOwnedApplication, (req: Request, res: Response) => {
  const app = req.application!;
  const filePath = path.join(UPLOAD_DIR, app.cv_url.replace(/^\/uploads\//, ''));
  res.download(filePath, app.cv_original_name || 'CV.pdf', (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: 'File CV tidak ditemukan.' });
  });
});

// PATCH /api/recruiter/applications/:id/status
router.patch('/:id/status', loadOwnedApplication, async (req: Request, res: Response) => {
  const { status } = req.body as { status: StatusLamaran };
  const valid: StatusLamaran[] = ['menunggu', 'diproses', 'interview', 'diterima', 'ditolak'];
  if (!valid.includes(status)) { res.status(400).json({ message: 'Status tidak valid.' }); return; }

  try {
    const { rows } = await pool.query(
      'UPDATE lamaran SET status=$1, updated_at=now() WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    const app = req.application!;
    sendStatusChangeEmail({
      to: app.email!, name: app.applicant_name!,
      jobTitle: app.title!, companyName: app.company_name!, newStatus: status,
    });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memperbarui status.' }); }
});

export default router;