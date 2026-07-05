import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db/pool';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// ==================== SETUP UPLOAD FILE ====================
const uploadsDir = path.join(__dirname, '../../public/uploads/avatars');

// Buat folder jika belum ada
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Maksimal 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Hanya file gambar (jpg, png, dll) yang diizinkan'));
    }
  }
});

// ==================== KONFIGURASI JWT ====================
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-123';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

// ==================== REGISTER ====================
router.post('/register', upload.single('avatar'), async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, role } = req.body;
  const avatarFile = req.file;

  if (!name || !email || !password) {
    res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    return;
  }

  const allowedRoles = ['pelamar', 'recruiter'];
  const userRole = allowedRoles.includes(role ?? '') ? role : 'pelamar';

  try {
    const hash = await bcrypt.hash(password, 12);

    // Simpan path avatar jika ada
    let avatarUrl: string | null = null;
    if (avatarFile) {
      avatarUrl = `/uploads/avatars/${avatarFile.filename}`;
    }

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, avatar_url)
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, name, email, role, avatar_url`,
      [name, email, hash, userRole, avatarUrl]
    );
    
    const user = result.rows[0];
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES as any }
    );
    
    res.status(201).json({ token, user });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(409).json({ message: 'Email sudah terdaftar.' });
      return;
    }
    console.error(err);
    res.status(500).json({ message: 'Gagal mendaftar.' });
  }
});

// ==================== LOGIN (tetap sama) ====================
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email dan password wajib diisi.' });
    return;
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      res.status(401).json({ message: 'Email atau password salah.' });
      return;
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES as jwt.SignOptions['expiresIn'] }
    );
    
    const { password_hash, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal login.' });
  }
});

export default router;