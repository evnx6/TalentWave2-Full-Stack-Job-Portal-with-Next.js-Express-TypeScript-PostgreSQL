import { Router, Request, Response, NextFunction } from 'express';
import pool from '../db/pool';
import { requireAuth } from '../middleware/auth';
import { requireRecruiter, attachCompany } from '../middleware/recruiter';

const router = Router();
router.use(requireAuth, requireRecruiter, attachCompany);

function needsCompany(req: Request, res: Response, next: NextFunction): void {
  if (!req.user!.company_id) {
    res.status(400).json({ message: 'Lengkapi profil perusahaan terlebih dahulu.' }); return;
  }
  next();
}

async function loadOwnedJob(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM lowongan WHERE id=$1 AND company_id=$2',
      [req.params.id, req.user!.company_id]
    );
    if (!rows.length) { res.status(404).json({ message: 'Lowongan tidak ditemukan.' }); return; }
    req.job = rows[0]; next();
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memverifikasi lowongan.' }); }
}

// GET /api/recruiter/jobs
router.get('/', needsCompany, async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      `SELECT l.id, l.title, l.location, l.category, l.job_type,
              l.posting_status, l.view_count, l.posted_at,
              COUNT(a.id) AS applicant_count
       FROM lowongan l LEFT JOIN lamaran a ON a.lowongan_id = l.id
       WHERE l.company_id=$1 GROUP BY l.id ORDER BY l.posted_at DESC`,
      [req.user!.company_id]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memuat lowongan.' }); }
});

// POST /api/recruiter/jobs
router.post('/', needsCompany, async (req: Request, res: Response) => {
  const { title, location, category, job_type, salary_min, salary_max, description } = req.body;
  if (!title || !location || !category || !job_type || !description) {
    res.status(400).json({ message: 'Semua field wajib diisi.' }); return;
  }
  try {
    const company = await pool.query('SELECT name FROM companies WHERE id=$1', [req.user!.company_id]);
    const { rows } = await pool.query(
      `INSERT INTO lowongan
         (title,company_name,company_id,recruiter_id,location,category,job_type,salary_min,salary_max,description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [title, company.rows[0].name, req.user!.company_id, req.user!.id,
       location, category, job_type, salary_min || null, salary_max || null, description]
    );
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal membuat lowongan.' }); }
});

// PUT /api/recruiter/jobs/:id
router.put('/:id', loadOwnedJob, async (req: Request, res: Response) => {
  const { title, location, category, job_type, salary_min, salary_max, description, posting_status } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE lowongan SET
         title=COALESCE($1,title), location=COALESCE($2,location), category=COALESCE($3,category),
         job_type=COALESCE($4,job_type), salary_min=COALESCE($5,salary_min),
         salary_max=COALESCE($6,salary_max), description=COALESCE($7,description),
         posting_status=COALESCE($8,posting_status)
       WHERE id=$9 RETURNING *`,
      [title, location, category, job_type, salary_min, salary_max, description, posting_status, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memperbarui lowongan.' }); }
});

// DELETE /api/recruiter/jobs/:id
router.delete('/:id', loadOwnedJob, async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM lowongan WHERE id=$1', [req.params.id]);
    res.json({ message: 'Lowongan dihapus.' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal menghapus lowongan.' }); }
});

// GET /api/recruiter/jobs/:id/applicants
router.get('/:id/applicants', loadOwnedJob, async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.id, a.status, a.cover_letter, a.cv_original_name, a.created_at,
              u.name AS applicant_name, u.email AS applicant_email
       FROM lamaran a JOIN users u ON u.id=a.user_id
       WHERE a.lowongan_id=$1 ORDER BY a.created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memuat pelamar.' }); }
});

export default router;