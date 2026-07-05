'use client';
import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import { api } from '@/lib/api';
import type { Company } from '@/types';

export default function CompanyProfileForm() {
  const [form, setForm] = useState({ name: '', description: '', website: '' });
  const [logoFile,    setLogoFile]    = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');

  useEffect(() => {
    api.get<Company>('/api/recruiter/company')
      .then(c => {
        setForm({ name: c.name, description: c.description ?? '', website: c.website ?? '' });
        if (c.logo_url) setLogoPreview(c.logo_url);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(''); setSuccess('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name',        form.name);
      fd.append('description', form.description);
      fd.append('website',     form.website);
      if (logoFile) fd.append('logo', logoFile);
      await api.upload<Company>('/api/recruiter/company', fd);
      setSuccess('Data perusahaan berhasil disimpan.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-gray-400">Memuat...</p>;

  const inp = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Logo */}
      <div>
        <label className="mb-2 block text-sm font-medium">Logo Perusahaan</label>
        <div className="flex items-center gap-4">
          {logoPreview
            ? <img src={logoPreview} alt="logo" className="h-16 w-16 rounded-lg border border-gray-200 object-contain" />
            : <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">Logo</div>
          }
          <input type="file" accept="image/*" onChange={handleLogoChange}
            className="text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-600 hover:file:bg-blue-100" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Nama Perusahaan *</label>
        <input required value={form.name}
          onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inp} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Website</label>
        <input type="url" value={form.website} placeholder="https://perusahaan.com"
          onChange={e => setForm(p => ({ ...p, website: e.target.value }))} className={inp} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Deskripsi</label>
        <textarea rows={4} value={form.description}
          placeholder="Ceritakan tentang perusahaan Anda..."
          onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={inp} />
      </div>

      {error   && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">{success}</p>}

      <button type="submit" disabled={saving}
        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
        {saving ? 'Menyimpan...' : 'Simpan'}
      </button>
    </form>
  );
}