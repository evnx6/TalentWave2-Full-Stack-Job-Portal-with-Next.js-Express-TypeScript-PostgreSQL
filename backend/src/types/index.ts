export type UserRole = 'pelamar' | 'recruiter' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  company_id?: string | null;
}

export type StatusLamaran = 'menunggu' | 'diproses' | 'interview' | 'diterima' | 'ditolak';
export type PostingStatus  = 'draft' | 'aktif' | 'ditutup';

export interface Lowongan {
  id: string;
  title: string;
  company_name: string;
  company_id: string | null;
  recruiter_id: string | null;
  location: string;
  category: string;
  job_type: string;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  view_count: number;
  posting_status: PostingStatus;
  posted_at: string;
}

export interface Lamaran {
  id: string;
  user_id: string;
  lowongan_id: string;
  cv_url: string;
  cv_original_name: string | null;
  cover_letter: string;
  status: StatusLamaran;
  created_at: string;
  updated_at: string;
  // Kolom JOIN — diisi oleh loadOwnedApplication
  company_id?: string;
  title?: string;
  company_name?: string;
  email?: string;
  applicant_name?: string;
}

export interface Company {
  id: string;
  name: string;
  logo_url: string | null;
  description: string | null;
  website: string | null;
  created_at: string;
}