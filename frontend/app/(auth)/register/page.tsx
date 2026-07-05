'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import type { User } from '@/types';
import { Briefcase, UserCircle2, Building2, Upload } from 'lucide-react';

export default function RegisterPage() {
  const { login } = useAuth();
  const router = useRouter();
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'pelamar' as 'pelamar' | 'recruiter',
  });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // max 2MB
        setError('Ukuran file maksimal 2MB');
        return;
      }
      setAvatar(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('email', form.email);
    formData.append('password', form.password);
    formData.append('role', form.role);
    if (avatar) {
      formData.append('avatar', avatar);
    }

    try {
      const data = await api.post<{ token: string; user: User }>('/api/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      login(data.token, data.user);
      router.push(data.user.role === 'recruiter' ? '/recruiter/dashboard' : '/jobs');
    } catch (err: any) {
      setError(err.response?.data?.message || (err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const isRecruiter = form.role === 'recruiter';
  const label = isRecruiter ? 'Logo Perusahaan' : 'Foto Profil';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-8">
      <div className="card w-full max-w-sm p-8">
        {/* Logo TalentWave */}
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Briefcase size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold">
            <span className="text-brand-600">Talent</span>Wave
          </span>
        </div>

        <h1 className="mb-1 text-xl font-bold text-slate-900">Buat akun baru</h1>
        <p className="mb-6 text-sm text-slate-500">Bergabung dan temukan peluang terbaik</p>

        {/* Role selector */}
        <div className="mb-5 grid grid-cols-2 gap-2">
          {[
            { value: 'pelamar', label: 'Pencari Kerja', Icon: UserCircle2 },
            { value: 'recruiter', label: 'Recruiter', Icon: Building2 },
          ].map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setForm(p => ({ ...p, role: value as 'pelamar' | 'recruiter' }));
                setAvatar(null);
                setPreview(null);
              }}
              className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-xs font-medium transition-all
                ${form.role === value
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Nama Lengkap</label>
            <input
              required
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="John Doe"
              className="field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="nama@email.com"
              className="field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              placeholder="Min. 6 karakter"
              className="field"
            />
          </div>

          {/* Upload Foto / Logo */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {label} (Opsional)
            </label>
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-slate-400 transition-colors">
              {preview ? (
                <img src={preview} alt="Preview" className="w-24 h-24 object-cover rounded-lg mb-3" />
              ) : (
                <Upload className="w-10 h-10 text-slate-400 mb-2" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="avatar-upload"
              />
              <label
                htmlFor="avatar-upload"
                className="cursor-pointer text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Pilih gambar
              </label>
              <p className="text-xs text-slate-500 mt-1">PNG, JPG, max 2MB</p>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-100 px-3 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5"
          >
            {loading ? 'Mendaftar...' : 'Buat Akun'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}