export function escapeHtml(str: unknown = ''): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderPrintableKitabHtml(kitab: {
  title: string;
  arabicTitle: string;
  author: string;
  totalPages: number;
  excerptAr: string;
  excerptId: string;
}): string {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(kitab.title)} — Akademi Taufiqul Mubtadiin</title>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:wght@500;600&family=Amiri:wght@400;700&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>body{font-family:'Hanken Grotesk',sans-serif;background:#faf5e8;color:#16120c;margin:0;padding:42px}
.sheet{max-width:780px;margin:0 auto;background:#fffdf7;border:1.5px solid #c99a4a;border-radius:16px;padding:40px 44px}
.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #d9c597;padding-bottom:16px;margin-bottom:24px}
.ar{font-family:'Amiri',serif;direction:rtl;text-align:right;font-size:28px;line-height:2.1;background:#f7efe0;padding:20px 24px;border-radius:12px;border-right:4px solid #c99a4a}
.id{font-size:16px;line-height:1.75;color:#332b22;margin-top:18px}
@media print{body{background:#fff;padding:0}.no-print{display:none}}</style></head>
<body><div class="sheet"><div class="hdr"><div><strong style="color:#8a6112;letter-spacing:.08em;font-size:12px">AKADEMI TAUFIQUL MUBTADIIN</strong>
<h1 style="font-family:'Newsreader',serif;margin:4px 0 0;font-size:28px">${escapeHtml(kitab.title)}</h1><p style="margin:4px 0 0;color:#665a47;font-size:14px">${escapeHtml(kitab.author)} · ${Number(kitab.totalPages || 0)} Halaman</p></div>
<button class="no-print" onclick="window.print()" style="background:#111;color:#f9dc95;border:1px solid #c99a4a;padding:10px 18px;border-radius:10px;cursor:pointer;font-weight:600">Cetak / Simpan PDF</button></div>
<p style="font-family:'Amiri',serif;font-size:32px;text-align:center;color:#7d5514;margin:0 0 20px">${escapeHtml(kitab.arabicTitle)}</p>
<div class="ar">${escapeHtml(kitab.excerptAr)}</div><p class="id"><strong>Terjemah Indonesia:</strong><br>${escapeHtml(kitab.excerptId)}</p>
<p style="margin-top:34px;padding-top:14px;border-top:1px solid #e6d7b5;font-size:12px;color:#786a54;display:flex;justify-content:space-between"><span>Menyelaraskan Iman, Islam, dan Ihsan</span><span>Pustaka Digital Akademi Taufiqul Mubtadiin</span></p></div></body></html>`;
}

export function renderCertificateHtml(cert: {
  studentName: string;
  programTitle: string;
  trackLabel: string;
  certificateNo: string;
}): string {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>E-Sertifikat ${escapeHtml(cert.certificateNo)} — Akademi Taufiqul Mubtadiin</title>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,500;0,600;1,400&family=Mrs+Saint+Delafield&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>body{margin:0;padding:36px;background:#080807;font-family:'Hanken Grotesk',sans-serif;display:grid;place-items:center;min-height:100vh}
.cert{max-width:860px;width:100%;background:radial-gradient(80% 60% at 50% 10%,rgba(233,184,90,.2),transparent 72%),linear-gradient(180deg,#161512,#0a0a09);color:#fafafa;border:2px solid #c99a4a;border-radius:24px;padding:52px 48px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.7)}
.cert img{width:68px;height:68px;object-fit:contain;margin-bottom:14px}
h1{font-family:'Newsreader',serif;font-size:44px;font-weight:500;margin:14px 0 8px;color:#fce8b2}
.sig{font-family:'Mrs Saint Delafield',cursive;font-size:42px;color:#e9b85a;margin:22px 0 6px}
@media print{body{background:#fff;padding:0}.no-print{display:none}}</style></head>
<body><div class="cert"><img src="/shared/logo-akademi-mark.png" alt="Logo Akademi Taufiqul Mubtadiin">
<div style="letter-spacing:.16em;font-size:12px;color:#f9dc95;font-weight:600">AKADEMI TAUFIQUL MUBTADIIN</div>
<p style="color:#b8b2a6;margin:8px 0 2px">Syahadah Khataman Kajian Kitab Turots</p>
<h1>${escapeHtml(cert.studentName)}</h1>
<p style="font-size:18px;color:#e9b85a;margin:10px 0 18px">Telah menuntaskan kajian <strong>${escapeHtml(cert.programTitle)}</strong> (${escapeHtml(cert.trackLabel)})</p>
<p style="color:#a3a19b;font-size:13.5px;max-width:56ch;margin:0 auto">Menyelaraskan Iman, Islam, dan Ihsan · Nomor Verifikasi Resmi: <strong style="color:#fce8b2">${escapeHtml(cert.certificateNo)}</strong></p>
<div class="sig">Akademi Taufiqul Mubtadiin</div>
<p style="margin:0 0 24px;font-size:12px;color:#8e8a80">Berdiri 1 Ramadhan 2025 · akademitm.id</p>
<button class="no-print" onclick="window.print()" style="background:linear-gradient(180deg,#fbe3a6,#d49a3a);color:#111;border:0;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer">Cetak / Simpan PDF</button></div></body></html>`;
}
