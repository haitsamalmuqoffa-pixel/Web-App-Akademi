/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Lightweight Feature-First Homepage Controller
   - Click-to-Load YouTube Facade (0 KB YouTube JS on initial paint)
   - IntersectionObserver + visibilitychange offscreen pause for all motion UI
   - On-demand dynamic import() of Checkout Drawer only when clicking Daftar
   ========================================================================== */

import { api, escapeHtml } from './api.js';
import { hydrateIcons } from './icons.js';
import { mountPublicHeader, mountPublicFooter } from './shell.js';
import { initMotion } from './motion.js';

const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function bindVisibilityLoop(el, onActive, onInactive) {
  let inView = false;
  const sync = () => {
    if (inView && !document.hidden && !reduceMotion()) onActive();
    else onInactive();
  };
  if (el && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      inView = entries.some(e => e.isIntersecting);
      sync();
    }, { threshold: 0.15 });
    io.observe(el);
  } else {
    inView = true;
    sync();
  }
  document.addEventListener('visibilitychange', sync);
}

/* 1. RUANG BELAJAR DEMO + LAZY CLICK-TO-LOAD YOUTUBE FACADE */
const HOME_YT_ID = 'ktsWBxqe66I';
const DEMO_BEATS = [
  {
    startSec: 0, endSec: 360, badge: 'Bab 01 · Mukadimah', ts: '00:00 · Hal. 1',
    pageBadge: "Matan Risalah Jami'ah · Hal. 1 / 6",
    ar: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ... فَهَذِهِ رِسَالَةٌ جَامِعَةٌ لِأُصُولِ الدِّينِ وَفُرُوعِهِ.',
    id: '<strong>Terjemah Otomatis (ID):</strong> Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Inilah risalah ringkas yang menghimpun pokok-pokok agama (Iman, Islam, dan Ihsan).',
    muf: '<strong>Mufradat Kunci:</strong> <em>رِسَالَةٌ جَامِعَةٌ</em> (risalah yang menghimpun inti ilmu fardhu ain) · Karya Al-Habib Ahmad bin Zain Al-Habsyi.'
  },
  {
    startSec: 361, endSec: 820, badge: 'Bab 02 · Rukun Iman', ts: '06:01 · Hal. 2',
    pageBadge: "Matan Risalah Jami'ah · Hal. 2 / 6",
    ar: 'فَصْلٌ: أَرْكَانُ الْإِيمَانِ سِتَّةٌ: أَنْ تُؤْمِنَ بِاللَّهِ، وَمَلَائِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْيَوْمِ الْآخِرِ، وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ.',
    id: '<strong>Terjemah Otomatis (ID):</strong> Pasal: Rukun Iman ada enam: beriman kepada Allah, para malaikat-Nya, kitab-kitab-Nya, para rasul-Nya, hari akhir, dan qadar baik maupun buruk.',
    muf: '<strong>Mufradat &amp; Turath.io:</strong> <em>أَرْكَانُ الْإِيمَانِ</em> (sendi keyakinan batin) · Selaras dengan Hadis Jibril di Shohih Muslim Jil. 1 Hal. 37.'
  },
  {
    startSec: 821, endSec: 1280, badge: 'Bab 03 · Rukun Islam', ts: '13:41 · Hal. 3',
    pageBadge: "Matan Risalah Jami'ah · Hal. 3 / 6",
    ar: 'فَصْلٌ: أَرْكَانُ الْإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامُ الصَّلَاةِ، وَإِيتَاءُ الزَّكَاةِ، وَصَوْمُ رَمَضَانَ...',
    id: '<strong>Terjemah Otomatis (ID):</strong> Pasal: Rukun Islam ada lima: bersaksi tiada tuhan selain Allah dan Muhammad utusan Allah, mendirikan shalat, menunaikan zakat, dan berpuasa Ramadhan.',
    muf: '<strong>Mufradat &amp; Turath.io:</strong> <em>إِقَامُ الصَّلَاةِ</em> (mendirikan shalat sesuai syarat &amp; rukun) · Selaras dengan Fathul Qarib Hal. 18.'
  },
  {
    startSec: 1281, endSec: 2576, badge: 'Bab 04 · Fardhu Wudhu', ts: '21:21 · Hal. 4',
    pageBadge: "Matan Risalah Jami'ah · Hal. 4 / 6",
    ar: 'فَصْلٌ: فُرُوضُ الْوُضُوءِ سِتَّةٌ: أَوَّلُهَا النِّيَّةُ عِنْدَ غَسْلِ الْوَجْهِ، وَغَسْلُ الْوَجْهِ، وَغَسْلُ الْيَدَيْنِ إِلَى الْمِرْفَقَيْنِ، وَمَسْحُ بَعْضِ الرَّأْسِ...',
    id: '<strong>Terjemah Otomatis (ID):</strong> Pasal: Fardhu wudhu ada enam: pertama niat bersamaan saat membasuh wajah, membasuh wajah, membasuh kedua tangan hingga siku, dan mengusap sebagian kepala.',
    muf: '<strong>Mufradat &amp; Turath.io:</strong> <em>النِّيَّةُ</em> (maksud dalam hati beriringan basuhan wajah) · Terhubung ke Fathul Qarib &amp; Minhajut Thalibin.'
  }
];

