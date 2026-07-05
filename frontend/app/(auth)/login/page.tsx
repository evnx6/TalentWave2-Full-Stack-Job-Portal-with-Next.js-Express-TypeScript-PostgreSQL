'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import type { User } from '@/types';
import { Briefcase, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login }   = useAuth();
  const router      = useRouter();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error,   setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = await api.post<{ token: string; user: User }>('/api/auth/login', form);
      login(data.token, data.user);
      router.push(data.user.role === 'recruiter' ? '/recruiter/dashboard' : '/jobs');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">

      {/* Card */}
      <div className="card w-full max-w-sm p-8">
        {/* Logo */}
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Briefcase size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold">
            <span className="text-brand-600">Talent</span>Wave
          </span>
        </div>

        <h1 className="mb-1 text-xl font-bold text-slate-900">Selamat datang kembali</h1>
        <p className="mb-6 text-sm text-slate-500">Masuk untuk melanjutkan</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input type="email" required value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="nama@email.com"
              className="field" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="••••••••"
                className="field pr-10" />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-100 px-3 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Belum punya akun?{' '}
          <Link href="/register" className="font-medium text-brand-600 hover:text-brand-700">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  );
}