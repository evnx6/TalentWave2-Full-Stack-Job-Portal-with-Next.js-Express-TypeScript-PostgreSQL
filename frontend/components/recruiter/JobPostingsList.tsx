'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Job } from '@/types';

interface Props {
  onEdit:            (job: Job) => void;
  onViewApplicants:  (job: Job) => void;
}

const STATUS_STYLE: Record<string, string> = {
  draft:    'bg-gray-100 text-gray-600',
  aktif:    'bg-green-100 text-green-700',
  ditutup:  'bg-red-100 text-red-600',
};

export default function JobPostingsList({ onEdit, onViewApplicants }: Props) {
  const [jobs,    setJobs]    = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get<Job[]>('/api/recruiter/jobs')
      .then(setJobs)
      .catch(err => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm('Hapus lowongan ini?')) return;
    try {
      await api.delete(`/api/recruiter/jobs/${id}`);
      setJobs(prev => prev.filter(j => j.id !== id));
    } catch (err) {
      alert((err as Error).message);
    }
  }

  if (loading) return <p className="text-sm text-gray-400">Memuat lowongan...</p>;
  if (error)   return <p className="text-sm text-red-600">{error}</p>;
  if (!jobs.length) return (
    <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
      <p className="text-sm text-gray-500">Belum ada lowongan. Klik "+ Posting Lowongan" untuk mulai.</p>
    </div>
  );

  return (
    <div className="space-y-3">
      {jobs.map(job => (
        <div key={job.id} className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-900">{job.title}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[job.posting_status ?? 'draft']}`}>
                  {job.posting_status}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-gray-500">{job.location} · {job.job_type}</p>
              <p className="mt-1 text-xs text-gray-400">
                {job.applicant_count ?? 0} pelamar · {job.view_count ?? 0} dilihat
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => onViewApplicants(job)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                Pelamar
              </button>
              <button onClick={() => onEdit(job)}
                className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50">
                Edit
              </button>
              <button onClick={() => handleDelete(job.id)}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
                Hapus
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}