import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EXTERNAL_CHECKOUT_LINKS, PROGRAMS, formatRupiah } from '@akademi/shared/data';
import { getProgramCategory } from '@akademi/shared/prefs';
import { useProgramQuery } from '../hooks/useCatalog.js';
import { PublicLayout } from '../components/PublicLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { normalizeAsset } from '../components/CheckoutDrawer.jsx';
import { useCheckout } from '../context/CheckoutContext.jsx';

const RISALAH_START_MS = new Date('2027-02-09T15:40:00+07:00').getTime();

function splitCountdown(targetMs) {
  const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
  return {
    days: Math.floor(diffSec / 86400),
    hours: Math.floor((diffSec % 86400) / 3600),
    minutes: Math.floor((diffSec % 3600) / 60),
    seconds: diffSec % 60,
  };
}

export function DetailKelasPage() {
  const { openCheckout } = useCheckout();
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('slug') || 'khataman-risalah-jamiah';
  const [openChap, setOpenChap] = useState(0);
  const [cd, setCd] = useState(() => splitCountdown(RISALAH_START_MS));

  useEffect(() => {
    const t = setInterval(() => setCd(splitCountdown(RISALAH_START_MS)), 1000);
    return () => clearInterval(t);
  }, []);

  const fallbackProg = PROGRAMS.find(p => p.slug === slug || p.id === slug) || PROGRAMS[0];
  const { data: programRes } = useProgramQuery(slug, {
    placeholderData: { program: fallbackProg, lessons: [] },
  });
  const prog = programRes?.program || fallbackProg;

  const trackLabel = prog.trackLabel || prog.track_label || 'Kajian';
  const isRisalah = prog.slug === 'khataman-risalah-jamiah' || prog.id === 'prg_risalah_jamiah';
  const sessions = Number(prog.sessions || prog.sessions_count || (isRisalah ? 10 : 6));
  const cover = normalizeAsset(prog.coverImage || prog.cover_image);
  const lessonId = prog.lessonId || prog.lesson_id || 'lsn_risalah_jamiah_01';
  const previewUrl = `/belajar?lesson=${encodeURIComponent(lessonId)}&preview=1&slug=${encodeURIComponent(prog.slug)}`;
  const orig = prog.originalPrice || prog.original_price || (isRisalah ? 70000 : null);
  const lynkCheckoutUrl = isRisalah ? EXTERNAL_CHECKOUT_LINKS.risalahJamiah : null;
  const learners = Number(prog.quotaFilled || prog.quota_filled || 120);
  const half = Math.max(2, Math.ceil(sessions / 2));

  const teacherName = prog.teacher || 'Ust. Muhammad Setyo Nugroho, Lc., M.H.';
  const teacherTitle = prog.teacherTitle || 'Pengasuh Akademi Taufiqul Mubtadiin';
  const teacherPhoto = normalizeAsset(prog.teacherPhoto || 'shared/ustadz-setyo-nugroho.webp');
  const scheduleDisplay =
    prog.schedule ||
    (isRisalah
      ? '1 – 10 Ramadhan (9 – 19 Februari 2027) · Setiap Hari 15.40 – 17.00 WIB'
      : prog.format || 'Akses Selamanya');

  const chapters = isRisalah
    ? [
        {
          title: 'Bagian 1: Fondasi Iman & Pokok Islam (Sesi 1–5 · 1–5 Ramadhan / 9–13 Feb 2027)',
          count: '5 Sesi',
          items: [
            { title: "1. Muqaddimah Kitab Risalah Jami'ah, Sanad & Biografi Muallif", duration: '15.40–17.00 WIB', preview: true },
            { title: '2. Rukun Iman (Bag. 1): Iman kepada Allah, Malaikat & Kitab-Kitab', duration: '15.40–17.00 WIB', preview: true },
            { title: '3. Rukun Iman (Bag. 2): Rasul, Hari Akhir & Takdir Baik-Buruk', duration: '15.40–17.00 WIB', preview: false },
            { title: '4. Rukun Islam & Makna Dua Kalimat Syahadat dalam Kehidupan', duration: '15.40–17.00 WIB', preview: false },
            { title: '5. Fikih Thaharah: Najis, Istinja, dan Fardhu Wudhu', duration: '15.40–17.00 WIB', preview: false }
          ]
        },
        {
          title: 'Bagian 2: Ibadah Harian, Ihsan & Khataman (Sesi 6–10 · 6–10 Ramadhan / 14–19 Feb 2027)',
          count: '5 Sesi',
          items: [
            { title: '6. Pembatal Wudhu, Mandi Wajib, Tayammum & Haid Ringkas', duration: '15.40–17.00 WIB', preview: false },
            { title: '7. Syarat Sah & Rukun Shalat (Qauli, Fi’li, dan Qalbi)', duration: '15.40–17.00 WIB', preview: false },
            { title: '8. Pembatal Shalat, Shalat Berjamaah & Fikih Zakat–Puasa–Haji', duration: '15.40–17.00 WIB', preview: false },
            { title: '9. Hakikat Ihsan, Menjaga Anggota Tubuh & Tazkiyatun Nafs', duration: '15.40–17.00 WIB', preview: false },
            { title: '10. Muraja’ah Tasyjir Lengkap, Doa Khataman & Ijazah Sanad Kitab', duration: '15.40–17.00 WIB', preview: false }
          ]
        }
      ]
    : [
        {
          title: `Bab 1: Muqaddimah, Biografi Muallif & Pokok Pembahasan (${half} Sesi)`,
          count: `${half} Sesi`,
          items: [
            { title: `1. Pengantar Kitab ${prog.title} & Manhaj Belajar`, duration: '24:15', preview: true },
            { title: '2. Pemetaan Istilah Kunci & Pembacaan Matan Arab', duration: '31:40', preview: true },
            ...Array.from({ length: Math.max(0, half - 2) }, (_, i) => ({
              title: `${i + 3}. Pendalaman Pasal Utama & Faidah Syarah (Bag. ${i + 1})`,
              duration: '36:20',
              preview: false
            }))
          ]
        },
        {
          title: `Bab 2: Penerapan Hukum, Muraja'ah & Tasyjir Khataman (${Math.max(1, sessions - half)} Sesi)`,
          count: `${Math.max(1, sessions - half)} Sesi`,
          items: Array.from({ length: Math.max(1, sessions - half) }, (_, i) => ({
            title: `${half + i + 1}. Studi Kasus, Tanya Jawab & Kesimpulan Mind Map`,
            duration: '40:10',
            preview: false
          }))
        }
      ];

  return (
    <PublicLayout activeNav={slug === 'khataman-risalah-jamiah' ? 'terbaru' : 'katalog'}>
      <main className="f-wrap dk-main">
        <nav className="dk-crumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span>&rsaquo;</span>
          <Link to="/katalog">Kelas</Link>
          <span>&rsaquo;</span>
          <Link to={`/katalog?track=${encodeURIComponent(prog.track || prog.curriculum_track || 'all')}`}>{trackLabel}</Link>
          <span>&rsaquo;</span>
          <strong style={{ color: 'var(--ink)' }}>{prog.title}</strong>
        </nav>

        <div className="dk-grid">
          <div className="dk-left">
            <section>
              <span className="f-badge f-badge--gold">{trackLabel} · {getProgramCategory(prog)}</span>
              <h1 className="dk-title">{prog.title}</h1>
              {(prog.arabicTitle || prog.arabic_title) && (
                <p className="ar-text" style={{ margin: '0 0 10px', fontSize: 24, color: 'var(--brand-gold)', textAlign: 'left', direction: 'rtl' }}>
                  {prog.arabicTitle || prog.arabic_title}
                </p>
              )}
              <p className="f-subhead">{prog.synopsis}</p>
              <div className="dk-meta-row">
                {!isRisalah && (
                  <span><Icon name="sparkles" size={14} /> <strong style={{ color: 'var(--ink)' }}>4.9</strong> · Terverifikasi</span>
                )}
                <span><Icon name="users" size={14} /> {learners}+ Peserta Terdaftar</span>
                <span><Icon name="video" size={14} /> {sessions} Sesi Kajian</span>
                <span><Icon name="clock" size={14} /> {scheduleDisplay}</span>
              </div>
            </section>

            <section className="f-card">
              <h2 style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>Tentang Kelas Ini</h2>
              <p style={{ margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.68, fontSize: 14.5 }}>
                {prog.title} karya {prog.author} disajikan secara terstruktur dalam {sessions} pertemuan ({prog.formatDetail || prog.format_detail || prog.format}). Peserta memperoleh ruang belajar 3-panel yang menyinkronkan rekaman kajian, naskah PDF kitab Arab, terjemah otomatis, dan peta konsep Tasyjir.
              </p>
              <div className="dk-highlights">
                <div className="dk-hl-card">
                  <Icon name="book-open" size={18} style={{ color: 'var(--brand-gold)' }} />
                  <h3>Bacaan Ibaroh</h3>
                  <p>Pembacaan teks Arab berharakat beserta uraian mufradat dan kaidah kunci.</p>
                </div>
                <div className="dk-hl-card">
                  <Icon name="sparkles" size={18} style={{ color: 'var(--brand-gold)' }} />
                  <h3>Syarah &amp; Terjemah</h3>
                  <p>Terjemah otomatis tersimpan per paragraf yang selaras dengan syarah ustadz.</p>
                </div>
                <div className="dk-hl-card">
                  <Icon name="network" size={18} style={{ color: 'var(--brand-gold)' }} />
                  <h3>Mind Map Bab</h3>
                  <p>Peta konsep Tasyjir otomatis 5 gaya layout yang dapat diunduh PNG/SVG/PDF.</p>
                </div>
              </div>
            </section>

            <section>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>Silabus &amp; Kurikulum</h2>
                <span className="f-caption">{chapters.length} Bab · {sessions} Sesi Kajian</span>
              </div>
              <div className="syl-list">
                {chapters.map((ch, idx) => {
                  const open = openChap === idx;
                  return (
                    <div key={ch.title} className={`syl-item ${open ? 'is-open' : ''}`}>
                      <button type="button" className="syl-head" onClick={() => setOpenChap(open ? -1 : idx)}>
                        <span>{ch.title}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--brand-gold)', fontSize: 12.5 }}>
                          {ch.count} <Icon name="chevron-down" size={15} />
                        </span>
                      </button>
                      {open && (
                        <div className="syl-body">
                          {ch.items.map(s => (
                            <div key={s.title} className="syl-row">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Icon name={s.preview ? 'play-circle' : 'shield'} size={15} style={{ color: s.preview ? 'var(--brand-gold)' : 'var(--ink-subtle)' }} />
                                {s.preview ? (
                                  <Link to={previewUrl}>{s.title}</Link>
                                ) : (
                                  <span>{s.title}</span>
                                )}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none' }}>
                                {s.preview && <Link className="f-badge f-badge--gold" to={previewUrl}>Pratinjau</Link>}
                                <span className="f-caption f-num">{s.duration}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="f-card">
              <h2 style={{ margin: '0 0 14px', fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>Profil Pengajar &amp; Muallif</h2>
              <div className="ustadz-box">
                <div className="ustadz-avatar">
                  <img src={teacherPhoto} alt={teacherName} />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 3px', fontSize: 17 }}>{teacherName}</h3>
                  <span style={{ fontSize: 13, color: 'var(--brand-gold)', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    {teacherTitle}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', display: 'block', marginBottom: 8 }}>
                    Muallif Kitab: {prog.author}
                  </span>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                    Disampaikan secara runtut dengan metode talaqqi kitab kuning bersanad yang memadukan ketelitian gramatika Arab, pemahaman istilah fikih/akidah klasik, serta aplikasi kontekstual keseharian peserta.
                  </p>
                </div>
              </div>
            </section>

            {!isRisalah && (
              <section>
                <h2 style={{ margin: '0 0 14px', fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>Ulasan Peserta</h2>
                <div className="review-grid">
                  <article className="review-card">
                    <div className="review-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                    <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                      “Penjelasan runtut, PDF Arab otomatis mengikuti menit video, dan Mind Map Tasyjirnya sangat membantu untuk muraja&apos;ah sebelum sesi berikutnya.”
                    </p>
                    <strong style={{ fontSize: 13 }}>Muhammad Ridwan — Peserta Angkatan Ta&apos;sis</strong>
                  </article>
                  <article className="review-card">
                    <div className="review-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                    <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                      “Fitur Pencari Ibaroh memudahkan verifikasi rujukan kitab. Sangat direkomendasikan bagi penuntut ilmu pemula hingga lanjutan.”
                    </p>
                    <strong style={{ fontSize: 13 }}>Siti Aminah — Mahasiswi Syariah</strong>
                  </article>
                </div>
              </section>
            )}
          </div>

          <aside className="dk-sidebar">
            <div className="dk-sidebar__cover">
              <img src={cover} alt={prog.title} />
            </div>
            <div className="dk-sidebar__body">
              <div>
                <div className="dk-price-row">
                  <span className="dk-price-main">{formatRupiah(prog.price)}</span>
                  {orig && orig > prog.price && <span className="dk-price-strike">{formatRupiah(orig)}</span>}
                </div>
                {orig && orig > prog.price && (
                  <span className="f-badge f-badge--gold" style={{ marginTop: 6 }}>
                    Hemat {Math.round(((orig - prog.price) / orig) * 100)}%
                  </span>
                )}
                <p className="f-caption" style={{ margin: '8px 0 0' }}>Akses selamanya ke seluruh rekaman video, PDF Arab, &amp; pembaruan materi.</p>
              </div>

              {isRisalah && (
                <div className="dk-countdown" aria-label="Hitung mundur mulai kelas 1 Ramadhan">
                  <div className="dk-countdown__head">
                    <span>Hitung Mundur 1 Ramadhan</span>
                    <span style={{ color: 'var(--brand-gold)' }}>9 Feb 2027 · 15.40 WIB</span>
                  </div>
                  <div className="dk-countdown__grid">
                    <div className="dk-cd-cell">
                      <strong>{String(cd.days).padStart(2, '0')}</strong>
                      <span>Hari</span>
                    </div>
                    <div className="dk-cd-cell">
                      <strong>{String(cd.hours).padStart(2, '0')}</strong>
                      <span>Jam</span>
                    </div>
                    <div className="dk-cd-cell">
                      <strong>{String(cd.minutes).padStart(2, '0')}</strong>
                      <span>Menit</span>
                    </div>
                    <div className="dk-cd-cell">
                      <strong>{String(cd.seconds).padStart(2, '0')}</strong>
                      <span>Detik</span>
                    </div>
                  </div>
                </div>
              )}

              {lynkCheckoutUrl ? (
                <>
                  <a
                    className="f-btn f-btn--primary"
                    href={lynkCheckoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ width: '100%' }}
                  >
                    <span>Daftar &amp; Bayar Sekarang</span>
                    <Icon name="arrow-up-right" size={15} />
                  </a>
                  <button
                    type="button"
                    className="f-btn f-btn--secondary"
                    style={{ width: '100%' }}
                    onClick={() => openCheckout(prog)}
                  >
                    <span>Atau Transfer Bank BSI (Manual)</span>
                  </button>
                </>
              ) : (
                <button type="button" className="f-btn f-btn--primary" style={{ width: '100%' }} onClick={() => openCheckout(prog)}>
                  <span>Daftar Kelas Sekarang</span>
                  <Icon name="arrow-right" size={15} />
                </button>
              )}
              <Link className="f-btn f-btn--secondary" to={previewUrl} style={{ width: '100%' }}>
                <Icon name="play-circle" size={15} />
                <span>Coba Pratinjau Gratis</span>
              </Link>

              <ul className="dk-facility-list">
                {[
                  `${sessions} Sesi Video HD & Audio Jernih`,
                  'PDF Kitab Arab Sinkron & Terjemah Otomatis',
                  'Mind Map Tasyjir 5 Gaya (Unduh PNG/SVG/PDF)',
                  'Akses Pencari Ibaroh & Grup WA Kelas',
                  'E-Sertifikat Syahadah Khataman Kitab'
                ].map(f => (
                  <li key={f}>
                    <Icon name="check-circle" size={15} style={{ color: 'var(--brand-gold)' }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </PublicLayout>
  );
}
