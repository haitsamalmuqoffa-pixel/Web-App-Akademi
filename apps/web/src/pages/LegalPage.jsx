import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout.jsx';

export function LegalPage({ kind = 'privacy' }) {
  const isPrivacy = kind === 'privacy';
  const sections = isPrivacy
    ? [
        { title: '1. Data yang dikumpulkan', body: 'Kami menyimpan nama, alamat email, nomor WhatsApp, riwayat pendaftaran kelas, penanda halaman PDF, dan catatan ibaroh yang disimpan peserta untuk menghadirkan layanan ruang belajar sinkron dan pengingat jadwal Zoom.' },
        { title: '2. Penggunaan data belajar', body: 'Riwayat tontonan dan interaksi terjemah hanya digunakan untuk melanjutkan posisi belajar terakhir serta memperbaiki akurasi materi kajian akademi.' },
        { title: '3. Perlindungan akses', body: 'Tautan Zoom dan rekaman kajian berbayar diperuntukkan bagi peserta terdaftar dan tidak dibagikan kepada pihak luar tanpa izin.' }
      ]
    : [
        { title: '1. Akses kelas dan rekaman', body: 'Akses kelas aktif segera setelah transaksi terverifikasi. Rekaman kajian dan paket bundling dapat diakses kembali melalui dasbor akun peserta.' },
        { title: '2. Penggunaan kitab PDF dan Tasyjir', body: "Hasil unduhan Tasyjir (PNG, SVG, PDF) dan modul kajian boleh dicetak untuk keperluan muthala'ah pribadi serta catatan majelis ilmu dengan tetap menjaga atribusi akademi." },
        { title: '3. Etika majelis daring', body: 'Peserta menjaga adab bermajelis di sesi Zoom, WhatsApp Group, dan Telegram Akademi Taufiqul Mubtadiin.' }
      ];

  return (
    <PublicLayout activeNav="">
      <main className="f-wrap" style={{ padding: '56px 0 88px', maxWidth: 780 }}>
        <span className="f-badge f-badge--blue">Dokumen Resmi</span>
        <h1 className="f-display-lg" style={{ margin: '14px 0 12px' }}>
          {isPrivacy ? 'Kebijakan Privasi' : 'Ketentuan Layanan'}
        </h1>
        <p className="f-subhead">
          {isPrivacy
            ? 'Berlaku untuk seluruh layanan web, kelas Live Zoom, dan Kelas Rekaman Akademi Taufiqul Mubtadiin.'
            : 'Ketentuan penggunaan kelas Live Zoom, Kelas Rekaman, kitab PDF, dan Tasyjir Akademi Taufiqul Mubtadiin.'}
        </p>

        <div className="f-card" style={{ marginTop: 26, display: 'grid', gap: 18 }}>
          {sections.map(s => (
            <div key={s.title}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 600, margin: '0 0 6px' }}>{s.title}</h2>
              <p style={{ margin: 0, color: 'var(--ink-muted)', lineHeight: 1.65 }}>{s.body}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="f-btn f-btn--secondary" to="/">&larr; Kembali ke Beranda</Link>
          <Link className="f-btn f-btn--primary" to="/katalog">Lihat Kelas Rekaman</Link>
        </div>
      </main>
    </PublicLayout>
  );
}
