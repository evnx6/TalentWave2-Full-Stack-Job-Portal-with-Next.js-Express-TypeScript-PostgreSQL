'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Application, StatusLamaran } from '@/types';
import { FileText, Clock } from 'lucide-react';

const STATUS: Record<StatusLamaran, { label: string; cls: string }> = {
  menunggu:  { label: 'Menunggu',  cls: 'badge-gray'  },
  diproses:  { label: 'Diproses',  cls: 'badge-blue'  },
  interview: { label: 'Interview', cls: 'badge-amber' },
  diterima:  { label: 'Diterima',  cls: 'badge-green' },
  ditolak:   { label: 'Ditolak',   cls: 'badge-red'   },
};

export default function ApplicationStatus() {
  const [apps,    setApps]    = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get<Application[]>('/api/applications/me')
      .then(setApps)
      .catch(err => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-3">
      {[1,2,3].map(i => <div key={i} className="card h-20 animate-pulse bg-slate-100" />)}
    </div>
  );

  if (error) return (
    <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-600">{error}</div>
  );

  if (!apps.length) return (
    <div className="card flex flex-col items-center py-16 text-center">
      <FileText size={32} className="mb-3 text-slate-300" />
      <p className="font-medium text-slate-700">Belum ada lamaran</p>
      <p className="mt-1 text-sm text-slate-400">Cari lowongan dan mulai melamar sekarang</p>
    </div>
  );

  return (
    <div className="space-y-3">
      {apps.map(app => {
        const s = STATUS[app.status];
        return (
          <div key={app.id} className="card-hover p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 font-bold text-sm">
                  {app.company_name?.charAt(0) ?? '?'}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{app.title}</p>
                  <p className="text-sm text-slate-500 truncate">{app.company_name}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock size={11} />
                    {new Date(app.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>
              <span className={`${s.cls} shrink-0`}>{s.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}