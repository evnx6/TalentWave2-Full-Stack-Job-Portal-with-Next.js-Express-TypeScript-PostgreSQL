'use client';

import { useState, type ChangeEvent } from 'react';

interface Props { onFileSelected: (file: File | null) => void; }

export default function CVUpload({ onFileSelected }: Props) {
  const [error, setError]       = useState('');
  const [fileName, setFileName] = useState('');

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf')     { setError('File harus PDF.');       onFileSelected(null); return; }
    if (file.size > 5 * 1024 * 1024)         { setError('Maks 5MB.');             onFileSelected(null); return; }
    setError(''); setFileName(file.name); onFileSelected(file);
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">CV (PDF, maks 5MB)</label>
      <input type="file" accept="application/pdf" onChange={handleChange}
        className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-600 hover:file:bg-blue-100" />
      {fileName && <p className="mt-1 text-xs text-gray-500">✓ {fileName}</p>}
      {error    && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}