let demoIdx = 0, demoTimer = null, ytLoaded = false, ytPlayer = null, ytReady = false, ytPlaying = false, ytPoll = null;
const fmtSec = sec => `${String(Math.floor(Math.max(0, sec || 0) / 60)).padStart(2, '0')}:${String(Math.floor(Math.max(0, sec || 0) % 60)).padStart(2, '0')}`;

function setDemoBeat(idx, liveSec = null) {
  demoIdx = ((idx % DEMO_BEATS.length) + DEMO_BEATS.length) % DEMO_BEATS.length;
  const b = DEMO_BEATS[demoIdx];
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('home-yt-badge', b.badge);
  setText('home-yt-ts', liveSec !== null ? `${fmtSec(liveSec)} · Hal. ${demoIdx + 1}` : b.ts);
  document.querySelectorAll('#demo-chapters .ws-demo-chap').forEach(el => el.classList.toggle('is-now', Number(el.dataset.demoIdx) === demoIdx));
  document.querySelectorAll('#demo-pills .ws-node-pill').forEach(el => el.classList.toggle('is-now', Number(el.dataset.demoIdx) === demoIdx));
  setText('demo-pdf-badge', b.pageBadge);
  setText('demo-pdf-ar', b.ar);
  const idEl = document.getElementById('demo-pdf-id');
  const mufEl = document.getElementById('demo-pdf-muf');
  if (idEl) idEl.innerHTML = b.id;
  if (mufEl) mufEl.innerHTML = b.muf;
  setText('demo-node-label', `Cabang Aktif #${demoIdx + 1}`);
  for (let i = 0; i < 4; i++) {
    const active = i === demoIdx;
    const br = document.getElementById(`br-${i}`);
    const nd = document.getElementById(`nd-${i}`);
    if (br) {
      br.setAttribute('stroke', active ? '#f9dc95' : '#6a5124');
      br.setAttribute('stroke-opacity', active ? '1' : '0.32');
      br.setAttribute('stroke-width', active ? '2.2' : '1.4');
    }
    if (nd) {
      nd.setAttribute('fill', active ? '#2b2211' : '#141413');
      nd.setAttribute('stroke', active ? '#f9dc95' : '#2b2a28');
      nd.setAttribute('stroke-width', active ? '1.8' : '1');
    }
  }
}

