'use client';
import Navbar from '@/components/layout/navbar';
import DashboardStats from '@/components/recruiter/DashboardStats';

export default function RecruiterDashboardPage() {
  return (
    <>
      <Navbar />
      <main className="page">
        <h1 className="mb-6 text-xl font-semibold">Dashboard Recruiter</h1>
        <DashboardStats />
      </main>
    </>
  );
}
