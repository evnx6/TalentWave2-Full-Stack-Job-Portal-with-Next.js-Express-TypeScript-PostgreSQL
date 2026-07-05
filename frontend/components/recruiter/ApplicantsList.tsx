'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Applicant, Job, StatusLamaran } from '@/types';

interface Props { job: Job; }

const STATUS_OPTIONS: { value: StatusLamaran; label: string }[] = [
  { value: 'menunggu',  label: 'Menunggu'  },
  { value: 'diproses',  label: 'Diproses'  },
  { value: 'interview', label: 'Interview' },
  { value: 'diterima',  label: 'Diterima'  },
  { value: 'ditolak',   label: 'Ditolak'   },
];

const STATUS_STYLE: Record<StatusLamaran, string> = {
  menunggu:  'bg-gray-100 text-gray-600',
  diproses:  'bg-blue-100 text-blue-700',
  interview: 'bg-amber-100 text-amber-700',
  diterima:  'bg-green-100 text-green-700',
  ditolak:   'bg-red-100 text-red-600',
};

export default function ApplicantsList({ job }: Props) {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');

  useEffect(() => {
    api.get<Applicant[]>(`/api/recruiter/applications?job_id=${job.id}`)
      .then(setApplicants)
      .catch(err => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [job.id]);

  async function updateStatus(appId: string, status: StatusLamaran) {
    try {
      await api.patch(`/api/recruiter/applications/${appId}`, { status });
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    } catch (err) {
      alert((err as Error).message);
    }
  }

  if (loading) return <p className="text-sm text-gray-400">Memuat pelamar...</p>;
  if (error)   return <p className="text-sm text-red-600">{error}</p>;
  if (!applicants.length) return (
    <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
      <p className="text-sm text-gray-500">Belum ada pelamar untuk lowongan ini.</p>
    </div>
  );

  return (
    <div className="space-y-3">
      {applicants.map(app => (
        <div key={app.id} className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="font-medium text-gray-900">{app.applicant_name}</p>
              <p className="text-sm text-gray-500">{app.applicant_email}</p>
              <p className="mt-2 text-sm text-gray-700 line-clamp-2">{app.cover_letter}</p>
              <div className="mt-2 flex items-center gap-3">
                {app.cv_original_name && (
                  <a href={`/api/recruiter/applications/${app.id}/cv`}
                    target="_blank" rel="noreferrer"
                    className="text-xs text-blue-600 hover:underline">
                    📄 {app.cv_original_name}
                  </a>
                )}
                <span className="text-xs text-gray-400">
                  {new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[app.status]}`}>
                {app.status}
              </span>
              <select value={app.status}
                onChange={e => updateStatus(app.id, e.target.value as StatusLamaran)}
                className="rounded-lg border border-gray-200 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUS_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}