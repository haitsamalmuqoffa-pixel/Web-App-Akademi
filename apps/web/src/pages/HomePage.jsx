import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EXTERNAL_CHECKOUT_LINKS } from '@akademi/shared/data';
import { useProgramsQuery } from '../hooks/useCatalog.js';
import { PublicLayout } from '../components/PublicLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { useCheckout } from '../context/CheckoutContext.jsx';

const DEMO_BEATS = [
  {
    idx: 0, startSec: 0, badge: 'Bab 01 · Mukadimah', ts: '00:00 · Hal. 1', pdfBadge: "Matan Risalah Jami'ah · Hal. 1 / 6",
    ar: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ، اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ... فَهٰذِهِ رِسَالَةٌ جَامِعَةٌ لِأُصُوْلِ الدِّيْنِ وَفُرُوْعِهِ.',
    id: 'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Inilah risalah ringkas yang menghimpun pokok-pokok agama (Iman, Islam, dan Ihsan).',
    muf: 'رِسَالَةٌ جَامِعَةٌ (risalah yang menghimpun inti ilmu fardhu ain) · Karya Al-Habib Ahmad bin Zain Al-Habsyi.',
    pill: 'المقدمة · Mukadimah'
  },
  {
    idx: 1, startSec: 361, badge: 'Bab 02 · Rukun Iman', ts: '06:01 · Hal. 2', pdfBadge: "Matan Risalah Jami'ah · Hal. 2 / 6",
    ar: 'فَصْلٌ: أَرْكَانُ الْإِيْمَانِ سِتَّةٌ: أَنْ تُؤْمِنَ بِاللهِ، وَمَلَائِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْيَوْمِ الْآخِرِ، وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ.',
    id: 'Pasal: Rukun Iman ada enam: beriman kepada Allah, para malaikat-Nya, kitab-kitab-Nya, para rasul-Nya, hari akhir, dan qadar baik maupun buruk.',
    muf: 'أَرْكَانُ الْإِيْمَانِ (sendi keyakinan batin) · Selaras dengan Hadis Jibril di Shohih Muslim Jil. 1 Hal. 37.',
    pill: 'أركان الإيمان · Rukun Iman'
  },
  {
    idx: 2, startSec: 821, badge: 'Bab 03 · Rukun Islam', ts: '13:41 · Hal. 3', pdfBadge: "Matan Risalah Jami'ah · Hal. 3 / 6",
    ar: 'فَصْلٌ: أَرْكَانُ الْإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلٰهَ إِلَّا اللهُ، وَإِقَامُ الصَّلَاةِ، وَإِيْتَاءُ الزَّكَاةِ، وَصَوْمُ رَمَضَانَ، وَحَجُّ الْبَيْتِ.',
    id: 'Pasal: Rukun Islam ada lima: bersyahadat, mendirikan shalat, menunaikan zakat, berpuasa Ramadhan, dan menunaikan haji bagi yang mampu.',
    muf: 'إِقَامُ الصَّلَاةِ (mendirikan shalat sesuai syarat & rukunnya) · Rujukan: Fathul Qarib Hal. 12.',
    pill: 'أركان الإسلام · Rukun Islam'
  },
  {
    idx: 3, startSec: 1281, badge: 'Bab 04 · Fardhu Wudhu', ts: '21:21 · Hal. 4', pdfBadge: "Matan Risalah Jami'ah · Hal. 4 / 6",
    ar: 'فَصْلٌ: فُرُوْضُ الْوُضُوْءِ سِتَّةٌ: أَوَّلُهَا النِّيَّةُ، وَالثَّانِي غَسْلُ الْوَجْهِ، وَالثَّالِثُ غَسْلُ الْيَدَيْنِ إِلَى الْمِرْفَقَيْنِ...',
    id: 'Pasal: Fardhu wudhu ada enam: pertama niat saat membasuh wajah, kedua membasuh wajah, ketiga membasuh kedua tangan hingga siku, mengusap sebagian kepala, membasuh kaki, dan tertib.',
    muf: 'النِّيَّةُ (menyengaja sesuatu disertai pekerjaannya) · Kaidah: Al-umuru bi maqasidiha.',
    pill: 'فروض الوضوء · Fardhu Wudhu'
  }
];

