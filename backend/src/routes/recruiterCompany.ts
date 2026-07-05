import { Router, Request, Response } from 'express';
import pool from '../db/pool';
import { requireAuth } from '../middleware/auth';
import { requireRecruiter, attachCompany } from '../middleware/recruiter';

const router = Router();
router.use(requireAuth, requireRecruiter, attachCompany);

router.get('/', async (req: Request, res: Response) => {
  if (!req.user!.company_id) {
    res.json({ totals: { view: 0, apply: 0, shortlist: 0 }, perJob: [] }); return;
  }
  try {
    const { rows } = await pool.query(
      `SELECT l.id, l.title, l.view_count,
              COUNT(a.id) AS total_apply,
              COUNT(a.id) FILTER (WHERE a.status IN ('diproses','interview','diterima')) AS total_shortlist
       FROM lowongan l LEFT JOIN lamaran a ON a.lowongan_id=l.id
       WHERE l.company_id=$1 GROUP BY l.id ORDER BY l.posted_at DESC`,
      [req.user!.company_id]
    );
    const perJob = rows.map(r => ({
      id: r.id, title: r.title,
      view: r.view_count, apply: Number(r.total_apply), shortlist: Number(r.total_shortlist),
    }));
    const totals = perJob.reduce((acc, j) => ({
      view: acc.view + j.view, apply: acc.apply + j.apply, shortlist: acc.shortlist + j.shortlist,
    }), { view: 0, apply: 0, shortlist: 0 });
    res.json({ totals, perJob });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Gagal memuat statistik.' }); }
});

export default router;