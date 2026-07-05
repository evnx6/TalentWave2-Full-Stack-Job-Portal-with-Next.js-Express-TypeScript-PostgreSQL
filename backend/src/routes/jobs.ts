import { Router, Request, Response } from 'express';
import pool from '../db/pool';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { keyword = '', location = '', category = '', job_type = '', page = '1', limit = '10' } =
    req.query as Record<string, string>;

  const conditions: string[] = [`l.posting_status = 'aktif'`];
  const values: unknown[] = [];
  let i = 1;

  if (keyword)  { conditions.push(`(l.title ILIKE $${i} OR c.name ILIKE $${i})`); values.push(`%${keyword}%`); i++; }
  if (location) { conditions.push(`l.location ILIKE $${i}`); values.push(`%${location}%`); i++; }
  if (category) { conditions.push(`l.category = $${i}`);     values.push(category); i++; }
  if (job_type) { conditions.push(`l.job_type = $${i}`);     values.push(job_type); i++; }

  const where  = `WHERE ${conditions.join(' AND ')}`;
  const offset = (Number(page) - 1) * Number(limit);

  try {
    const [data, count] = await Promise.all([
      pool.query(
        `SELECT l.id, l.title, c.name AS company_name, l.location, l.category,
                l.job_type, l.salary_min, l.salary_max, l.posted_at, l.view_count
         FROM lowongan l
         LEFT JOIN companies c ON c.id = l.company_id
         ${where} ORDER BY l.posted_at DESC LIMIT $${i} OFFSET $${i + 1}`,
        [...values, limit, offset]
      ),
      pool.query(
        `SELECT COUNT(*) FROM lowongan l LEFT JOIN companies c ON c.id = l.company_id ${where}`,
        values
      ),
    ]);
    res.json({ data: data.rows, total: Number(count.rows[0].count), page: Number(page), limit: Number(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat lowongan.' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      `UPDATE lowongan l SET view_count = view_count + 1
       WHERE l.id = $1
       RETURNING l.*, (SELECT name FROM companies WHERE id = l.company_id) AS company_name`,
      [req.params.id]
    );
    if (!rows.length) { res.status(404).json({ message: 'Lowongan tidak ditemukan.' }); return; }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat detail lowongan.' });
  }
});

export default router;
