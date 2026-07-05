'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import ProfileMenu from '@/components/layout/ProfilMenu';
import { Briefcase, Heart, FileText, Building2, LayoutDashboard } from 'lucide-react';

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active   = pathname === href || pathname.startsWith(href + '/');
  return (
    <Link href={href}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors
        ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">

        <Link href={user?.role === 'recruiter' ? '/recruiter/dashboard' : '/jobs'}
          className="flex items-center gap-2 text-base font-semibold shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600">
            <Briefcase size={14} className="text-white" />
          </div>
          <span><span className="text-brand-600">Talent</span>Wave</span>
        </Link>

        <nav className="hidden sm:flex items-center gap-1">
          {/* Pelamar */}
          {user?.role === 'pelamar' && (
            <>
              <NavLink href="/jobs"><Briefcase size={14} />Lowongan</NavLink>
              <NavLink href="/applications"><FileText size={14} />Lamaran Saya</NavLink>
              <NavLink href="/favorites"><Heart size={14} />Favorit</NavLink>
            </>
          )}
          {/* Recruiter */}
          {user?.role === 'recruiter' && (
            <>
              <NavLink href="/recruiter/dashboard"><LayoutDashboard size={14} />Dashboard</NavLink>
              <NavLink href="/recruiter/jobs"><Briefcase size={14} />Kelola Lowongan</NavLink>
              <NavLink href="/recruiter/company"><Building2 size={14} />Perusahaan</NavLink>
            </>
          )}
          {/* Guest */}
          {!user && (
            <NavLink href="/jobs"><Briefcase size={14} />Lowongan</NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <ProfileMenu user={user} onLogout={logout} />
          ) : (
            <>
              <Link href="/login" className="btn-ghost hidden sm:inline-flex">Masuk</Link>
              <Link href="/register" className="btn-primary">Daftar</Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile bottom nav */}
      {user?.role === 'pelamar' && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-100 bg-white pb-safe">
          {[
            { href: '/jobs',         label: 'Lowongan', Icon: Briefcase },
            { href: '/applications', label: 'Lamaran',  Icon: FileText  },
            { href: '/favorites',    label: 'Favorit',  Icon: Heart     },
          ].map(({ href, label, Icon }) => (
            <Link key={href} href={href}
              className="flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium text-slate-500 hover:text-brand-600">
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </div>
      )}

      {user?.role === 'recruiter' && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-100 bg-white pb-safe">
          {[
            { href: '/recruiter/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
            { href: '/recruiter/jobs',      label: 'Lowongan',  Icon: Briefcase       },
            { href: '/recruiter/company',   label: 'Perusahaan',Icon: Building2       },
          ].map(({ href, label, Icon }) => (
            <Link key={href} href={href}
              className="flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium text-slate-500 hover:text-brand-600">
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
