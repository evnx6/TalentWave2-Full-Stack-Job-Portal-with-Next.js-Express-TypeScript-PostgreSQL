'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, ChevronDown, UserCircle } from 'lucide-react';
import type { User } from '@/types';

interface Props { user: User; onLogout: () => void; }

export default function ProfileMenu({ user, onLogout }: Props) {
  const [open, setOpen] = useState(false);
  const ref             = useRef<HTMLDivElement>(null);
  const router          = useRouter();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const dashPath = user.role === 'recruiter' ? '/recruiter/dashboard' : '/jobs';

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(p => !p)}
        className="flex items-center gap-2 rounded-lg px-3 py-1.5 hover:bg-slate-100 transition-colors">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
          {initials}
        </span>
        <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
        <ChevronDown size={15} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg z-50">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-medium text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <button onClick={() => { setOpen(false); router.push('/profile'); }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <UserCircle size={15} /> Profil Saya
          </button>
          <button onClick={() => { setOpen(false); router.push(dashPath); }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <LayoutDashboard size={15} />
            {user.role === 'recruiter' ? 'Dashboard' : 'Lowongan Kerja'}
          </button>
          <button onClick={() => { setOpen(false); onLogout(); }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
            <LogOut size={15} /> Keluar
          </button>
        </div>
      )}
    </div>
  );
}