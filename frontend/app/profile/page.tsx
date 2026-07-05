'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Navbar from '@/components/layout/navbar';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { User, Briefcase, GraduationCap, Zap, Award, Plus, Trash2, Pencil, X, Check, ExternalLink } from 'lucide-react';

// ── Types ──
interface Profile { headline?: string; about?: string; phone?: string; location?: string; website?: string; }
interface Experience { id: string; company: string; position: string; start_date: string; end_date?: string; is_current: boolean; description?: string; }
interface Education { id: string; institution: string; degree: string; field?: string; start_year?: number; end_year?: number; }
interface Skill { id: string; name: string; level: string; }
interface Certificate { id: string; name: string; issuer?: string; issued_date?: string; expiry_date?: string; credential_url?: string; }
interface ProfileData { user: { name: string; email: string }; profile: Profile | null; experiences: Experience[]; educations: Education[]; skills: Skill[]; certificates: Certificate[]; }

const TABS = [
  { id: 'info',         label: 'Info',        Icon: User           },
  { id: 'experience',   label: 'Pengalaman',  Icon: Briefcase      },
  { id: 'education',    label: 'Pendidikan',  Icon: GraduationCap  },
  { id: 'skills',       label: 'Skill',       Icon: Zap            },
  { id: 'certificates', label: 'Sertifikat',  Icon: Award          },
];

const LEVEL_BADGE: Record<string, string> = {
  pemula:    'badge-gray',
  menengah:  'badge-blue',
  mahir:     'badge-green',
};

function inp(extra = '') { return `field ${extra}`; }

