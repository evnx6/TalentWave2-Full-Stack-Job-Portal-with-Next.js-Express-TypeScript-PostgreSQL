export type UserRole       = 'pelamar' | 'recruiter' | 'admin';
export type StatusLamaran = 'menunggu' | 'diproses' | 'interview' | 'diterima' | 'ditolak';
export type PostingStatus = 'draft' | 'aktif' | 'ditutup';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company_id?: string | null;
}

export interface Job {
  id: string;
  title: string;
  company_name: string;
  location: string;
  category: string;
  job_type: string;
  salary_min: number | null;
  salary_max: number | null;
  description?: string;
  posted_at: string;
  posting_status?: PostingStatus;
  view_count?: number;
  applicant_count?: number;
}

export interface JobSearchResult {
  data: Job[];
  total: number;
  page: number;
  limit: number;
}

export interface Application {
  id: string;
  status: StatusLamaran;
  cover_letter: string;
  cv_url?: string;
  cv_original_name?: string | null;
  created_at: string;
  updated_at?: string;
  title: string;
  company_name: string;
  location: string;
}

export interface Applicant {
  id: string;
  status: StatusLamaran;
  cover_letter: string;
  cv_original_name: string | null;
  created_at: string;
  applicant_name: string;
  applicant_email: string;
}

export interface Company {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  logo_url: string | null;
}

export interface JobStat {
  id: string;
  title: string;
  view: number;
  apply: number;
  shortlist: number;
}

export interface DashboardStatsData {
  totals:  { view: number; apply: number; shortlist: number };
  perJob:  JobStat[];
}