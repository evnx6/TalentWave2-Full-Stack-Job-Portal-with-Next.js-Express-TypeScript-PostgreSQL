import { AuthUser, Lowongan, Lamaran } from './index';

d// src/types/express.d.ts
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: 'pelamar' | 'recruiter' | 'admin';
        company_id?: string | null;
      };
      job?: any;
      application?: any;
    }
  }
}

export {};