'use client';

import { useState, type FormEvent } from 'react';
import CVUpload from './CVUpload';
import { api } from '@/lib/api';
import type { Application } from '@/types';

interface Props {
  lowonganId: string;
  onSuccess:  (app: Application) => void;
}

export default function ApplyForm({ lowonganId, onSuccess }: Props) {
  const [coverLetter, setCoverLetter] = useState('');
  const [cvFile,      setCvFile]      = useState<File | null>(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!cvFile)              { setError('Unggah CV terlebih dahulu.');    return; }
    if (!coverLetter.trim())  { setError('Cover letter wajib diisi.');     return; }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('lowongan_id',  lowonganId);
      fd.append('cover_letter', coverLetter);
      fd.append('cv',           cvFile);

      const data = await api.upload<Application>('/api/applications', fd);
      onSuccess(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <CVUpload onFileSelected={setCvFile} />

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Cover Letter</label>
        <textarea
          rows={5}
          value={coverLetter}
          onChange={e => setCoverLetter(e.target.value)}
          placeholder="Ceritakan mengapa Anda cocok untuk posisi ini..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={submitting}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
        {submitting ? 'Mengirim...' : 'Kirim Lamaran'}
      </button>
    </form>
  );
}