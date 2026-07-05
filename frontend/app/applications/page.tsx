'use client';
import Navbar from '@/components/layout/navbar';
import ApplicationStatus from '@/components/shared/ApplicationStatus';

export default function ApplicationsPage() {
  return (
    <>
      <Navbar />
      <main className="page pb-24 sm:pb-8">
        <h1 className="mb-6 text-xl font-semibold">Lamaran Saya</h1>
        <ApplicationStatus />
      </main>
    </>
  );
}