const TURATH_SCENES = [
  {
    query: 'niat wudhu',
    rows: [
      { book: 'Fathul Qarib', topic: 'Fardhu wudhu & tempat niat', ar: 'فُرُوضُ الْوُضُوءِ سِتَّةٌ: أَوَّلُهَا النِّيَّةُ', badge: 'Fikih · Hal. 18' },
      { book: 'Shohih Bukhori', topic: 'Hadis pokok niat amal', ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ', badge: 'Hadis · Jil. 1/1' },
      { book: 'Al-Asybah', topic: 'Kaidah Al-umuru bi maqasidiha', ar: 'الأُمُورُ بِمَقَاصِدِهَا', badge: 'Ushul · Hal. 8' }
    ]
  },
  {
    query: 'شروط الصلاة',
    rows: [
      { book: 'Safinatun Najah', topic: 'Delapan syarat sah shalat', ar: 'شُرُوطُ الصَّلَاةِ ثَمَانِيَةٌ: طَهَارَةُ الْحَدَثَيْنِ', badge: 'Fikih · Hal. 18' },
      { book: 'Kifayatul Akhyar', topic: 'Syarat wajib & syarat sah', ar: 'شُرُوطُ الصَّلَاةِ قِسْمَانِ: وُجُوبٍ وَصِحَّةٍ', badge: 'Fikih · Hal. 95' },
      { book: "Fathul Mu'in", topic: 'Ketentuan suci & kiblat', ar: 'وَيُشْتَرَطُ لِصِحَّةِ الصَّلَاةِ مَعَ مَا مَرَّ', badge: 'Fikih · Hal. 42' }
    ]
  },
  {
    query: 'al-umuru bi maqasidiha',
    rows: [
      { book: 'Al-Asybah wan Nazhair', topic: 'Kaidah fikih induk pertama', ar: 'الْأُمُورُ بِمَقَاصِدِهَا وَالْعِبْرَةُ فِي الْعُقُودِ', badge: 'Ushul · Hal. 8' },
      { book: 'Sullam Taufiq', topic: 'Ikhlas & tujuan ibadah', ar: 'يَجِبُ إِخْلَاصُ النِّيَّةِ لِلَّهِ تَعَالَى', badge: "Ta'sis · Hal. 12" },
      { book: 'Bidayatul Hidayah', topic: 'Adab niat penuntut ilmu', ar: 'إِذَا أَرَدْتَ طَلَبَ الْعِلْمِ فَأَخْلِصْ نِيَّتَكَ', badge: 'Tasawuf · Hal. 5' }
    ]
  }
];

const MM_PALETTES = {
  obsidian_gold: { label: 'Obsidian Gold', swatch: '#e5b557', bg: '#0F0E0E', card: '#1A1716', activeFill: '#2C2211', line: '#C8A24A', text: '#F3EFE6', accent: '#F9DC95' },
  dark_gold:     { label: 'Dark Gold',     swatch: '#9a7422', bg: '#16130E', card: '#221C13', activeFill: '#3A2C14', line: '#E5B557', text: '#FAF6EB', accent: '#FBE3A6' },
  klasik_kitab:  { label: 'Klasik Kitab',  swatch: '#f6eedb', bg: '#F6EEDB', card: '#EDE1C6', activeFill: '#DFCFA9', line: '#8C6A2F', text: '#2C1E14', accent: '#7A5610' },
  clean_print:   { label: 'Clean Print',   swatch: '#ffffff', bg: '#FFFFFF', card: '#F5F4F0', activeFill: '#EFE6D0', line: '#555555', text: '#141414', accent: '#9A7422' }
};

const MM_LAYOUTS = [
  { name: 'Tasyjir Klasik', ts: 'Sinkron · 06:01 · Hal. 2', act: 0 },
  { name: 'Horizontal RTL', ts: 'Sinkron · 13:41 · Hal. 3', act: 1 },
  { name: 'Radial Hub',     ts: 'Sinkron · 21:21 · Hal. 4', act: 2 },
  { name: 'Timeline',       ts: 'Sinkron · 06:01 · Hal. 2', act: 1 },
  { name: 'Matriks',        ts: 'Sinkron · 13:41 · Hal. 3', act: 0 }
];

const FAQS = [
  {
    q: 'Apakah pemula yang belum bisa baca kitab gundul bisa ikut belajar?',
    a: "Sangat bisa. Ruang Belajar menyediakan naskah PDF kitab Arab berharakat lengkap, terjemah Indonesia otomatis per paragraf, catatan mufradat kunci, serta jalur fondasi Kurikulum Ta'sis."
  },
  {
    q: 'Apakah saya harus membuat akun untuk mencoba Ruang Belajar dan Pencari Ibaroh?',
    a: 'Pengunjung dapat mencoba pratinjau Ruang Belajar dan Pencari Ibaroh secara langsung. Akun peserta digunakan untuk menyimpan bookmark halaman, catatan faidah, progres kelas, dan mengunduh E-Sertifikat.'
  },
  {
    q: 'Apakah rekaman kajian, PDF, dan Tasyjir bisa diakses selamanya?',
    a: 'Ya. Setelah terdaftar di kelas Live Zoom maupun Kelas Rekaman, akses video HD, kitab PDF Arab, catatan pribadi, dan ekspor Tasyjir (PNG, SVG, PDF) tetap terbuka selamanya di Dasbor Belajar.'
  },
  {
    q: "Bagaimana cara mendaftar Kelas Khataman Risalah Jami'ah?",
    a: 'Klik tombol Daftar Sekarang di bawah atau pilih program di halaman Katalog Kelas, lengkapi data peserta lalu pilih metode pembayaran via Lynk.id (otomatis) atau Transfer Bank BSI a.n. Haitsam Al Muqoffa dengan konfirmasi langsung ke WhatsApp Admin.'
  }
];

function TasyjirPreviewSvg({ palette, layoutIdx }) {
  const p = MM_PALETTES[palette] || MM_PALETTES.obsidian_gold;
  const lay = MM_LAYOUTS[layoutIdx] || MM_LAYOUTS[0];
  const nodes = ['Rukun Iman', 'Rukun Islam', 'Fardhu Wudhu'];
  const act = lay.act;
  const font = 'Hanken Grotesk, system-ui, sans-serif';

  if (layoutIdx === 1) {
    return (
      <svg className="mm-live-svg" viewBox="0 0 380 106" aria-hidden="true">
        {nodes.map((n, i) => {
          const y = 14 + i * 30;
          const on = i === act;
          return (
            <g key={n}>
              <path d={`M266 53 C230 53, 224 ${y + 10}, 190 ${y + 10}`} fill="none" stroke={p.line} strokeWidth={on ? 2.1 : 1.2} opacity={on ? 1 : 0.35} className={on ? 'is-flow' : ''} />
              <rect x="24" y={y} width="164" height="21" rx="6" fill={on ? p.activeFill : p.card} stroke={p.line} strokeWidth={on ? 1.7 : 0.9} />
              <text x="106" y={y + 14} fontFamily={font} textAnchor="middle" fill={on ? p.accent : p.text} fontSize="10.5" fontWeight={on ? 700 : 500}>{n}</text>
            </g>
          );
        })}
        <rect x="266" y="40" width="102" height="26" rx="7" fill={p.card} stroke={p.line} strokeWidth="1.4" />
        <text x="317" y="57" fontFamily={font} textAnchor="middle" fill={p.accent} fontSize="10.5" fontWeight="700">Risalah Jami&apos;ah</text>
      </svg>
    );
  }
  if (layoutIdx === 2) {
    const pos = [[66, 22], [314, 22], [190, 88]];
    return (
      <svg className="mm-live-svg" viewBox="0 0 380 106" aria-hidden="true">
        {nodes.map((n, i) => {
          const [x, y] = pos[i];
          const on = i === act;
          return (
            <g key={n}>
              <path d={`M190 50 L${x} ${y}`} fill="none" stroke={p.line} strokeWidth={on ? 2.1 : 1.2} opacity={on ? 1 : 0.35} className={on ? 'is-flow' : ''} />
              <rect x={x - 54} y={y - 11} width="108" height="22" rx="11" fill={on ? p.activeFill : p.card} stroke={p.line} strokeWidth={on ? 1.7 : 0.9} />
              <text x={x} y={y + 3.5} fontFamily={font} textAnchor="middle" fill={on ? p.accent : p.text} fontSize="10.5" fontWeight={on ? 700 : 500}>{n}</text>
            </g>
          );
        })}
        <rect x="132" y="37" width="116" height="26" rx="13" fill={p.activeFill} stroke={p.line} strokeWidth="1.5" />
        <text x="190" y="54" fontFamily={font} textAnchor="middle" fill={p.accent} fontSize="10.5" fontWeight="700">Risalah Jami&apos;ah</text>
      </svg>
    );
  }
  if (layoutIdx === 3) {
    return (
      <svg className="mm-live-svg" viewBox="0 0 380 106" aria-hidden="true">
        <path d="M40 54 L340 54" fill="none" stroke={p.line} strokeWidth="2" opacity="0.45" className="is-flow" />
        {nodes.map((n, i) => {
          const x = 68 + i * 122;
          const on = i === act;
          return (
            <g key={n}>
              <circle cx={x} cy="54" r={on ? 6.5 : 4.5} fill={on ? p.accent : p.card} stroke={p.line} strokeWidth="1.5" />
              <rect x={x - 50} y="12" width="100" height="24" rx="7" fill={on ? p.activeFill : p.card} stroke={p.line} strokeWidth={on ? 1.7 : 0.9} />
              <text x={x} y="28" fontFamily={font} textAnchor="middle" fill={on ? p.accent : p.text} fontSize="10" fontWeight={on ? 700 : 500}>{i + 1}. {n}</text>
              <text x={x} y="80" fontFamily={font} textAnchor="middle" fill={p.text} opacity="0.7" fontSize="9.5">Hal. {i + 2} · PDF</text>
            </g>
          );
        })}
      </svg>
    );
  }
  if (layoutIdx === 4) {
    return (
      <svg className="mm-live-svg" viewBox="0 0 380 106" aria-hidden="true">
        {nodes.map((n, i) => {
          const x = 14 + i * 122;
          const on = i === act;
          return (
            <g key={n}>
              <rect x={x} y="14" width="110" height="76" rx="10" fill={on ? p.activeFill : p.card} stroke={p.line} strokeWidth={on ? 1.7 : 0.9} />
              <text x={x + 55} y="38" fontFamily={font} textAnchor="middle" fill={p.accent} fontSize="10" fontWeight="700">BAB 0{i + 1}</text>
              <text x={x + 55} y="57" fontFamily={font} textAnchor="middle" fill={p.text} fontSize="10.5" fontWeight="600">{n}</text>
              <text x={x + 55} y="76" fontFamily={font} textAnchor="middle" fill={p.text} opacity="0.68" fontSize="9">Hal. {i + 2} · PDF</text>
            </g>
          );
        })}
      </svg>
    );
  }
  const xs = [66, 190, 314];
  return (
    <svg className="mm-live-svg" viewBox="0 0 380 106" aria-hidden="true">
      {nodes.map((n, i) => {
        const x = xs[i];
        const on = i === act;
        return (
          <g key={n}>
            <path d={`M190 34 C190 52, ${x} 50, ${x} 68`} fill="none" stroke={p.line} strokeWidth={on ? 2.1 : 1.2} opacity={on ? 1 : 0.35} className={on ? 'is-flow' : ''} />
            <rect x={x - 52} y="68" width="104" height="26" rx="7" fill={on ? p.activeFill : p.card} stroke={p.line} strokeWidth={on ? 1.7 : 0.9} />
            <text x={x} y="85" fontFamily={font} textAnchor="middle" fill={on ? p.accent : p.text} fontSize="10.5" fontWeight={on ? 700 : 500}>{n}</text>
          </g>
        );
      })}
      <rect x="122" y="8" width="136" height="26" rx="8" fill={p.card} stroke={p.line} strokeWidth="1.4" />
      <text x="190" y="25" fontFamily={font} textAnchor="middle" fill={p.accent} fontSize="11" fontWeight="700">Risalah Jami&apos;ah</text>
    </svg>
  );
}

const RISALAH_START_MS = new Date('2027-02-09T15:40:00+07:00').getTime();

function formatLiveCountdown(targetMs) {
  const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
  const d = Math.floor(diff / 86400);
  const h = String(Math.floor((diff % 86400) / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${d}h : ${h}j : ${m}m : ${s}d`;
}

export function HomePage() {
  const { openCheckout } = useCheckout();
  const [demoIdx, setDemoIdx] = useState(0);
  const [demoAutoPlay, setDemoAutoPlay] = useState(true);
  const [ytActive, setYtActive] = useState(false);
  const [turathIdx, setTurathIdx] = useState(0);
  const [mmPalette, setMmPalette] = useState('obsidian_gold');
  const [mmLayout, setMmLayout] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [liveCountdown, setLiveCountdown] = useState(() => formatLiveCountdown(RISALAH_START_MS));
  const { data: liveProgramsData } = useProgramsQuery({ track: 'live' });

  const liveProg = Array.isArray(liveProgramsData?.programs)
    ? liveProgramsData.programs.find(p => p.slug === 'khataman-risalah-jamiah')
    : null;
  const quotaLeft = liveProg
    ? Math.max(0, (liveProg.quota_total ?? liveProg.quotaTotal ?? 200) - (liveProg.quota_filled ?? liveProg.quotaFilled ?? 142))
    : 58;
  const livePrice = Number(liveProg?.price || 49000);
  const liveOrigPrice = Number(liveProg?.originalPrice || liveProg?.original_price || 70000);

  useEffect(() => {
    const t = setInterval(() => setLiveCountdown(formatLiveCountdown(RISALAH_START_MS)), 1000);
    return () => clearInterval(t);
  }, []);

  // Auto-play Ruang Belajar demo chapters (pauses when YouTube video is active or user pauses)
  useEffect(() => {
    if (!demoAutoPlay || ytActive) return;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setDemoIdx(i => (i + 1) % DEMO_BEATS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [demoAutoPlay, ytActive, demoIdx]);

  useEffect(() => {
    const t1 = setInterval(() => setTurathIdx(i => (i + 1) % TURATH_SCENES.length), 4600);
    const t2 = setInterval(() => {
      setMmLayout(l => (l + 1) % MM_LAYOUTS.length);
    }, 3600);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, []);

  const beat = DEMO_BEATS[demoIdx];
  const turath = TURATH_SCENES[turathIdx];
  const isArabicQuery = /[\u0600-\u06FF]/.test(turath.query);
  const activePal = MM_PALETTES[mmPalette];

  return (
    <PublicLayout activeNav="home">
      <main id="top">
        {/* 1. LIGHTWEIGHT VANCE-STYLE PRODUCT HERO */}
        <section className="hero" aria-label="Pengenalan Web App Akademi">
          <div className="f-wrap">
            <div className="hero-center">
              <a className="hero-announce" href="#kelas-live">
                <span className="v-live-dot" />
                <span>Kelas Live Terbaru: Khataman Risalah Jami&apos;ah dibuka</span>
                <Icon name="arrow-right" size={13} />
              </a>

              <h1 className="f-display-xl">
                Satu ruang belajar untuk mengkaji <em>kitab kuning</em> secara runtut.
              </h1>

              <p className="f-subhead" style={{ maxWidth: '58ch' }}>
                Platform digital Akademi Taufiqul Mubtadiin yang menyatukan video kajian, PDF kitab Arab berharakat, terjemah otomatis, Mind Map Tasyjir, dan pencari ibaroh 8.600+ kitab Turath.io.
              </p>

              <div className="hero-cta-row">
                <Link className="f-btn f-btn--primary f-btn--lg" to="/belajar?preview=1">
                  <span>Coba Ruang Belajar</span>
                  <Icon name="arrow-right" size={16} />
                </Link>
                <Link className="f-btn f-btn--secondary f-btn--lg" to="/katalog">
                  Lihat Katalog Kelas
                </Link>
              </div>

              <div className="hero-pillars">
                <span><i />Video ↔ PDF Sinkron</span>
                <span><i />Tasyjir 5 Gaya</span>
                <span><i />Pencari Ibaroh Turath.io</span>
                <span><i />Dasbor Belajar &amp; E-Sertifikat</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FITUR UTAMA 1: RUANG BELAJAR SINKRON */}
        <section className="sec sec--tight" id="ruang-belajar" aria-labelledby="ruang-h">
          <div className="f-wrap">
            <div className="sec-center">
              <span className="f-eyebrow">Fitur 01 · Ruang Belajar Sinkron</span>
              <h2 id="ruang-h" className="f-display-lg">Video, PDF Arab, dan Tasyjir <em>dalam satu layar</em>.</h2>
              <p className="f-subhead">Simak kajian kitab bersama sorotan matan Arab, terjemah Indonesia, mufradat kunci, dan cabang Tasyjir yang otomatis mengikuti menit pembahasan.</p>
            </div>

            <div className="ws-demo-shell">
              <div className="ws-demo-browser">
                <div className="ws-demo-topbar">
                  <span className="mockup-dots" aria-hidden="true"><i /><i /><i /></span>
                  <span>Sampel Ruang Belajar · Matan Risalah Jami&apos;ah</span>
                  <button
                    type="button"
                    className="f-badge f-badge--live"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setDemoAutoPlay(p => !p)}
                    title={demoAutoPlay && !ytActive ? 'Klik untuk menjeda animasi otomatis' : 'Klik untuk melanjutkan animasi otomatis'}
                  >
                    <span className="v-live-dot" />
                    <span>{ytActive ? 'YouTube Aktif' : demoAutoPlay ? 'Sinkronisasi Otomatis' : 'Jeda · Putar Ulang'}</span>
                  </button>
                </div>

                <div className="ws-demo-grid">
                  <div className="ws-demo-left">
                    <div className="ws-demo-yt-wrap">
                      {ytActive ? (
                        <iframe
                          src={`https://www.youtube.com/embed/ktsWBxqe66I?autoplay=1&start=${beat.startSec}&rel=0`}
                          title="Sampel Kajian Risalah Jami'ah"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <button type="button" className="yt-facade" onClick={() => setYtActive(true)} aria-label="Putar sampel video kajian YouTube">
                          <img src="https://i.ytimg.com/vi/ktsWBxqe66I/hqdefault.jpg" alt="Sampel Kajian Risalah Jami'ah" loading="lazy" />
                          <span className="yt-facade__scrim" aria-hidden="true" />
                          <span className="yt-facade__play">
                            <Icon name="play" size={14} />
                            <span>Putar Sampel Kajian</span>
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="ws-demo-yt-meta">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <span className="f-badge f-badge--live">{beat.badge}</span>
                        <span className="f-mono" style={{ fontSize: 11.5, color: 'var(--brand-gold-soft)' }}>{beat.ts}</span>
                      </div>
                      <a className="f-link" href="https://www.youtube.com/watch?v=ktsWBxqe66I" target="_blank" rel="noopener noreferrer" style={{ fontSize: 11.5 }}>
                        YouTube &nearr;
                      </a>
                    </div>

                    <div className="ws-demo-chapters" role="tablist" aria-label="Pilih segmen kajian">
                      {DEMO_BEATS.map(b => (
                        <button
                          key={b.idx}
                          type="button"
                          className={`ws-demo-chap ${demoIdx === b.idx ? 'is-now' : ''}`}
                          onClick={() => setDemoIdx(b.idx)}
                        >
                          <span><b>{b.ts.split(' · ')[0]}</b> · {b.badge.split(' · ')[1]}</span>
                          <span className="f-mono" style={{ fontSize: 11.5, color: 'var(--brand-gold-soft)' }}>Hal. {b.idx + 1}</span>
                        </button>
                      ))}
                    </div>

                    <div className="ws-demo-tasyjir">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        <span>TASYJIR SINKRON</span>
                        <span className="f-mono" style={{ color: 'var(--brand-gold-soft)' }}>Cabang Aktif #{demoIdx + 1}</span>
                      </div>
                      <svg className="ws-svg-branch" viewBox="0 0 360 88" aria-hidden="true">
                        {[46, 136, 224, 314].map((x, i) => (
                          <path
                            key={x}
                            d={`M180 26 C180 44, ${x} 44, ${x} 60`}
                            fill="none"
                            stroke="#c99a4a"
                            strokeOpacity={demoIdx === i ? 1 : 0.28}
                            strokeWidth={demoIdx === i ? 2.2 : 1.4}
                            className={demoIdx === i ? 'ws-branch-flow' : ''}
                          />
                        ))}
                        <rect x="116" y="4" width="128" height="22" rx="6" fill="#191918" stroke="#c99a4a" strokeWidth="1.2" />
                        <text x="180" y="19" textAnchor="middle" fill="#f9dc95" fontSize="10.5" fontWeight="600" fontFamily="Hanken Grotesk, sans-serif">Risalah Jami&apos;ah</text>
                        {['Mukadimah', 'Iman', 'Islam', 'Wudhu'].map((lbl, i) => {
                          const xs = [8, 98, 186, 276];
                          const on = demoIdx === i;
                          return (
                            <g key={lbl} style={{ cursor: 'pointer' }} onClick={() => setDemoIdx(i)}>
                              <rect x={xs[i]} y="60" width="76" height="22" rx="6" fill={on ? '#2c2211' : '#191918'} stroke={on ? '#f9dc95' : '#2b2a28'} strokeWidth={on ? 1.5 : 1} />
                              <text x={xs[i] + 38} y="75" textAnchor="middle" fill={on ? '#f9dc95' : '#fafafa'} fontSize="10" fontFamily="Hanken Grotesk, sans-serif">{lbl}</text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  <div className="ws-demo-kitab">
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="f-badge" style={{ background: '#111110', color: '#f9dc95', borderColor: '#c99a4a' }}>{beat.pdfBadge}</span>
                      <span className="f-mono" style={{ fontSize: 12, color: '#5c5342' }}>Mode Arab + Terjemah Otomatis</span>
                    </div>
                    <div className="ws-demo-sheet">
                      <div key={`beat-${demoIdx}`} className="ws-demo-fade" style={{ display: 'grid', gap: 11 }}>
                        <div className="ws-demo-hl">
                          <p className="ar-text" style={{ fontSize: 22, margin: 0, color: '#111110' }}>{beat.ar}</p>
                        </div>
                        <p style={{ margin: 0, fontSize: 14, color: '#2b231d', lineHeight: 1.6 }}>
                          <strong>Terjemah Otomatis (ID):</strong> {beat.id}
                        </p>
                        <div className="ws-demo-muf">
                          <strong>Mufradat Kunci:</strong> {beat.muf}
                        </div>
                      </div>
                      <div className="ws-tasyjir-bar">
                        {DEMO_BEATS.map(b => (
                          <button
                            key={b.idx}
                            type="button"
                            className={`ws-node-pill ${demoIdx === b.idx ? 'is-now' : ''}`}
                            onClick={() => setDemoIdx(b.idx)}
                          >
                            {b.pill}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 26 }}>
              <Link className="f-btn f-btn--primary f-btn--lg" to="/belajar?preview=1">
                <span>Buka Ruang Belajar</span>
                <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. FITUR UTAMA 2: PERANGKAT BELAJAR & EKOSISTEM */}
        <section className="sec" id="fitur" aria-labelledby="fitur-h">
          <div className="f-wrap">
            <div className="sec-center">
              <span className="f-eyebrow">Fitur 02 · Perangkat Belajar &amp; Ekosistem</span>
              <h2 id="fitur-h" className="f-display-lg">Dirancang khusus untuk <em>kitab kuning</em>.</h2>
              <p className="f-subhead">Seluruh perangkat penunjang belajar—dari verifikasi ibaroh hingga peta konsep dan pustaka kitab—terhubung dalam satu akun.</p>
            </div>

            <div className="bento-2x2">
              <article className="spot-tile">
                <div className="spot-tile__head">
                  <div className="spot-tile__top">
                    <span className="v-icon-clean"><Icon name="search" size={18} /></span>
                    <span className="spot-tile__tag">Pencari Ibaroh</span>
                  </div>
                  <h3>Pencari Ibaroh 8.600+ Kitab Turath.io</h3>
                  <p>Cari teks Arab tanpa harakat atau kata kunci Latin/Indonesia untuk memeriksa nama kitab, jilid, dan halaman aslinya.</p>
                </div>

                <div className="motion-stage">
                  <div className="motion-search-bar">
                    <span className="motion-typed">
                      <Icon name="search" size={15} style={{ color: 'var(--brand-gold)' }} />
                      <span className={`motion-typed__text ${isArabicQuery ? 'is-ar' : ''}`}>{turath.query}</span>
                      <i className="motion-caret" aria-hidden="true" />
                    </span>
                    <span className="f-badge f-badge--live" style={{ fontSize: 11, flex: 'none' }}><i className="v-live-dot" /> Turath.io Live</span>
                  </div>
                  <div className="motion-chip-row">
                    {TURATH_SCENES.map((sc, i) => (
                      <button
                        key={sc.query}
                        type="button"
                        className={`motion-chip ${/[\u0600-\u06FF]/.test(sc.query) ? 'motion-chip--ar' : ''} ${turathIdx === i ? 'is-active' : ''}`}
                        onClick={() => setTurathIdx(i)}
                      >
                        {sc.query}
                      </button>
                    ))}
                  </div>
                  <div className="motion-ib-rows">
                    {turath.rows.map((r, i) => (
                      <div key={r.book} className={`motion-ib-row ${i === 0 ? 'is-top' : ''}`}>
                        <div className="motion-ib-row__top">
                          <div className="motion-ib-row__title"><b>{r.book}</b> · {r.topic}</div>
                          <span className="motion-ib-row__badge">{r.badge}</span>
                        </div>
                        <span className="motion-ib-ar">{r.ar}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Link className="f-btn f-btn--secondary f-btn--sm" to="/ibarat">
                    <span>Coba Pencari Ibaroh</span>
                    <Icon name="arrow-right" size={14} />
                  </Link>
                </div>
              </article>

              <article className="spot-tile">
                <div className="spot-tile__head">
                  <div className="spot-tile__top">
                    <span className="v-icon-clean"><Icon name="network" size={18} /></span>
                    <span className="spot-tile__tag">Peta Konsep 5×5</span>
                  </div>
                  <h3>Tasyjir Mind Map Otomatis</h3>
                  <p>Klik cabang Tasyjir untuk melompat ke menit video dan halaman PDF terkait, lalu unduh dalam PNG 2x, SVG, atau PDF A4.</p>
                </div>

                <div className="motion-stage">
                  <div className="mm-pal-row">
                    {Object.entries(MM_PALETTES).map(([key, pal]) => (
                      <button
                        key={key}
                        type="button"
                        className={`mm-pal-btn ${mmPalette === key ? 'is-active' : ''}`}
                        onClick={() => setMmPalette(key)}
                      >
                        <span className="mm-swatch" style={{ background: pal.swatch }} />
                        <span>{pal.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="mm-live-canvas" style={{ backgroundColor: activePal.bg, borderColor: activePal.line }}>
                    <div className="mm-live-head">
                      <strong style={{ color: activePal.accent }}>{MM_LAYOUTS[mmLayout].name}</strong>
                      <span className="f-num" style={{ color: activePal.text, opacity: 0.8 }}>{MM_LAYOUTS[mmLayout].ts}</span>
                    </div>
                    <TasyjirPreviewSvg palette={mmPalette} layoutIdx={mmLayout} />
                  </div>

                  <div className="mm-layout-ribbon">
                    {MM_LAYOUTS.map((l, i) => (
                      <button
                        key={l.name}
                        type="button"
                        className={`mm-layout-tag ${mmLayout === i ? 'is-active' : ''}`}
                        onClick={() => setMmLayout(i)}
                      >
                        {l.name}
                      </button>
                    ))}
                  </div>

                  <div className="mm-export-strip">
                    <span>Ekspor siap cetak dengan watermark Akademi</span>
                    <span style={{ color: 'var(--brand-gold-soft)', fontWeight: 700, whiteSpace: 'nowrap' }}>PNG · SVG · PDF</span>
                  </div>
                </div>

                <div>
                  <Link className="f-btn f-btn--secondary f-btn--sm" to="/belajar?preview=1">
                    <span>Buka Tasyjir Interaktif</span>
                    <Icon name="arrow-right" size={14} />
                  </Link>
                </div>
              </article>
            </div>

            <div className="eco-feat-grid">
              {[
                { to: '/katalog', icon: 'book-open', title: 'Kurikulum Berjenjang', desc: "Jalur Ta'sis (8 kitab fondasi), Tatwir (3 kitab induk), dan 5 kelas Tematik aplikatif.", cta: 'Buka Katalog' },
                { to: '/pustaka', icon: 'bookmark', title: 'Pustaka PDF & Bookmark', desc: 'Unduh kitab PDF Arab dan simpan penanda halaman, catatan faidah, serta ibaroh favorit.', cta: 'Buka Pustaka' },
                { to: '/dashboard', icon: 'layout-dashboard', title: 'Dasbor Belajar Terpadu', desc: 'Lanjutkan menit terakhir video, pantau progres per jenjang, dan akses tautan Live Zoom.', cta: 'Masuk Portal' },
                { to: '/kelas-saya', icon: 'award', title: 'E-Sertifikat Khataman', desc: 'Syahadah digital otomatis setelah menuntaskan seluruh sesi kajian kitab di kelas Anda.', cta: 'Lihat Kelas Saya' }
              ].map(card => (
                <Link key={card.to} className="eco-feat-card" to={card.to}>
                  <div>
                    <span className="v-icon-clean"><Icon name={card.icon} size={18} /></span>
                    <h4>{card.title}</h4>
                    <p>{card.desc}</p>
                  </div>
                  <span className="eco-feat-card__cta">
                    <span>{card.cta}</span>
                    <Icon name="arrow-right" size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. PENAWARAN KELAS LIVE RINGKAS */}
        <section className="sec sec--tight" id="kelas-live" aria-labelledby="live-offer-h">
          <div className="f-wrap">
            <div className="live-strip">
              <div className="live-strip__info">
                <div className="live-strip__cover">
                  <img src="/shared/kitab-covers/khataman-risalah-jamiah.png" alt="Kitab Risalah Jami'ah" loading="lazy" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <span className="f-badge f-badge--live"><span className="v-live-dot" /> Live Zoom · Ramadhan 1448 H</span>
                  <h2 id="live-offer-h">Kelas Khataman Kitab Risalah Jami&apos;ah</h2>
                  <div className="live-strip__meta">
                    <span>1 – 10 Ramadhan (9 – 19 Feb 2027)</span>
                    <span>·</span>
                    <span>Setiap Hari 15.40 – 17.00 WIB</span>
                    <span>·</span>
                    <span>10 Sesi + Rekaman Selamanya</span>
                    <span>·</span>
                    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                      {liveOrigPrice > livePrice && (
                        <del style={{ color: 'var(--ink-subtle)', fontSize: 12 }}>
                          Rp {liveOrigPrice.toLocaleString('id-ID')}
                        </del>
                      )}
                      <strong style={{ color: 'var(--brand-gold)' }}>
                        Rp {livePrice.toLocaleString('id-ID')} · Sisa {quotaLeft} kursi
                      </strong>
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <div className="ustadz-mini">
                      <img src="/shared/ustadz-setyo-nugroho.webp" alt="Ust. Muhammad Setyo Nugroho, Lc., M.H." loading="lazy" />
                      <span>Pengajar: <strong>Ust. Muhammad Setyo Nugroho, Lc., M.H.</strong> · Pengasuh Akademi</span>
                    </div>
                    <div className="live-cd-pill" aria-label="Hitung mundur 1 Ramadhan">
                      <Icon name="clock" size={13} style={{ color: 'var(--brand-gold)' }} />
                      <span>Mulai dalam <strong>{liveCountdown}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="live-strip__actions">
                <Link className="f-btn f-btn--secondary" to="/detail-kelas?slug=khataman-risalah-jamiah">Lihat Silabus</Link>
                <a
                  className="f-btn f-btn--primary"
                  href={EXTERNAL_CHECKOUT_LINKS.risalahJamiah}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Daftar Sekarang</span>
                  <Icon name="arrow-up-right" size={15} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 5. TANYA JAWAB RINGKAS */}
        <section className="sec sec--tight" id="faq" aria-labelledby="faq-h">
          <div className="f-wrap">
            <div className="sec-center">
              <span className="f-eyebrow">Tanya Jawab</span>
              <h2 id="faq-h" className="f-display-lg">Pertanyaan seputar <em>Web Akademi</em></h2>
            </div>

            <div className="v-faq" style={{ maxWidth: 820, margin: '0 auto' }}>
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className={`v-faq-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="v-faq-btn"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="v-faq-plus" aria-hidden="true">+</span>
                    </button>
                    <div className="v-faq-body--react">
                      <div>
                        <div className="v-faq-body__inner">{item.a}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
