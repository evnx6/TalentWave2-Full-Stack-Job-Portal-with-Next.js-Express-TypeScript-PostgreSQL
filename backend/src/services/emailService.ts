import nodemailer from 'nodemailer';
import { StatusLamaran } from '../types';

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   Number(process.env.SMTP_PORT ?? 587),
  secure: false,
  auth:   { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const LABEL: Record<StatusLamaran, string> = {
  menunggu: 'Menunggu',
  diproses: 'Diproses',
  interview:'Interview',
  diterima: 'Diterima',
  ditolak:  'Ditolak',
};

export async function sendStatusChangeEmail(params: {
  to: string; name: string; jobTitle: string; companyName: string; newStatus: StatusLamaran;
}): Promise<void> {
  try {
    await transporter.sendMail({
      from:    '"TalentWave" <no-reply@talentwave.com>',
      to:      params.to,
      subject: `Status lamaran Anda untuk ${params.jobTitle} diperbarui`,
      html: `
        <p>Halo ${params.name},</p>
        <p>Status lamaran Anda untuk posisi <strong>${params.jobTitle}</strong>
        di <strong>${params.companyName}</strong> telah diperbarui menjadi:
        <strong>${LABEL[params.newStatus]}</strong>.</p>
        <p>Login ke TalentWave untuk melihat detailnya.</p>
      `,
    });
  } catch (err) {
    // Kegagalan email tidak boleh menggagalkan update status
    console.error('[email] gagal kirim:', (err as Error).message);
  }
}