function stopDemoLoop() { if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
function startDemoLoop() {
  if (demoTimer || ytPlaying || reduceMotion()) return;
  demoTimer = setInterval(() => setDemoBeat(demoIdx + 1), 4000);
}

function loadYouTubeOnDemand(seekSec = 0) {
  document.getElementById('yt-facade-btn')?.remove();
  const mountPlayer = () => {
    if (!(window.YT && window.YT.Player)) return;
    const vars = { rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1, enablejsapi: 1, start: Math.floor(seekSec) };
    if (location.origin.startsWith('http')) vars.origin = location.origin;
    ytPlayer = new window.YT.Player('home-yt-host', {
      videoId: HOME_YT_ID, width: '100%', height: '100%', playerVars: vars,
      events: {
        onReady: () => { ytReady = true; },
        onStateChange: e => {
          const S = window.YT.PlayerState;
          if (e.data === S.PLAYING) {
            ytPlaying = true; stopDemoLoop();
            const pill = document.getElementById('demo-sync-pill');
            if (pill) pill.textContent = 'YouTube Live Sync Aktif';
            clearInterval(ytPoll);
            ytPoll = setInterval(() => {
              if (!ytPlayer || !ytReady || typeof ytPlayer.getCurrentTime !== 'function') return;
              const t = Math.floor(ytPlayer.getCurrentTime() || 0);
              const m = DEMO_BEATS.findIndex(b => t >= b.startSec && t <= b.endSec);
              const target = m >= 0 ? m : 0;
              const tsEl = document.getElementById('home-yt-ts');
              if (tsEl) tsEl.textContent = `${fmtSec(t)} · Hal. ${target + 1}`;
              if (target !== demoIdx) setDemoBeat(target, t);
            }, 400);
          } else if (e.data === S.PAUSED || e.data === S.ENDED) {
            ytPlaying = false;
            clearInterval(ytPoll);
            const pill = document.getElementById('demo-sync-pill');
            if (pill) pill.textContent = 'Sinkronisasi Otomatis';
          }
        }
      }
    });
  };
  if (ytLoaded && window.YT?.Player) { mountPlayer(); return; }
  ytLoaded = true;
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { if (typeof prev === 'function') prev(); mountPlayer(); };
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.async = true;
  document.head.appendChild(s);
}

/* 2. MOTION UI/UX 1 — TURATH.IO (OFFSCREEN-PAUSED) */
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

let mtIdx = 0, mtTypeTimer = null, mtCycleTimer = null;
function renderTurathScene(idx, instant = false) {
  mtIdx = ((idx % TURATH_SCENES.length) + TURATH_SCENES.length) % TURATH_SCENES.length;
  const sc = TURATH_SCENES[mtIdx];
  document.querySelectorAll('#mt-chips .motion-chip').forEach(b => b.classList.toggle('is-active', Number(b.dataset.mtIdx) === mtIdx));
  const typedEl = document.getElementById('mt-typed-text');
  const rowsEl = document.getElementById('mt-results');
  if (!typedEl || !rowsEl) return;
  const isArabicQuery = /[\u0600-\u06FF]/.test(sc.query);
  typedEl.classList.toggle('is-ar', isArabicQuery);
  clearInterval(mtTypeTimer);
  if (instant || reduceMotion()) {
    typedEl.textContent = sc.query;
  } else {
    let p = 0;
    typedEl.textContent = '';
    mtTypeTimer = setInterval(() => {
      p++;
      typedEl.textContent = sc.query.slice(0, p);
      if (p >= sc.query.length) clearInterval(mtTypeTimer);
    }, 42);
  }
  rowsEl.innerHTML = sc.rows.map((r, i) => `
    <div class="motion-ib-row ${i === 0 ? 'is-top' : ''}" style="--d:${i * 85}ms">
      <div class="motion-ib-row__top">
        <div class="motion-ib-row__title"><b>${escapeHtml(r.book)}</b> · ${escapeHtml(r.topic)}</div>
        <span class="motion-ib-row__badge">${escapeHtml(r.badge)}</span>
      </div>
      <span class="motion-ib-ar">${escapeHtml(r.ar)}</span>
    </div>
  `).join('');
}

/* 3. MOTION UI/UX 2 — TASYJIR MIND MAP (OFFSCREEN-PAUSED) */
const MM_PALETTES = {
  obsidian_gold: { bg: '#0F0E0E', card: '#1A1716', activeFill: '#2C2211', line: '#C8A24A', text: '#F3EFE6', accent: '#F9DC95' },
  dark_gold:     { bg: '#16130E', card: '#221C13', activeFill: '#3A2C14', line: '#E5B557', text: '#FAF6EB', accent: '#FBE3A6' },
  klasik_kitab:  { bg: '#F6EEDB', card: '#EDE1C6', activeFill: '#DFCFA9', line: '#8C6A2F', text: '#2C1E14', accent: '#7A5610' },
  clean_print:   { bg: '#FFFFFF', card: '#F5F4F0', activeFill: '#EFE6D0', line: '#555555', text: '#141414', accent: '#9A7422' }
};
const MM_LAYOUTS = [
  { name: 'Tasyjir Klasik', ts: 'Sinkron · 06:01 · Hal. 2', act: 0 },
  { name: 'Horizontal RTL', ts: 'Sinkron · 13:41 · Hal. 3', act: 1 },
  { name: 'Radial Hub',     ts: 'Sinkron · 21:21 · Hal. 4', act: 2 },
  { name: 'Sequential Timeline', ts: 'Sinkron · 06:01 · Hal. 2', act: 1 },
  { name: 'Structured Matrix',   ts: 'Sinkron · 13:41 · Hal. 3', act: 0 }
];

let mmPalKey = 'obsidian_gold', mmLayIdx = 0, mmTimer = null, mmStep = 0;
function renderTasyjirMotion() {
  const p = MM_PALETTES[mmPalKey] || MM_PALETTES.obsidian_gold;
  const lay = MM_LAYOUTS[mmLayIdx] || MM_LAYOUTS[0];
  const canvas = document.getElementById('mm-live-canvas');
  const svg = document.getElementById('mm-live-svg');
  if (!canvas || !svg) return;
  canvas.style.backgroundColor = p.bg;
  canvas.style.borderColor = p.line;
  const lbl = document.getElementById('mm-live-layout-label');
  const ts = document.getElementById('mm-live-ts-label');
  if (lbl) { lbl.textContent = lay.name; lbl.style.color = p.accent; }
  if (ts) { ts.textContent = lay.ts; ts.style.color = p.text; }
  document.querySelectorAll('#mm-motion-pals .mm-pal-btn').forEach(b => b.classList.toggle('is-active', b.dataset.mpal === mmPalKey));
  document.querySelectorAll('#mm-motion-layouts .mm-layout-tag').forEach(b => b.classList.toggle('is-active', Number(b.dataset.mlay) === mmLayIdx));

  const nodes = ['Rukun Iman', 'Rukun Islam', 'Fardhu Wudhu'];
  const act = lay.act;
  const svgFont = 'font-family="Hanken Grotesk, system-ui, sans-serif"';
  if (mmLayIdx === 1) {
    svg.innerHTML = nodes.map((n, i) => {
      const y = 14 + i * 30, on = i === act;
      return `<path d="M266 53 C230 53, 224 ${y + 10}, 190 ${y + 10}" fill="none" stroke="${p.line}" stroke-width="${on ? 2.1 : 1.2}" opacity="${on ? 1 : 0.35}" class="${on ? 'is-flow' : ''}"/><rect x="24" y="${y}" width="164" height="21" rx="6" fill="${on ? p.activeFill : p.card}" stroke="${p.line}" stroke-width="${on ? 1.7 : 0.9}"/><text x="106" y="${y + 14}" ${svgFont} text-anchor="middle" fill="${on ? p.accent : p.text}" font-size="10.5" font-weight="${on ? 700 : 500}">${n}</text>`;
    }).join('') + `<rect x="266" y="40" width="102" height="26" rx="7" fill="${p.card}" stroke="${p.line}" stroke-width="1.4"/><text x="317" y="57" ${svgFont} text-anchor="middle" fill="${p.accent}" font-size="10.5" font-weight="700">Risalah Jami'ah</text>`;
  } else if (mmLayIdx === 2) {
    const pos = [[66, 22], [314, 22], [190, 88]];
    svg.innerHTML = nodes.map((n, i) => {
      const [x, y] = pos[i], on = i === act;
      return `<path d="M190 50 L${x} ${y}" fill="none" stroke="${p.line}" stroke-width="${on ? 2.1 : 1.2}" opacity="${on ? 1 : 0.35}" class="${on ? 'is-flow' : ''}"/><rect x="${x - 54}" y="${y - 11}" width="108" height="22" rx="11" fill="${on ? p.activeFill : p.card}" stroke="${p.line}" stroke-width="${on ? 1.7 : 0.9}"/><text x="${x}" y="${y + 3.5}" ${svgFont} text-anchor="middle" fill="${on ? p.accent : p.text}" font-size="10.5" font-weight="${on ? 700 : 500}">${n}</text>`;
    }).join('') + `<rect x="132" y="37" width="116" height="26" rx="13" fill="${p.activeFill}" stroke="${p.line}" stroke-width="1.5"/><text x="190" y="54" ${svgFont} text-anchor="middle" fill="${p.accent}" font-size="10.5" font-weight="700">Risalah Jami'ah</text>`;
  } else if (mmLayIdx === 3) {
    svg.innerHTML = `<path d="M40 54 L340 54" fill="none" stroke="${p.line}" stroke-width="2" opacity="0.45" class="is-flow"/>` + nodes.map((n, i) => {
      const x = 68 + i * 122, on = i === act;
      return `<circle cx="${x}" cy="54" r="${on ? 6.5 : 4.5}" fill="${on ? p.accent : p.card}" stroke="${p.line}" stroke-width="1.5"/><rect x="${x - 50}" y="12" width="100" height="24" rx="7" fill="${on ? p.activeFill : p.card}" stroke="${p.line}" stroke-width="${on ? 1.7 : 0.9}"/><text x="${x}" y="28" ${svgFont} text-anchor="middle" fill="${on ? p.accent : p.text}" font-size="10" font-weight="${on ? 700 : 500}">${i + 1}. ${n}</text><text x="${x}" y="80" ${svgFont} text-anchor="middle" fill="${p.text}" opacity="0.7" font-size="9.5">Hal. ${i + 2} · PDF</text>`;
    }).join('');
  } else if (mmLayIdx === 4) {
    svg.innerHTML = nodes.map((n, i) => {
      const x = 14 + i * 122, on = i === act;
      return `<rect x="${x}" y="14" width="110" height="76" rx="10" fill="${on ? p.activeFill : p.card}" stroke="${p.line}" stroke-width="${on ? 1.7 : 0.9}"/><text x="${x + 55}" y="38" ${svgFont} text-anchor="middle" fill="${p.accent}" font-size="10" font-weight="700">BAB 0${i + 1}</text><text x="${x + 55}" y="57" ${svgFont} text-anchor="middle" fill="${p.text}" font-size="10.5" font-weight="600">${n}</text><text x="${x + 55}" y="76" ${svgFont} text-anchor="middle" fill="${p.text}" opacity="0.68" font-size="9">Hal. ${i + 2} · PDF</text>`;
    }).join('');
  } else {
    const xs = [66, 190, 314];
    svg.innerHTML = nodes.map((n, i) => {
      const x = xs[i], on = i === act;
      return `<path d="M190 34 C190 52, ${x} 50, ${x} 68" fill="none" stroke="${p.line}" stroke-width="${on ? 2.1 : 1.2}" opacity="${on ? 1 : 0.35}" class="${on ? 'is-flow' : ''}"/><rect x="${x - 52}" y="68" width="104" height="26" rx="7" fill="${on ? p.activeFill : p.card}" stroke="${p.line}" stroke-width="${on ? 1.7 : 0.9}"/><text x="${x}" y="85" ${svgFont} text-anchor="middle" fill="${on ? p.accent : p.text}" font-size="10.5" font-weight="${on ? 700 : 500}">${n}</text>`;
    }).join('') + `<rect x="122" y="8" width="136" height="26" rx="8" fill="${p.card}" stroke="${p.line}" stroke-width="1.4"/><text x="190" y="25" ${svgFont} text-anchor="middle" fill="${p.accent}" font-size="11" font-weight="700">Risalah Jami'ah</text>`;
  }
}

async function boot() {
  await mountPublicHeader({ activeNav: 'home' });
  mountPublicFooter();
  hydrateIcons();
  setDemoBeat(0);
  renderTurathScene(0, true);
  renderTasyjirMotion();
  initMotion();

  bindVisibilityLoop(document.getElementById('ws-demo-box'), startDemoLoop, stopDemoLoop);
  bindVisibilityLoop(
    document.getElementById('motion-turath-card'),
    () => { if (!mtCycleTimer) mtCycleTimer = setInterval(() => renderTurathScene(mtIdx + 1), 4600); },
    () => { clearInterval(mtCycleTimer); mtCycleTimer = null; clearInterval(mtTypeTimer); }
  );
  bindVisibilityLoop(
    document.getElementById('motion-tasyjir-card'),
    () => {
      if (mmTimer) return;
      const palKeys = Object.keys(MM_PALETTES);
      mmTimer = setInterval(() => {
        mmStep++;
        mmLayIdx = mmStep % MM_LAYOUTS.length;
        if (mmStep % 2 === 0) mmPalKey = palKeys[(mmStep / 2) % palKeys.length];
        renderTasyjirMotion();
      }, 3500);
    },
    () => { clearInterval(mmTimer); mmTimer = null; }
  );

  document.getElementById('yt-facade-btn')?.addEventListener('click', () => {
    loadYouTubeOnDemand(DEMO_BEATS[demoIdx]?.startSec || 0);
  });

  document.getElementById('ws-demo-box')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-demo-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.demoIdx);
    setDemoBeat(idx);
    if (ytPlayer && ytReady && typeof ytPlayer.seekTo === 'function') {
      ytPlayer.seekTo(DEMO_BEATS[idx].startSec, true);
      ytPlayer.playVideo?.();
    }
  });

  document.getElementById('mt-chips')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-mt-idx]');
    if (btn) renderTurathScene(Number(btn.dataset.mtIdx), false);
  });
  document.getElementById('mm-motion-pals')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-mpal]');
    if (btn) { mmPalKey = btn.dataset.mpal; renderTasyjirMotion(); }
  });
  document.getElementById('mm-motion-layouts')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-mlay]');
    if (btn) { mmLayIdx = Number(btn.dataset.mlay); renderTasyjirMotion(); }
  });

  const cdEl = document.getElementById('live-countdown-inline');
  if (cdEl) {
    const startMs = new Date('2027-02-09T15:40:00+07:00').getTime();
    const tickCd = () => {
      const diff = Math.max(0, Math.floor((startMs - Date.now()) / 1000));
      const d = Math.floor(diff / 86400);
      const h = String(Math.floor((diff % 86400) / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      cdEl.innerHTML = `Mulai dalam <strong style="color:var(--brand-gold)">${d}h : ${h}j : ${m}m : ${s}d</strong>`;
    };
    tickCd();
    setInterval(tickCd, 1000);
  }

  const res = await api.getPrograms({ track: 'live' });
  const liveProg = res.ok && Array.isArray(res.data?.programs)
    ? res.data.programs.find(p => p.slug === 'khataman-risalah-jamiah')
    : null;
  if (liveProg) {
    const left = Math.max(0, (liveProg.quota_total || 200) - (liveProg.quota_filled || 142));
    const qEl = document.getElementById('live-quota-inline');
    if (qEl) qEl.textContent = `Rp ${Number(liveProg.price || 49000).toLocaleString('id-ID')} · Sisa ${left} kursi`;
  }
}

boot();
