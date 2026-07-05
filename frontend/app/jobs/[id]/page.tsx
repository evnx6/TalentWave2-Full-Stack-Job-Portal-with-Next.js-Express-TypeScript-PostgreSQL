'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import FavoriteButton from '@/components/shared/FavoriteButton';
import ApplyForm from '@/components/shared/ApplyForm';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import type { Job, Application } from '@/types';
import { MapPin, Briefcase, Tag, Banknote, Calendar, CheckCircle2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function formatSalary(min: number | null, max: number | null) {
  const fmt = (n: number) => `Rp ${n.toLocaleString('id')}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  if (max) return `s/d ${fmt(max)}`;
  return 'Tidak dicantumkan';
}

export default function JobDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const { user } = useAuth();
  const router   = useRouter();
  const [job,      setJob]      = useState<Job | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [showForm, setShowForm] = useState(false);
  const [applied,  setApplied]  = useState(false);

  useEffect(() => {
    api.get<Job>(`/api/jobs/${id}`)
      .then(setJob)
      .catch(err => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <>
      <Navbar />
      <main className="page">
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="card h-24 animate-pulse bg-slate-100" />)}
        </div>
      </main>
    </>
  );

  if (error || !job) return (
    <>
      <Navbar />
      <main className="page">
        <div className="card p-8 text-center">
          <p className="text-sm text-red-600">{error || 'Lowongan tidak ditemukan.'}</p>
          <Link href="/jobs" className="btn-secondary mt-4 inline-flex">← Kembali</Link>
        </div>
      </main>
    </>
  );

  const meta = [
    { Icon: MapPin,    text: job.location              },
    { Icon: Briefcase, text: job.job_type              },
    { Icon: Tag,       text: job.category              },
    { Icon: Banknote,  text: formatSalary(job.salary_min, job.salary_max) },
    { Icon: Calendar,  text: new Date(job.posted_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
  ];

  return (
    <>
      <Navbar />
      <main className="page pb-24 sm:pb-8">

        {/* Back */}
        <Link href="/jobs" className="btn-ghost mb-4 inline-flex gap-1.5 -ml-2">
          <ArrowLeft size={15} /> Semua Lowongan
        </Link>

        <div className="grid gap-4 lg:grid-cols-3">

          {/* Main */}
          <div className="lg:col-span-2 space-y-4">
            {/* Header card */}
            <div className="card p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 font-bold text-lg">
                    {job.company_name.charAt(0)}
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-slate-900">{job.title}</h1>
                    <p className="mt-0.5 text-sm text-slate-500">{job.company_name}</p>
                  </div>
                </div>
                {user?.role === 'pelamar' && <FavoriteButton lowonganId={job.id} />}
              </div>

              {/* Meta */}
              <div className="mt-4 flex flex-wrap gap-3">
                {meta.map(({ Icon, text }) => text && (
                  <span key={text} className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Icon size={13} className="text-slate-400" />{text}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <div className="mt-5">
                {applied ? (
                  <div className="flex items-center gap-2 text-sm font-medium text-green-600">
                    <CheckCircle2 size={16} /> Lamaran berhasil dikirim!
                  </div>
                ) : user?.role === 'pelamar' && !showForm ? (
                  <button onClick={() => setShowForm(true)} className="btn-primary px-6 py-2.5">
                    Lamar Sekarang
                  </button>
                ) : !user ? (
                  <button onClick={() => router.push('/login')} className="btn-primary px-6 py-2.5">
                    Login untuk Melamar
                  </button>
                ) : null}
              </div>
            </div>

            {/* Apply form */}
            {showForm && !applied && (
              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900">Kirim Lamaran</h2>
                  <button onClick={() => setShowForm(false)} className="btn-ghost text-xs">Batal</button>
                </div>
                <ApplyForm lowonganId={job.id} onSuccess={() => { setApplied(true); setShowForm(false); }} />
              </div>
            )}

            {/* Description */}
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-slate-900">Deskripsi Pekerjaan</h2>
              <div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-wrap leading-relaxed">
                {job.description ?? 'Tidak ada deskripsi.'}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="mb-3 text-sm font-semibold text-slate-700">Ringkasan</h3>
              <ul className="space-y-3">
                {meta.map(({ Icon, text }) => text && (
                  <li key={text} className="flex items-center gap-2.5 text-sm">
                    <Icon size={14} className="shrink-0 text-brand-500" />
                    <span className="text-slate-600">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}