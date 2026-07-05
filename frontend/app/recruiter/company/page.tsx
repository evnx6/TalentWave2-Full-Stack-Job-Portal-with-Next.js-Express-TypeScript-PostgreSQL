'use client';
import Navbar from '@/components/layout/navbar';
import CompanyProfileForm from '@/components/recruiter/CompanyProfileForm';

export default function RecruiterCompanyPage() {
  return (
    <>
      <Navbar />
      <main className="page-sm">
        <h1 className="mb-6 text-xl font-semibold">Profil Perusahaan</h1>
        <div className="card p-6">
          <CompanyProfileForm />
        </div>
      </main>
    </>
  );
}
