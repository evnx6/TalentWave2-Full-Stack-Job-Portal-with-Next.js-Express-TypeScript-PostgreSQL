'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/navbar';
import FavoriteButton from '@/components/shared/FavoriteButton';
import { api } from '@/lib/api';
import type { Job } from '@/types';

export default function FavoritesPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Job[]>('/api/favorites')
      .then(setJobs)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="page pb-24 sm:pb-8">
        <h1 className="mb-6 text-xl font-semibold">Lowongan Favorit</h1>
        {loading && <p className="text-sm text-gray-400">Memuat...</p>}
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job.id} className="card-hover flex items-center justify-between p-5">
              <Link href={/jobs/} className="flex-1">
                <p className="font-medium">{job.title}</p>
                <p className="text-sm text-slate-500">{job.company_name} · {job.location}</p>
              </Link>
              <FavoriteButton lowonganId={job.id} initialSaved />
            </div>
          ))}
          {!loading && !jobs.length && <p className="text-sm text-slate-500">Belum ada favorit.</p>}
        </div>
      </main>
    </>
  );
}