// ── Info Tab ──
function InfoTab({ data, onSave }: { data: ProfileData; onSave: () => void }) {
  const [form, setForm] = useState({
    name:     data.user.name,
    headline: data.profile?.headline ?? '',
    about:    data.profile?.about ?? '',
    phone:    data.profile?.phone ?? '',
    location: data.profile?.location ?? '',
    website:  data.profile?.website ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState('');

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      await api.put('/api/profile', form);
      setMsg('Tersimpan!');
      onSave();
    } catch (err) { setMsg((err as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-1 block text-sm font-medium text-slate-700">Nama Lengkap</label>
          <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inp()} /></div>
        <div><label className="mb-1 block text-sm font-medium text-slate-700">Headline</label>
          <input value={form.headline} placeholder="mis. Frontend Developer" onChange={e => setForm(p => ({ ...p, headline: e.target.value }))} className={inp()} /></div>
        <div><label className="mb-1 block text-sm font-medium text-slate-700">Telepon</label>
          <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className={inp()} /></div>
        <div><label className="mb-1 block text-sm font-medium text-slate-700">Lokasi</label>
          <input value={form.location} placeholder="mis. Jakarta" onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className={inp()} /></div>
        <div><label className="mb-1 block text-sm font-medium text-slate-700">Website / LinkedIn</label>
          <input value={form.website} placeholder="https://" onChange={e => setForm(p => ({ ...p, website: e.target.value }))} className={inp()} /></div>
      </div>
      <div><label className="mb-1 block text-sm font-medium text-slate-700">Tentang Saya</label>
        <textarea rows={4} value={form.about} onChange={e => setForm(p => ({ ...p, about: e.target.value }))} placeholder="Ceritakan tentang diri Anda..." className={inp()} /></div>
      {msg && <p className={`text-sm ${msg === 'Tersimpan!' ? 'text-green-600' : 'text-red-600'}`}>{msg}</p>}
      <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Menyimpan...' : 'Simpan'}</button>
    </form>
  );
}

// ── Experience Tab ──
function ExperienceTab({ items, onRefresh }: { items: Experience[]; onRefresh: () => void }) {
  const empty = { company: '', position: '', start_date: '', end_date: '', is_current: false, description: '' };
  const [form,    setForm]    = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [show,    setShow]    = useState(false);

  async function save() {
    try {
      if (editing) await api.put(`/api/profile/experiences/${editing}`, form);
      else         await api.post('/api/profile/experiences', form);
      setShow(false); setEditing(null); setForm(empty); onRefresh();
    } catch (err) { alert((err as Error).message); }
  }

  async function remove(id: string) {
    if (!confirm('Hapus pengalaman ini?')) return;
    await api.delete(`/api/profile/experiences/${id}`);
    onRefresh();
  }

  function edit(item: Experience) {
    setForm({ company: item.company, position: item.position, start_date: item.start_date?.slice(0,10), end_date: item.end_date?.slice(0,10) ?? '', is_current: item.is_current, description: item.description ?? '' });
    setEditing(item.id); setShow(true);
  }

  return (
    <div className="space-y-4">
      {items.map(item => (
        <div key={item.id} className="card p-4 flex justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900">{item.position}</p>
            <p className="text-sm text-slate-500">{item.company}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {item.start_date?.slice(0,7)} – {item.is_current ? 'Sekarang' : item.end_date?.slice(0,7)}
            </p>
            {item.description && <p className="mt-1 text-sm text-slate-600">{item.description}</p>}
          </div>
          <div className="flex gap-1 shrink-0">
            <button onClick={() => edit(item)} className="btn-ghost p-1.5"><Pencil size={14} /></button>
            <button onClick={() => remove(item.id)} className="btn-ghost p-1.5 text-red-500"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}

      {show ? (
        <div className="card p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Perusahaan</label>
              <input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Posisi</label>
              <input value={form.position} onChange={e => setForm(p => ({ ...p, position: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Mulai</label>
              <input type="date" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Selesai</label>
              <input type="date" value={form.end_date} disabled={form.is_current} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))} className={inp()} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input type="checkbox" checked={form.is_current} onChange={e => setForm(p => ({ ...p, is_current: e.target.checked }))} />
            Masih bekerja di sini
          </label>
          <div><label className="mb-1 block text-xs font-medium text-slate-600">Deskripsi</label>
            <textarea rows={2} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={inp()} /></div>
          <div className="flex gap-2">
            <button onClick={save} className="btn-primary gap-1"><Check size={14} />Simpan</button>
            <button onClick={() => { setShow(false); setEditing(null); setForm(empty); }} className="btn-secondary"><X size={14} /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShow(true)} className="btn-secondary gap-1.5 w-full"><Plus size={14} />Tambah Pengalaman</button>
      )}
    </div>
  );
}

// ── Education Tab ──
function EducationTab({ items, onRefresh }: { items: Education[]; onRefresh: () => void }) {
  const empty = { institution: '', degree: '', field: '', start_year: '', end_year: '' };
  const [form, setForm] = useState(empty);
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  async function save() {
    try {
      const body = { ...form, start_year: form.start_year ? Number(form.start_year) : null, end_year: form.end_year ? Number(form.end_year) : null };
      if (editing) await api.put(`/api/profile/educations/${editing}`, body);
      else         await api.post('/api/profile/educations', body);
      setShow(false); setEditing(null); setForm(empty); onRefresh();
    } catch (err) { alert((err as Error).message); }
  }

  async function remove(id: string) {
    if (!confirm('Hapus?')) return;
    await api.delete(`/api/profile/educations/${id}`);
    onRefresh();
  }

  return (
    <div className="space-y-4">
      {items.map(item => (
        <div key={item.id} className="card p-4 flex justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900">{item.institution}</p>
            <p className="text-sm text-slate-500">{item.degree}{item.field ? ` – ${item.field}` : ''}</p>
            <p className="text-xs text-slate-400">{item.start_year} – {item.end_year ?? 'Sekarang'}</p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button onClick={() => { setForm({ institution: item.institution, degree: item.degree, field: item.field ?? '', start_year: String(item.start_year ?? ''), end_year: String(item.end_year ?? '') }); setEditing(item.id); setShow(true); }} className="btn-ghost p-1.5"><Pencil size={14} /></button>
            <button onClick={() => remove(item.id)} className="btn-ghost p-1.5 text-red-500"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
      {show ? (
        <div className="card p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Institusi</label>
              <input value={form.institution} onChange={e => setForm(p => ({ ...p, institution: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Gelar</label>
              <input value={form.degree} placeholder="S1, S2, SMA..." onChange={e => setForm(p => ({ ...p, degree: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Jurusan</label>
              <input value={form.field} onChange={e => setForm(p => ({ ...p, field: e.target.value }))} className={inp()} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="mb-1 block text-xs font-medium text-slate-600">Tahun Mulai</label>
                <input type="number" value={form.start_year} onChange={e => setForm(p => ({ ...p, start_year: e.target.value }))} className={inp()} /></div>
              <div><label className="mb-1 block text-xs font-medium text-slate-600">Tahun Selesai</label>
                <input type="number" value={form.end_year} onChange={e => setForm(p => ({ ...p, end_year: e.target.value }))} className={inp()} /></div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="btn-primary gap-1"><Check size={14} />Simpan</button>
            <button onClick={() => { setShow(false); setEditing(null); setForm(empty); }} className="btn-secondary"><X size={14} /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShow(true)} className="btn-secondary gap-1.5 w-full"><Plus size={14} />Tambah Pendidikan</button>
      )}
    </div>
  );
}

// ── Skills Tab ──
function SkillsTab({ items, onRefresh }: { items: Skill[]; onRefresh: () => void }) {
  const [name,  setName]  = useState('');
  const [level, setLevel] = useState('menengah');
  const [show,  setShow]  = useState(false);

  async function save() {
    if (!name.trim()) return;
    try {
      await api.post('/api/profile/skills', { name, level });
      setName(''); setShow(false); onRefresh();
    } catch (err) { alert((err as Error).message); }
  }

  async function remove(id: string) {
    await api.delete(`/api/profile/skills/${id}`);
    onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {items.map(s => (
          <div key={s.id} className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${LEVEL_BADGE[s.level] ?? 'badge-gray'}`}>
            {s.name}
            <button onClick={() => remove(s.id)} className="ml-1 hover:text-red-600"><X size={12} /></button>
          </div>
        ))}
      </div>
      {show ? (
        <div className="card p-4 flex gap-3 items-end">
          <div className="flex-1"><label className="mb-1 block text-xs font-medium text-slate-600">Nama Skill</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="mis. React, Python..." className={inp()} /></div>
          <div className="w-36"><label className="mb-1 block text-xs font-medium text-slate-600">Level</label>
            <select value={level} onChange={e => setLevel(e.target.value)} className={inp()}>
              <option value="pemula">Pemula</option>
              <option value="menengah">Menengah</option>
              <option value="mahir">Mahir</option>
            </select></div>
          <button onClick={save} className="btn-primary gap-1"><Check size={14} />Tambah</button>
          <button onClick={() => setShow(false)} className="btn-secondary"><X size={14} /></button>
        </div>
      ) : (
        <button onClick={() => setShow(true)} className="btn-secondary gap-1.5 w-full"><Plus size={14} />Tambah Skill</button>
      )}
    </div>
  );
}

// ── Certificates Tab ──
function CertificatesTab({ items, onRefresh }: { items: Certificate[]; onRefresh: () => void }) {
  const empty = { name: '', issuer: '', issued_date: '', expiry_date: '', credential_url: '' };
  const [form, setForm] = useState(empty);
  const [show, setShow] = useState(false);

  async function save() {
    try {
      await api.post('/api/profile/certificates', form);
      setForm(empty); setShow(false); onRefresh();
    } catch (err) { alert((err as Error).message); }
  }

  async function remove(id: string) {
    if (!confirm('Hapus?')) return;
    await api.delete(`/api/profile/certificates/${id}`);
    onRefresh();
  }

  return (
    <div className="space-y-4">
      {items.map(c => (
        <div key={c.id} className="card p-4 flex justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900">{c.name}</p>
            {c.issuer && <p className="text-sm text-slate-500">{c.issuer}</p>}
            {c.issued_date && <p className="text-xs text-slate-400">Diterbitkan: {c.issued_date?.slice(0,10)}</p>}
            {c.credential_url && (
              <a href={c.credential_url} target="_blank" rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-brand-600 hover:underline">
                <ExternalLink size={11} />Lihat Sertifikat
              </a>
            )}
          </div>
          <button onClick={() => remove(c.id)} className="btn-ghost p-1.5 text-red-500 shrink-0"><Trash2 size={14} /></button>
        </div>
      ))}
      {show ? (
        <div className="card p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Nama Sertifikat</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Penerbit</label>
              <input value={form.issuer} onChange={e => setForm(p => ({ ...p, issuer: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Tanggal Terbit</label>
              <input type="date" value={form.issued_date} onChange={e => setForm(p => ({ ...p, issued_date: e.target.value }))} className={inp()} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-600">Tanggal Kadaluarsa</label>
              <input type="date" value={form.expiry_date} onChange={e => setForm(p => ({ ...p, expiry_date: e.target.value }))} className={inp()} /></div>
            <div className="sm:col-span-2"><label className="mb-1 block text-xs font-medium text-slate-600">URL Sertifikat</label>
              <input value={form.credential_url} placeholder="https://..." onChange={e => setForm(p => ({ ...p, credential_url: e.target.value }))} className={inp()} /></div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="btn-primary gap-1"><Check size={14} />Simpan</button>
            <button onClick={() => setShow(false)} className="btn-secondary"><X size={14} /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShow(true)} className="btn-secondary gap-1.5 w-full"><Plus size={14} />Tambah Sertifikat</button>
      )}
    </div>
  );
}

// ── Main Page ──
export default function ProfilePage() {
  const { user: authUser } = useAuth();
  const [data,    setData]    = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('info');

  async function load() {
    try {
      const d = await api.get<ProfileData>('/api/profile');
      setData(d);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) return (
    <>
      <Navbar />
      <main className="page"><div className="card h-64 animate-pulse bg-slate-100" /></main>
    </>
  );

  if (!data) return (
    <>
      <Navbar />
      <main className="page"><p className="text-sm text-red-600">Gagal memuat profil.</p></main>
    </>
  );

  const initials = data.user.name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <>
      <Navbar />
      <main className="page pb-24 sm:pb-8">
        {/* Header */}
        <div className="card mb-6 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 text-xl font-bold">
              {initials}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{data.user.name}</h1>
              {data.profile?.headline && <p className="text-sm text-slate-500">{data.profile.headline}</p>}
              <p className="text-xs text-slate-400">{data.user.email}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all
                ${tab === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              <Icon size={14} />{label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="card p-6">
          {tab === 'info'         && <InfoTab data={data} onSave={load} />}
          {tab === 'experience'   && <ExperienceTab items={data.experiences} onRefresh={load} />}
          {tab === 'education'    && <EducationTab items={data.educations} onRefresh={load} />}
          {tab === 'skills'       && <SkillsTab items={data.skills} onRefresh={load} />}
          {tab === 'certificates' && <CertificatesTab items={data.certificates} onRefresh={load} />}
        </div>
      </main>
    </>
  );
}