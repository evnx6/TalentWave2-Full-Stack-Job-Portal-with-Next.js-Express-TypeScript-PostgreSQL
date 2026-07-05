import { Router, Request, Response } from 'express';
import pool from '../db/pool';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/', async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      `SELECT l.id, l.title, l.location, l.job_type, l.category,
              l.salary_min, l.salary_max, l.posted_at,
              c.name AS company_name
       FROM favorites f
       JOIN lowongan l ON l.id = f.lowongan_id
       LEFT JOIN companies c ON c.id = l.company_id
       WHERE f.user_id = $1 ORDER BY f.created_at DESC`,
      [req.user!.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat favorit.' });
  }
});

router.post('/:lowonganId', async (req: Request, res: Response) => {
  try {
    await pool.query(
      `INSERT INTO favorites (user_id, lowongan_id) VALUES ($1, $2)
       ON CONFLICT (user_id, lowongan_id) DO NOTHING`,
      [req.user!.id, req.params.lowonganId]
    );
    res.status(201).json({ message: 'Ditambahkan ke favorit.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menyimpan favorit.' });
  }
});

router.delete('/:lowonganId', async (req: Request, res: Response) => {
  try {
    await pool.query(
      'DELETE FROM favorites WHERE user_id = $1 AND lowongan_id = $2',
      [req.user!.id, req.params.lowonganId]
    );
    res.json({ message: 'Dihapus dari favorit.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus favorit.' });
  }
});

export default router;