import { Request, Response, NextFunction } from 'express';
import pool from '../db/pool';

export function requireRecruiter(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role !== 'recruiter' && req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Akses hanya untuk recruiter.' });
    return;
  }
  next();
}

export async function attachCompany(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await pool.query(
      'SELECT id FROM companies WHERE recruiter_id = $1',
      [req.user!.id]
    );
    if (result.rows.length > 0) {
      req.user!.company_id = result.rows[0].id;
    }
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat data perusahaan.' });
  }
}