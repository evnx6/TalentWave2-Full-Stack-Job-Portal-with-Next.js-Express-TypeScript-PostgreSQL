import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthUser } from '../types';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Anda harus login terlebih dahulu.' });
    return;
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET as string) as AuthUser;
    next();
  } catch {
    res.status(401).json({ message: 'Sesi tidak valid atau sudah berakhir.' });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Akses ditolak.' });
    return;
  }
  next();
}