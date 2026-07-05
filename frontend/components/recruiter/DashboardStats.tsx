'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { DashboardStatsData } from '@/types';

export default function DashboardStats() {
  const [data,    setData]    = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get<DashboardStatsData>('/api/recruiter/stats')
      .then(setData)
      .catch(err => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-400">Memuat statistik...</p>;
  if (error)   return <p className="text-sm text-red-600">{error}</p>;
  if (!data)   return null;

  const cards = [
    { label: 'Total Dilihat',   value: data.totals.view,      color: 'text-blue-600',  bg: 'bg-blue-50'  },
    { label: 'Total Pelamar',   value: data.totals.apply,     color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Shortlist',       value: data.totals.shortlist, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map(c => (
          <div key={c.label} className={`rounded-xl border border-gray-200 bg-white p-5`}>
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className={`mt-1 text-3xl font-semibold ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Per-job table */}
      {data.perJob.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Per Lowongan</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-3 text-left">Posisi</th>
                <th className="px-5 py-3 text-right">Dilihat</th>
                <th className="px-5 py-3 text-right">Pelamar</th>
                <th className="px-5 py-3 text-right">Shortlist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.perJob.map(job => (
                <tr key={job.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{job.title}</td>
                  <td className="px-5 py-3 text-right text-gray-600">{job.view}</td>
                  <td className="px-5 py-3 text-right text-gray-600">{job.apply}</td>
                  <td className="px-5 py-3 text-right text-gray-600">{job.shortlist}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}