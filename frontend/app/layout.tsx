import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title:       'TalentWave – Temukan Pekerjaan Impian',
  description: 'Platform pencari kerja & rekrutmen terpercaya',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}