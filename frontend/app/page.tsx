'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/navbar';
import FavoriteButton from '@/components/shared/FavoriteButton';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import type { Job, JobSearchResult } from '@/types';
import { Search, MapPin, Briefcase, ChevronRight, TrendingUp } from 'lucide-react';

function formatSalary(min: number | null, max: number | null) {
  const fmt = (n: number) =>
    n >= 1_000_000 ? `${(n / 1_000_000).toFixed(0)}jt` : `${(n / 1_000).toFixed(0)}rb`;
  if (min && max) return `Rp ${fmt(min)} – ${fmt(max)}`;
  if (min) return `Rp ${fmt(min)}+`;
  if (max) return `s/d Rp ${fmt(max)}`;
  return null;
}

const TYPE_BADGE: Record<string, string> = {
  'full-time': 'badge-blue',
  'part-time': 'badge-amber',
  'remote':    'badge-green',
  'kontrak':   'badge-gray',
};

export default function JobsPage() {
  const { user }                   = useAuth();
  const [keyword,  setKeyword]     = useState('');
  const [location, setLocation]    = useState('');
  const [jobType,  setJobType]     = useState('');
  const [result,   setResult]      = useState<JobSearchResult | null>(null);
  const [loading,  setLoading]     = useState(false);
  const [error,    setError]       = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ keyword, location, job_type: jobType });
      setResult(await api.get<JobSearchResult>(`/api/jobs?${params}`));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [keyword, location, jobType]);

  useEffect(() => {
    const t = setTimeout(fetchJobs, 400);
    return () => clearTimeout(t);
  }, [fetchJobs]);

  return (
    <>
      <Navbar />
      <main className="page pb-24 sm:pb-8">

        {/* Hero search bar */}
        <div className="mb-8">
          <h1 className="mb-1 text-2xl font-bold text-slate-900">Temukan Pekerjaan Impian</h1>
          <p className="mb-5 text-sm text-slate-500">Ribuan lowongan menunggu Anda</p>

          <div className="card p-3 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={keyword} onChange={e => setKeyword(e.target.value)}
                placeholder="Posisi atau perusahaan..."
                className="field pl-9" />
            </div>
            <div className="relative w-full sm:w-44">
              <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={location} onChange={e => setLocation(e.target.value)}
                placeholder="Lokasi"
                className="field pl-9" />
            </div>
            <select value={jobType} onChange={e => setJobType(e.target.value)}
              className="field w-full sm:w-36">
              <option value="">Semua tipe</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="remote">Remote</option>
              <option value="kontrak">Kontrak</option>
            </select>
          </div>
        </div>

        {/* Result header */}
        {result && !loading && (
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <TrendingUp size={14} />
            <span>{result.total} lowongan ditemukan</span>
          </div>
        )}

        {loading && (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="card h-24 animate-pulse bg-slate-100" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-600">{error}</div>
        )}

        {/* Job list */}
        {!loading && (
          <div className="space-y-2">
            {result?.data.map((job: Job) => {
              const salary = formatSalary(job.salary_min, job.salary_max);
              const badge  = TYPE_BADGE[job.job_type] ?? 'badge-gray';
              return (
                <div key={job.id}
                  className="card-hover flex items-center gap-4 p-4 sm:p-5 group">

                  {/* Company avatar */}
                  <div className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 font-bold text-sm">
                    {job.company_name.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <Link href={`/jobs/${job.id}`} className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate group-hover:text-brand-700 transition-colors">
                          {job.title}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500 truncate">
                          {job.company_name} · {job.location}
                        </p>
                      </div>
                      <ChevronRight size={16} className="shrink-0 text-slate-300 group-hover:text-brand-500 transition-colors mt-0.5" />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className={badge}>{job.job_type}</span>
                      {job.category && <span className="badge-gray">{job.category}</span>}
                      {salary && <span className="text-xs text-slate-400">{salary}</span>}
                    </div>
                  </Link>

                  {user?.role === 'pelamar' && (
                    <div className="shrink-0">
                      <FavoriteButton lowonganId={job.id} />
                    </div>
                  )}
                </div>
              );
            })}

            {result && result.data.length === 0 && (
              <div className="card flex flex-col items-center py-16 text-center">
                <Briefcase size={32} className="mb-3 text-slate-300" />
                <p className="font-medium text-slate-700">Tidak ada lowongan yang cocok</p>
                <p className="mt-1 text-sm text-slate-400">Coba ubah kata kunci atau filter pencarian</p>
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}