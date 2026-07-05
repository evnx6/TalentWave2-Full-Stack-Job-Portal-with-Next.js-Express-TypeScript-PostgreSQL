'use client';
import { useState } from 'react';
import Navbar from '@/components/layout/navbar';
import JobPostingForm from '@/components/recruiter/JobPostingForm';
import JobPostingsList from '@/components/recruiter/JobPostingsList';
import ApplicantsList from '@/components/recruiter/ApplicantsList';
import type { Job } from '@/types';

type View = 'list' | 'form' | 'applicants';

export default function RecruiterJobsPage() {
  const [view,        setView]        = useState<View>('list');
  const [editingJob,  setEditingJob]  = useState<Job | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [refreshKey,  setRefreshKey]  = useState(0);

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold">
            {view === 'list'
              ? 'Kelola Lowongan'
              : view === 'form'
              ? (editingJob ? 'Edit Lowongan' : 'Buat Lowongan Baru')
              : `Pelamar - ${selectedJob?.title}`}
          </h1>
          {view !== 'list' ? (
            <button onClick={() => setView('list')} className="btn-secondary">
              Kembali
            </button>
          ) : (
            <button
              onClick={() => { setEditingJob(null); setView('form'); }}
              className="btn-primary">
              + Posting Lowongan
            </button>
          )}
        </div>

        {view === 'list' && (
          <JobPostingsList
            key={refreshKey}
            onEdit={j => { setEditingJob(j); setView('form'); }}
            onViewApplicants={j => { setSelectedJob(j); setView('applicants'); }}
          />
        )}
        {view === 'form' && (
          <JobPostingForm
            initialData={editingJob}
            onSuccess={() => { setRefreshKey(k => k + 1); setView('list'); }}
          />
        )}
        {view === 'applicants' && selectedJob && (
          <ApplicantsList job={selectedJob} />
        )}
      </main>
    </>
  );
}