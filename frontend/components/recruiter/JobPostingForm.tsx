'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Job } from '@/types';

interface Props {
  initialData?: Job | null;
  onSuccess:    () => void;
}

const EMPTY = {
  title: '', location: '', category: '', job_type: 'full-time',
  salary_min: '', salary_max: '', description: '', posting_status: 'aktif',
};

export default function JobPostingForm({ initialData, onSuccess }: Props) {
  const [form, setForm] = useState({
    title:          initialData?.title          ?? '',
    location:       initialData?.location       ?? '',
    category:       initialData?.category       ?? '',
    job_type:       initialData?.job_type       ?? 'full-time',
    salary_min:     initialData?.salary_min?.toString() ?? '',
    salary_max:     initialData?.salary_max?.toString() ?? '',
    description:    initialData?.description    ?? '',
    posting_status: initialData?.posting_status ?? 'aktif',
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = {
        ...form,
        salary_min: form.salary_min ? Number(form.salary_min) : null,
        salary_max: form.salary_max ? Number(form.salary_max) : null,
      };
      if (initialData) {
        await api.put(`/api/recruiter/jobs/${initialData.id}`, body);
      } else {
        await api.post('/api/recruiter/jobs', body);
      }
      onSuccess();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const input = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Judul Posisi *</label>
          <input required value={form.title} onChange={e => set('title', e.target.value)} className={input} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Lokasi *</label>
          <input required value={form.location} onChange={e => set('location', e.target.value)} className={input} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Kategori *</label>
          <input required value={form.category} onChange={e => set('category', e.target.value)}
            placeholder="mis. Teknologi, Keuangan" className={input} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Tipe Pekerjaan</label>
          <select value={form.job_type} onChange={e => set('job_type', e.target.value)} className={input}>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="remote">Remote</option>
            <option value="kontrak">Kontrak</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Gaji Min (Rp)</label>
          <input type="number" value={form.salary_min} onChange={e => set('salary_min', e.target.value)} className={input} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Gaji Max (Rp)</label>
          <input type="number" value={form.salary_max} onChange={e => set('salary_max', e.target.value)} className={input} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Deskripsi *</label>
        <textarea required rows={6} value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Tulis deskripsi pekerjaan, kualifikasi, dan keuntungan..."
          className={input} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Status</label>
        <select value={form.posting_status} onChange={e => set('posting_status', e.target.value)} className={`w-48 ${input}`}>
          <option value="draft">Draft</option>
          <option value="aktif">Aktif</option>
          <option value="ditutup">Ditutup</option>
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={saving}
        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
        {saving ? 'Menyimpan...' : initialData ? 'Simpan Perubahan' : 'Posting Lowongan'}
      </button>
    </form>
  );
}