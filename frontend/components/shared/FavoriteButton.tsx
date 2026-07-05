'use client';
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { api } from '@/lib/api';

interface Props {
  lowonganId:    string;
  initialSaved?: boolean;
}

export default function FavoriteButton({ lowonganId, initialSaved = false }: Props) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy,  setBusy]  = useState(false);

  async function toggle() {
    setBusy(true);
    const next = !saved;
    setSaved(next);
    try {
      if (next) await api.post(`/api/favorites/${lowonganId}`, {});
      else      await api.delete(`/api/favorites/${lowonganId}`);
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button onClick={toggle} disabled={busy}
      aria-label={saved ? 'Hapus favorit' : 'Simpan favorit'}
      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all disabled:opacity-50
        ${saved
          ? 'bg-red-50 text-red-500 hover:bg-red-100'
          : 'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600'}`}>
      <Heart size={15} className={saved ? 'fill-red-500' : ''} />
    </button>
  );
}