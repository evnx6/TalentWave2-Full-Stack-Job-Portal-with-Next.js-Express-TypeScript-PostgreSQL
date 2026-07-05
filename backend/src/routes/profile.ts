import { Router, Request, Response } from 'express';
import pool from '../db/pool';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// GET /api/profile - ambil semua data profil
router.get('/', async (req: Request, res: Response) => {
  const userId = req.user!.id;
  try {
    const [user, profile, experiences, educations, skills, certificates] = await Promise.all([
      pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [userId]),
      pool.query('SELECT * FROM user_profiles WHERE user_id = $1', [userId]),
      pool.query('SELECT * FROM experiences WHERE user_id = $1 ORDER BY start_date DESC', [userId]),
      pool.query('SELECT * FROM educations WHERE user_id = $1 ORDER BY start_year DESC', [userId]),
      pool.query('SELECT * FROM skills WHERE user_id = $1 ORDER BY created_at ASC', [userId]),
      pool.query('SELECT * FROM certificates WHERE user_id = $1 ORDER BY issued_date DESC', [userId]),
    ]);
    res.json({
      user: user.rows[0],
      profile: profile.rows[0] ?? null,
      experiences: experiences.rows,
      educations: educations.rows,
      skills: skills.rows,
      certificates: certificates.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat profil.' });
  }
});

// PUT /api/profile - update info dasar
router.put('/', async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { name, headline, about, phone, location, website } = req.body;
  try {
    if (name) {
      await pool.query('UPDATE users SET name = $1 WHERE id = $2', [name, userId]);
    }
    await pool.query(
      `INSERT INTO user_profiles (user_id, headline, about, phone, location, website, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         headline = $2, about = $3, phone = $4, location = $5, website = $6, updated_at = NOW()`,
      [userId, headline, about, phone, location, website]
    );
    res.json({ message: 'Profil berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui profil.' });
  }
});

// ── EXPERIENCES ──
router.post('/experiences', async (req: Request, res: Response) => {
  const { company, position, start_date, end_date, is_current, description } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO experiences (user_id, company, position, start_date, end_date, is_current, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.user!.id, company, position, start_date, end_date || null, is_current, description]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menyimpan pengalaman.' });
  }
});

router.put('/experiences/:id', async (req: Request, res: Response) => {
  const { company, position, start_date, end_date, is_current, description } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE experiences SET company=$1, position=$2, start_date=$3, end_date=$4, is_current=$5, description=$6
       WHERE id=$7 AND user_id=$8 RETURNING *`,
      [company, position, start_date, end_date || null, is_current, description, req.params.id, req.user!.id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengupdate pengalaman.' });
  }
});

router.delete('/experiences/:id', async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM experiences WHERE id=$1 AND user_id=$2', [req.params.id, req.user!.id]);
    res.json({ message: 'Dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus.' });
  }
});

// ── EDUCATIONS ──
router.post('/educations', async (req: Request, res: Response) => {
  const { institution, degree, field, start_year, end_year } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO educations (user_id, institution, degree, field, start_year, end_year)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user!.id, institution, degree, field, start_year, end_year]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menyimpan pendidikan.' });
  }
});

router.put('/educations/:id', async (req: Request, res: Response) => {
  const { institution, degree, field, start_year, end_year } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE educations SET institution=$1, degree=$2, field=$3, start_year=$4, end_year=$5
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [institution, degree, field, start_year, end_year, req.params.id, req.user!.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengupdate pendidikan.' });
  }
});

router.delete('/educations/:id', async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM educations WHERE id=$1 AND user_id=$2', [req.params.id, req.user!.id]);
    res.json({ message: 'Dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus.' });
  }
});

// ── SKILLS ──
router.post('/skills', async (req: Request, res: Response) => {
  const { name, level } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO skills (user_id, name, level) VALUES ($1,$2,$3) RETURNING *',
      [req.user!.id, name, level]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Gagal menyimpan skill.' });
  }
});

router.delete('/skills/:id', async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM skills WHERE id=$1 AND user_id=$2', [req.params.id, req.user!.id]);
    res.json({ message: 'Dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus.' });
  }
});

// ── CERTIFICATES ──
router.post('/certificates', async (req: Request, res: Response) => {
  const { name, issuer, issued_date, expiry_date, credential_url } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO certificates (user_id, name, issuer, issued_date, expiry_date, credential_url)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user!.id, name, issuer, issued_date || null, expiry_date || null, credential_url]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Gagal menyimpan sertifikat.' });
  }
});

router.delete('/certificates/:id', async (req: Request, res: Response) => {
  try {
    await pool.query('DELETE FROM certificates WHERE id=$1 AND user_id=$2', [req.params.id, req.user!.id]);
    res.json({ message: 'Dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus.' });
  }
});

export default router;