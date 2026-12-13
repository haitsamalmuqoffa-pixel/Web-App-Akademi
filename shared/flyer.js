/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Bespoke 1-per-1 Luxury Flyer Engine
   Matches the website's pure Black & Glossy Metallic Gold system & exact fonts
   (Amiri Arabic, Newsreader Display/Numbers, Hanken Grotesk UI).
   Each of the 18 classes renders its own modified 3D Kitab Cover photo +
   Judul Buku Arab + Judul Buku Indo across 5 bespoke editorial layouts:
     1. sanctuary-hero      (Flagship Live Zoom & Grand Tatwir Kitabs)
     2. editorial-split     (Left 3D Kitab · Right Typography)
     3. arch-pedestal       (Islamic Arch Portal + Pedestal)
     4. collector-showcase  (5-Book 3D Collector Bundling Fan)
     5. minimal-monolith    (Executive Left Typography · Right 3D Kitab)
   ========================================================================== */

import { ACADEMY_META, formatRupiah } from './data.js';

export const FLYER_FORMATS = {
  portrait: { id: 'portrait', label: '4:5 · IG Feed & WA',       w: 1080, h: 1350, aspect: '4 / 5' },
  story:    { id: 'story',    label: '9:16 · IG Story & Status', w: 1080, h: 1920, aspect: '9 / 16' },
  square:   { id: 'square',   label: '1:1 · Persegi Katalog',    w: 1080, h: 1080, aspect: '1 / 1' }
};

export const LAYOUT_LABELS = {
  'sanctuary-hero':     'Sanctuary Mihrab Hero',
  'editorial-split':    'Editorial Split Kitab',
  'arch-pedestal':      'Turats Arch Pedestal',
  'collector-showcase': 'Collector Box Set',
  'minimal-monolith':   'Executive Monolith'
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCoverSrc(program) {
  return program.coverImage || `shared/kitab-covers/${program.slug}.png`;
}

function getLayout(program) {
  if (program.flyerLayout) return program.flyerLayout;
  if (program.format === 'Bundling') return 'collector-showcase';
  if (program.track === 'live') return 'sanctuary-hero';
  if (program.track === 'tematik') return 'minimal-monolith';
  return 'editorial-split';
}

/* 5 Distinct Islamic Architectural Gold Filigree Motifs (Pure Black & Gold) */
export function getMotifSVG(motif, uid = 'm1') {
  const gradDef = `
    <defs>
      <linearGradient id="${uid}_g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fbe3a6"/>
        <stop offset="50%" stop-color="#e9b85a"/>
        <stop offset="100%" stop-color="#9a6a1c"/>
      </linearGradient>
    </defs>`;

  if (motif === 'mihrab') {
    return `<svg class="flyer-motif" viewBox="0 0 400 500" fill="none" aria-hidden="true">${gradDef}
      <path d="M46 470 V182 C46 102 114 52 200 24 C286 52 354 102 354 182 V470" stroke="url(#${uid}_g)" stroke-opacity="0.34" stroke-width="1.3"/>
      <path d="M64 460 V190 C64 120 124 74 200 46 C276 74 336 120 336 190 V460" stroke="url(#${uid}_g)" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="4 7"/>
      <circle cx="200" cy="196" r="108" stroke="url(#${uid}_g)" stroke-opacity="0.18" stroke-width="1"/>
      <polygon points="200,34 204,45 216,45 207,52 210,63 200,56 190,63 193,52 184,45 196,45" fill="url(#${uid}_g)" fill-opacity="0.58"/>
    </svg>`;
  }

  if (motif === 'astrolabe') {
    return `<svg class="flyer-motif" viewBox="0 0 400 500" fill="none" aria-hidden="true">${gradDef}
      <circle cx="200" cy="200" r="154" stroke="url(#${uid}_g)" stroke-opacity="0.22" stroke-width="1.1" stroke-dasharray="5 9"/>
      <circle cx="200" cy="200" r="118" stroke="url(#${uid}_g)" stroke-opacity="0.28" stroke-width="1"/>
      <circle cx="200" cy="200" r="78" stroke="url(#${uid}_g)" stroke-opacity="0.15" stroke-width="1"/>
      <line x1="200" y1="32" x2="200" y2="368" stroke="url(#${uid}_g)" stroke-opacity="0.10" stroke-width="1"/>
      <line x1="36" y1="200" x2="364" y2="200" stroke="url(#${uid}_g)" stroke-opacity="0.10" stroke-width="1"/>
      <circle cx="200" cy="46" r="3" fill="#f9dc95" fill-opacity="0.72"/>
      <circle cx="318" cy="200" r="2.5" fill="#e9b85a" fill-opacity="0.55"/>
    </svg>`;
  }

  if (motif === 'crest') {
    return `<svg class="flyer-motif" viewBox="0 0 400 500" fill="none" aria-hidden="true">${gradDef}
      <rect x="22" y="22" width="356" height="456" rx="20" stroke="url(#${uid}_g)" stroke-opacity="0.42" stroke-width="1.3"/>
      <rect x="34" y="34" width="332" height="432" rx="14" stroke="url(#${uid}_g)" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="3 6"/>
      <polygon points="200,90 278,168 200,246 122,168" stroke="url(#${uid}_g)" stroke-opacity="0.22" stroke-width="1.1"/>
      <rect x="145" y="113" width="110" height="110" stroke="url(#${uid}_g)" stroke-opacity="0.22" stroke-width="1.1"/>
      <circle cx="200" cy="168" r="130" stroke="url(#${uid}_g)" stroke-opacity="0.14" stroke-width="1"/>
    </svg>`;
  }

  if (motif === 'arch') {
    return `<svg class="flyer-motif" viewBox="0 0 400 500" fill="none" aria-hidden="true">${gradDef}
      <path d="M30 62 V34 H58 M342 34 H370 V62 M30 438 V466 H58 M342 466 H370 V438" stroke="url(#${uid}_g)" stroke-opacity="0.48" stroke-width="1.4"/>
      <circle cx="272" cy="204" r="108" stroke="url(#${uid}_g)" stroke-opacity="0.20" stroke-width="1" stroke-dasharray="4 8"/>
      <circle cx="272" cy="204" r="76" stroke="url(#${uid}_g)" stroke-opacity="0.14" stroke-width="1"/>
      <line x1="34" y1="378" x2="366" y2="378" stroke="url(#${uid}_g)" stroke-opacity="0.14" stroke-width="1"/>
    </svg>`;
  }

  // Default: octagram (Rub el Hizb — Kurikulum Ta'sis)
  return `<svg class="flyer-motif" viewBox="0 0 400 500" fill="none" aria-hidden="true">${gradDef}
    <g transform="translate(200 198)">
      <rect x="-82" y="-82" width="164" height="164" stroke="url(#${uid}_g)" stroke-opacity="0.22" stroke-width="1.1"/>
      <rect x="-82" y="-82" width="164" height="164" transform="rotate(45)" stroke="url(#${uid}_g)" stroke-opacity="0.22" stroke-width="1.1"/>
      <circle cx="0" cy="0" r="128" stroke="url(#${uid}_g)" stroke-opacity="0.15" stroke-width="1" stroke-dasharray="4 8"/>
    </g>
    <rect x="26" y="26" width="348" height="448" rx="16" stroke="url(#${uid}_g)" stroke-opacity="0.18" stroke-width="1"/>
  </svg>`;
}

/* Mini-Flyer Header inside Program Cards (index.html & kelas-rekaman.html)
   Now features the real modified 3D Kitab Photo + Judul Buku Arab + Academy Brand! */
export function renderMiniFlyerPoster(program, owned = false) {
  const motif = program.motif || (program.format === 'Bundling' ? 'crest' : (program.track === 'live' ? 'mihrab' : (program.track === 'tatwir' ? 'astrolabe' : (program.track === 'tematik' ? 'arch' : 'octagram'))));
  const arTitle = program.arabicTitle || 'الأكاديمية العلمية';
  const coverSrc = getCoverSrc(program);
  const badgeRight = owned ? 'Terdaftar' : program.status;
  const isBundle = program.format === 'Bundling';
  const posterClass = isBundle
    ? 'loket-card__poster--bundle'
    : (program.track === 'live'
      ? 'loket-card__poster--live'
      : (program.track === 'tasis'
        ? 'loket-card__poster--tasis'
        : (program.track === 'tatwir' ? 'loket-card__poster--tatwir' : 'loket-card__poster--tematik')));

  return `
    <div class="loket-card__poster loket-card__poster--flyer ${posterClass}">
      ${getMotifSVG(motif, 'mp_' + program.id)}
      <div class="loket-card__top">
        <span class="f-badge f-badge--glass">${esc(program.trackLabel)} · ${esc(program.format)}</span>
        <span class="f-badge f-badge--glass">${esc(badgeRight)}</span>
      </div>
      <div class="mini-flyer-stage">
        <div class="mini-flyer-book ${isBundle ? 'is-bundle' : ''}">
          <img src="${esc(coverSrc)}" alt="Sampul Kitab ${esc(program.title)}" loading="lazy">
        </div>
        <div class="mini-flyer-meta">
          <p class="mini-flyer-ar">${esc(arTitle)}</p>
          <div class="mini-flyer-sub">
            <img src="shared/logo-akademi-mark.png" alt="" class="mini-flyer-logo">
            <span>${esc(program.formatDetail)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* Full Luxury 1-per-1 Flyer Live Preview Card HTML (used on flayer.html & kelas-mendatang.html) */
export function renderFlyerPreviewHTML(program, opts = {}) {
  const fmt = FLYER_FORMATS[opts.format || 'portrait'] || FLYER_FORMATS.portrait;
  const layout = getLayout(program);
  const motif = program.motif || 'octagram';
  const coverSrc = getCoverSrc(program);
  const arTitle = opts.arabicTitle || program.arabicTitle || 'أكاديمية توفيق المبتدئين';
  const idTitle = opts.title || program.title;
  const ustadz = opts.ustadz || program.author;
  const editionTag = program.editionTag || `${program.trackLabel.toUpperCase()} · ${program.flyerNo || '01'}`;
  const schedule = opts.schedule || program.schedule || `${program.sessions || 6} Sesi Rekaman HD · Akses Selamanya`;
  const promo = opts.promo || (program.format === 'Bundling' ? 'Hemat 31% · Kode TAUFQ25' : 'PDF Arab + Terjemah · Tasyjir');
  const cta = opts.cta || (program.track === 'live' || program.format === 'Live Zoom' ? 'DAFTAR LIVE ZOOM' : (program.format === 'Bundling' ? 'AMBIL PAKET HEMAT' : 'AKSES REKAMAN'));
  const isStory = fmt.id === 'story';
  const isSquare = fmt.id === 'square';
  const isBundle = layout === 'collector-showcase';

  // Choose tailored body markup per bespoke layout archetype
  let stageHTML = '';
  if (layout === 'editorial-split' && !isStory) {
    stageHTML = `
      <div class="flyer-split ${isSquare ? 'is-square' : ''}">
        <div class="flyer-book-stage flyer-book-stage--split">
          <img src="${esc(coverSrc)}" alt="Kitab ${esc(idTitle)}" class="flyer-book-img">
        </div>
        <div class="flyer-split-rule" aria-hidden="true"></div>
        <div class="flyer-split-copy">
          <span class="flyer-format-tag">${esc(program.format)} · ${esc(program.status)}</span>
          <p class="flyer-ar flyer-ar--split">${esc(arTitle)}</p>
          <h3 class="flyer-title flyer-title--split">${esc(idTitle)}</h3>
          <p class="flyer-author">${esc(ustadz)}</p>
          ${!isSquare ? `<p class="flyer-synopsis flyer-synopsis--left">${esc(program.synopsis)}</p>` : ''}
        </div>
      </div>`;
  } else if (layout === 'minimal-monolith' && !isStory) {
    stageHTML = `
      <div class="flyer-split flyer-split--rev ${isSquare ? 'is-square' : ''}">
        <div class="flyer-split-copy">
          <span class="flyer-format-tag">${esc(program.format)} · ${esc(program.status)}</span>
          <p class="flyer-ar flyer-ar--split">${esc(arTitle)}</p>
          <h3 class="flyer-title flyer-title--split">${esc(idTitle)}</h3>
          <p class="flyer-author">${esc(ustadz)}</p>
          ${!isSquare ? `<p class="flyer-synopsis flyer-synopsis--left">${esc(program.synopsis)}</p>` : ''}
        </div>
        <div class="flyer-book-stage flyer-book-stage--split">
          <img src="${esc(coverSrc)}" alt="Kitab ${esc(idTitle)}" class="flyer-book-img">
        </div>
      </div>`;
  } else if (layout === 'arch-pedestal') {
    stageHTML = `
      <div class="flyer-stack flyer-stack--arch ${isStory ? 'is-story' : ''} ${isSquare ? 'is-square' : ''}">
        <div class="flyer-arch-portal">
          <img src="${esc(coverSrc)}" alt="Kitab ${esc(idTitle)}" class="flyer-book-img flyer-book-img--arch">
        </div>
        <div class="flyer-title-plinth">
          <p class="flyer-ar">${esc(arTitle)}</p>
          <span class="flyer-gold-rule" aria-hidden="true"></span>
          <h3 class="flyer-title">${esc(idTitle)}</h3>
          <p class="flyer-author">${esc(ustadz)}</p>
        </div>
      </div>`;
  } else if (isBundle) {
    stageHTML = `
      <div class="flyer-stack flyer-stack--bundle ${isStory ? 'is-story' : ''} ${isSquare ? 'is-square' : ''}">
        <span class="flyer-format-tag">HEMAT 31% · 8 KITAB FONDASI TA'SIS</span>
        <div class="flyer-book-stage flyer-book-stage--bundle">
          <img src="${esc(coverSrc)}" alt="Koleksi 8 Kitab Ta'sis" class="flyer-book-img flyer-book-img--bundle">
        </div>
        <div class="flyer-title-plinth">
          <p class="flyer-ar">${esc(arTitle)}</p>
          <h3 class="flyer-title">${esc(idTitle)}</h3>
          <p class="flyer-author">${esc(ustadz)}</p>
        </div>
      </div>`;
  } else {
    // sanctuary-hero (and story vertical adaptation)
    stageHTML = `
      <div class="flyer-stack flyer-stack--sanctuary ${isStory ? 'is-story' : ''} ${isSquare ? 'is-square' : ''}">
        <span class="flyer-format-tag">${esc(program.format)} · ${esc(program.status)}</span>
        <p class="flyer-ar flyer-ar--crown">${esc(arTitle)}</p>
        <div class="flyer-book-stage flyer-book-stage--hero">
          <img src="${esc(coverSrc)}" alt="Kitab ${esc(idTitle)}" class="flyer-book-img flyer-book-img--hero">
        </div>
        <div class="flyer-title-plinth">
          <h3 class="flyer-title">${esc(idTitle)}</h3>
          <p class="flyer-author">${esc(ustadz)}</p>
        </div>
      </div>`;
  }

  return `
    <div class="flyer-sheet flyer-sheet--${fmt.id} flyer-layout--${layout}" style="aspect-ratio:${fmt.aspect}">
      <div class="flyer-sheet__inner">
        ${getMotifSVG(motif, 'fl_' + program.id + '_' + fmt.id)}
        <div class="flyer-top">
          <div class="flyer-brand">
            <img src="shared/logo-akademi-mark.png" alt="Logo Akademi Taufiqul Mubtadiin">
            <div>
              <b>AKADEMI TAUFIQUL MUBTADIIN</b>
              <span>Menyelaraskan Iman, Islam, dan Ihsan</span>
            </div>
          </div>
          <span class="flyer-track-pill">${esc(editionTag)}</span>
        </div>

        ${stageHTML}

        <div class="flyer-bottom">
          <div class="flyer-meta-grid">
            <div class="flyer-meta-pill">
              <small>JADWAL / FORMAT</small>
              <b>${esc(schedule)}</b>
            </div>
            <div class="flyer-meta-pill">
              <small>FASILITAS UTAMA</small>
              <b>${esc(promo)}</b>
            </div>
          </div>
          <div class="flyer-price-bar">
            <div>
              ${program.originalPrice ? `<span class="flyer-strike">${formatRupiah(program.originalPrice)}</span>` : '<span class="flyer-price-lbl">Investasi Ilmu</span>'}
              <b class="flyer-price-num">${formatRupiah(program.price)}</b>
            </div>
            <span class="flyer-cta-pill">${esc(cta)}</span>
          </div>
          <div class="flyer-foot-note">
            <span>akademitm.id · Edisi #${esc(program.flyerNo || '01')}</span>
            <span>WhatsApp · Instagram · Telegram</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   CANVAS HELPERS FOR 1080px HD PNG EXPORT (Exact Match to Bespoke Layouts!)
   ========================================================================== */
function wrapCanvasText(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) {
        // Put remaining words on last line, truncating gently only if overflowing
        const rest = words.slice(i).join(' ');
        let clipped = rest;
        while (ctx.measureText(clipped).width > maxWidth && clipped.length > 6) {
          clipped = clipped.slice(0, -2).trim() + '…';
        }
        lines.push(clipped);
        return lines;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawImageContain(ctx, img, boxX, boxY, boxW, boxH) {
  if (!img) return;
  const ratio = Math.min(boxW / img.width, boxH / img.height);
  const dw = img.width * ratio;
  const dh = img.height * ratio;
  const dx = boxX + (boxW - dw) / 2;
  const dy = boxY + (boxH - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function makeGoldTextGradient(ctx, yTop, yBot) {
  const g = ctx.createLinearGradient(0, yTop, 0, yBot);
  g.addColorStop(0, '#fff3cd');
  g.addColorStop(0.5, '#f2c86b');
  g.addColorStop(1, '#c99335');
  return g;
}

function drawGoldDivider(ctx, cx, y, halfWidth = 150) {
  const g = ctx.createLinearGradient(cx - halfWidth, y, cx + halfWidth, y);
  g.addColorStop(0, 'rgba(233,184,90,0)');
  g.addColorStop(0.5, 'rgba(252,232,178,0.88)');
  g.addColorStop(1, 'rgba(233,184,90,0)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  // Center diamond ornament
  ctx.save();
  ctx.translate(cx, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#fbe3a6';
  ctx.fillRect(-4.5, -4.5, 9, 9);
  ctx.restore();
}

function drawFitArabic(ctx, text, x, y, maxW, baseSize = 54, align = 'center') {
  let size = baseSize;
  ctx.font = `700 ${size}px "Amiri", Georgia, serif`;
  while (ctx.measureText(text).width > maxW && size > 28) {
    size -= 2;
    ctx.font = `700 ${size}px "Amiri", Georgia, serif`;
  }
  ctx.textAlign = align;
  ctx.fillStyle = makeGoldTextGradient(ctx, y - size, y + 10);
  ctx.fillText(text, x, y);
  return size;
}

function drawFormatPill(ctx, text, x, y, align = 'center') {
  ctx.font = '600 19px "Hanken Grotesk", Inter, sans-serif';
  const pw = ctx.measureText(text).width + 44;
  const rx = align === 'left' ? x : (align === 'right' ? x - pw : x - pw / 2);
  drawRoundedRect(ctx, rx, y, pw, 42, 21);
  ctx.fillStyle = '#171614';
  ctx.fill();
  ctx.strokeStyle = '#7e5d24';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#f9dc95';
  ctx.textAlign = 'center';
  ctx.fillText(text, rx + pw / 2, y + 27);
  return pw;
}

/* Render high-resolution 1080px flyer directly onto an HTML5 Canvas and return it */
export async function renderFlyerToCanvas(program, opts = {}) {
  if (document.fonts?.ready) {
    try { await document.fonts.ready; } catch {}
  }
  const fmt = FLYER_FORMATS[opts.format || 'portrait'] || FLYER_FORMATS.portrait;
  const layout = getLayout(program);
  const W = fmt.w;
  const H = fmt.h;
  const cx = W / 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Preload seamless transparent Logo Akademi Mark + Modified 3D Kitab Photo in parallel
  const [logoImg, coverImg] = await Promise.all([
    loadImage(opts.logoUrl || 'shared/logo-akademi-mark.png'),
    loadImage(opts.coverUrl || getCoverSrc(program))
  ]);

  const arTitle = opts.arabicTitle || program.arabicTitle || 'أكاديمية توفيق المبتدئين';
  const idTitle = opts.title || program.title;
  const ustadz = opts.ustadz || program.author;
  const editionTag = program.editionTag || `${String(program.trackLabel || 'KURIKULUM').toUpperCase()} · ${program.flyerNo || '01'}`;
  const schedule = opts.schedule || program.schedule || `${program.sessions || 6} Sesi Rekaman HD · Akses Selamanya`;
  const promo = opts.promo || (program.format === 'Bundling' ? 'Hemat 31% · Kode TAUFQ25' : 'PDF Arab + Terjemah · Tasyjir');
  const cta = opts.cta || (program.track === 'live' || program.format === 'Live Zoom' ? 'DAFTAR LIVE ZOOM' : (program.format === 'Bundling' ? 'AMBIL PAKET HEMAT' : 'AKSES REKAMAN'));

  // 1. Deep Obsidian Canvas + Warm Champagne-Gold Radial Spotlight
  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, W, H);

  const spotX = layout === 'editorial-split' && fmt.id !== 'story'
    ? W * 0.30
    : (layout === 'minimal-monolith' && fmt.id !== 'story' ? W * 0.72 : W * 0.50);
  const spotY = fmt.id === 'story' ? H * 0.38 : H * 0.42;
  const aura = ctx.createRadialGradient(spotX, spotY, 30, spotX, spotY, W * 0.72);
  aura.addColorStop(0, 'rgba(233, 184, 90, 0.28)');
  aura.addColorStop(0.45, 'rgba(154, 106, 28, 0.08)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // 2. Vance Architectural Double-Bezel Outer & Inner Frame
  const pad = 38;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 40);
  ctx.fillStyle = '#0a0a09';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#292723';
  ctx.stroke();

  const inPad = 56;
  drawRoundedRect(ctx, inPad, inPad, W - inPad * 2, H - inPad * 2, 28);
  const cardBg = ctx.createLinearGradient(0, inPad, 0, H - inPad);
  cardBg.addColorStop(0, '#161512');
  cardBg.addColorStop(0.5, '#0d0c0b');
  cardBg.addColorStop(1, '#070706');
  ctx.fillStyle = cardBg;
  ctx.fill();

  const goldStroke = ctx.createLinearGradient(inPad, inPad, W - inPad, H - inPad);
  goldStroke.addColorStop(0, '#fce8b2');
  goldStroke.addColorStop(0.5, '#c99a4a');
  goldStroke.addColorStop(1, '#6a4d1d');
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = goldStroke;
  ctx.stroke();

  // Top 3px Specular Gold Rim Gleam
  const rim = ctx.createLinearGradient(W * 0.16, inPad, W * 0.84, inPad);
  rim.addColorStop(0, 'rgba(249,220,149,0)');
  rim.addColorStop(0.5, 'rgba(255,241,200,0.95)');
  rim.addColorStop(1, 'rgba(249,220,149,0)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.16, inPad + 1);
  ctx.lineTo(W * 0.84, inPad + 1);
  ctx.stroke();

  // 3. Bespoke Islamic Architectural Filigree Motif
  const motif = program.motif || 'octagram';
  ctx.save();
  ctx.strokeStyle = 'rgba(233, 184, 90, 0.22)';
  ctx.lineWidth = 1.8;
  const motifY = fmt.id === 'story' ? H * 0.39 : H * 0.43;
  if (motif === 'mihrab') {
    ctx.beginPath();
    ctx.moveTo(140, H - 300);
    ctx.lineTo(140, motifY - 30);
    ctx.bezierCurveTo(140, motifY - 220, cx - 140, motifY - 285, cx, motifY - 325);
    ctx.bezierCurveTo(cx + 140, motifY - 285, W - 140, motifY - 220, W - 140, motifY - 30);
    ctx.lineTo(W - 140, H - 300);
    ctx.stroke();
  } else if (motif === 'astrolabe') {
    [280, 212, 146].forEach((r, idx) => {
      ctx.beginPath();
      ctx.setLineDash(idx === 0 ? [10, 14] : []);
      ctx.arc(cx, motifY, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  } else if (motif === 'crest') {
    drawRoundedRect(ctx, inPad + 18, inPad + 18, W - (inPad + 18) * 2, H - (inPad + 18) * 2, 20);
    ctx.setLineDash([6, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(cx, motifY - 20);
    ctx.strokeRect(-165, -165, 330, 330);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-165, -165, 330, 330);
  } else if (motif === 'arch') {
    // Minimal executive corner brackets cleanly framing inner border (zero text collision)
    const m = inPad + 16;
    const arm = 30;
    ctx.strokeStyle = 'rgba(249, 220, 149, 0.44)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(m, m + arm); ctx.lineTo(m, m); ctx.lineTo(m + arm, m);
    ctx.moveTo(W - m - arm, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + arm);
    ctx.moveTo(m, H - m - arm); ctx.lineTo(m, H - m); ctx.lineTo(m + arm, H - m);
    ctx.moveTo(W - m - arm, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - arm);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(233, 184, 90, 0.20)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(spotX, motifY, 224, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.translate(spotX, motifY);
    ctx.strokeRect(-155, -155, 310, 310);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-155, -155, 310, 310);
    ctx.setLineDash([8, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, 235, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // 4. Header Bar: Seamless Transparent Gold Crest + Brand + Bespoke Edition Tag
  const leftX = inPad + 46;
  const rightX = W - inPad - 46;
  const headY = inPad + 42;
  if (logoImg) {
    // Soft warm champagne radial aura behind the borderless transparent emblem (melts into obsidian!)
    const logoAura = ctx.createRadialGradient(leftX + 38, headY + 38, 6, leftX + 38, headY + 38, 46);
    logoAura.addColorStop(0, 'rgba(233, 184, 90, 0.24)');
    logoAura.addColorStop(1, 'rgba(233, 184, 90, 0)');
    ctx.fillStyle = logoAura;
    ctx.beginPath();
    ctx.arc(leftX + 38, headY + 38, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(logoImg, leftX + 2, headY + 2, 72, 72);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f9dc95';
  ctx.font = '700 20px "Hanken Grotesk", Inter, sans-serif';
  ctx.fillText('AKADEMI TAUFIQUL MUBTADIIN', leftX + 94, headY + 33);
  ctx.fillStyle = '#a3a19b';
  ctx.font = '500 17px "Hanken Grotesk", Inter, sans-serif';
  ctx.fillText(ACADEMY_META.motto, leftX + 94, headY + 59);

  // Edition Pill (top-right)
  ctx.font = '700 16px "Hanken Grotesk", Inter, sans-serif';
  const tw = ctx.measureText(editionTag).width + 38;
  drawRoundedRect(ctx, rightX - tw, headY + 17, tw, 42, 21);
  ctx.fillStyle = 'rgba(233, 184, 90, 0.15)';
  ctx.fill();
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#fce8b2';
  ctx.textAlign = 'center';
  ctx.fillText(editionTag, rightX - tw / 2, headY + 44);

  // Subtle header separator hairline
  const sepG = ctx.createLinearGradient(leftX, headY + 98, rightX, headY + 98);
  sepG.addColorStop(0, 'rgba(201,154,74,0.08)');
  sepG.addColorStop(0.5, 'rgba(249,220,149,0.35)');
  sepG.addColorStop(1, 'rgba(201,154,74,0.08)');
  ctx.strokeStyle = sepG;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(leftX, headY + 98);
  ctx.lineTo(rightX, headY + 98);
  ctx.stroke();

  // Compute safe vertical body zone between Header and Bottom Footer
  const bodyTop = headY + 114;
  const colophonY = H - inPad - 30;
  const priceBarY = colophonY - 126;
  const metaY = priceBarY - 114;
  const bodyBot = metaY - 26;
  const bodyH = bodyBot - bodyTop;
  const innerW = rightX - leftX;

  // 5. BESPOKE 1-PER-1 BODY COMPOSITION (Real Modified 3D Kitab + Judul Arab + Judul Indo!)
  if (layout === 'editorial-split' && fmt.id !== 'story') {
    // Left 46%: Hero 3D Kitab Photo | Gold Vertical Hairline | Right 50%: Arab + Indo + Muallif + Synopsis
    const bookBoxW = innerW * 0.46;
    const bookBoxH = Math.min(bodyH - 12, fmt.id === 'square' ? 430 : 540);
    const bookBoxY = bodyTop + (bodyH - bookBoxH) / 2;
    drawImageContain(ctx, coverImg, leftX - 18, bookBoxY, bookBoxW + 24, bookBoxH);

    // Vertical hairline divider
    const divX = leftX + bookBoxW + 16;
    const vG = ctx.createLinearGradient(divX, bodyTop + 36, divX, bodyBot - 36);
    vG.addColorStop(0, 'rgba(233,184,90,0)');
    vG.addColorStop(0.5, 'rgba(249,220,149,0.55)');
    vG.addColorStop(1, 'rgba(233,184,90,0)');
    ctx.strokeStyle = vG;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(divX, bodyTop + 36);
    ctx.lineTo(divX, bodyBot - 36);
    ctx.stroke();

    // Right Column Typography
    const tx = divX + 32;
    const colW = rightX - tx;
    const tCenterY = bodyTop + bodyH * 0.5;
    let cyTxt = tCenterY - (fmt.id === 'square' ? 145 : 195);

    drawFormatPill(ctx, `${program.format}  ·  ${program.status}`, tx, cyTxt, 'left');
    cyTxt += 108;

    // Judul Buku Arab (Right-aligned inside right column or cleanly centered in right column!)
    drawFitArabic(ctx, arTitle, tx + colW, cyTxt, colW, fmt.id === 'square' ? 42 : 48, 'right');
    cyTxt += 66;

    // Judul Buku Indo (Newsreader Serif)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fafafa';
    const titleSz = fmt.id === 'square' ? 42 : 48;
    ctx.font = `500 ${titleSz}px "Newsreader", Georgia, serif`;
    const tLines = wrapCanvasText(ctx, idTitle, colW, 3);
    for (const ln of tLines) {
      ctx.fillText(ln, tx, cyTxt);
      cyTxt += titleSz * 1.14;
    }

    // Muallif
    cyTxt += 6;
    ctx.fillStyle = '#e9b85a';
    ctx.font = '600 22px "Hanken Grotesk", Inter, sans-serif';
    const authLines = wrapCanvasText(ctx, ustadz, colW, 2);
    for (const al of authLines) {
      ctx.fillText(al, tx, cyTxt);
      cyTxt += 28;
    }

    // Synopsis (portrait)
    if (fmt.id !== 'square') {
      cyTxt += 14;
      ctx.fillStyle = '#b9b4aa';
      ctx.font = '400 20px "Hanken Grotesk", Inter, sans-serif';
      const synLines = wrapCanvasText(ctx, program.synopsis, colW, 4);
      for (const sl of synLines) {
        ctx.fillText(sl, tx, cyTxt);
        cyTxt += 29;
      }
    }
  } else if (layout === 'minimal-monolith' && fmt.id !== 'story') {
    // Left 51%: Crisp Typography | Right 46%: 3D Kitab Photo on Gold Orbit Stage
    const colW = innerW * 0.50;
    const tx = leftX;
    const tCenterY = bodyTop + bodyH * 0.5;
    let cyTxt = tCenterY - (fmt.id === 'square' ? 145 : 205);

    drawFormatPill(ctx, `${program.format}  ·  ${program.status}`, tx, cyTxt, 'left');
    cyTxt += 108;

    // Judul Buku Arab
    drawFitArabic(ctx, arTitle, tx + colW, cyTxt, colW, fmt.id === 'square' ? 42 : 48, 'right');
    cyTxt += 66;

    // Judul Buku Indo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fafafa';
    const titleSz = fmt.id === 'square' ? 40 : 46;
    ctx.font = `500 ${titleSz}px "Newsreader", Georgia, serif`;
    const tLines = wrapCanvasText(ctx, idTitle, colW, 3);
    for (const ln of tLines) {
      ctx.fillText(ln, tx, cyTxt);
      cyTxt += titleSz * 1.15;
    }

    cyTxt += 8;
    ctx.fillStyle = '#e9b85a';
    ctx.font = '600 21px "Hanken Grotesk", Inter, sans-serif';
    ctx.fillText(ustadz, tx, cyTxt);

    if (fmt.id !== 'square') {
      cyTxt += 36;
      ctx.fillStyle = '#b9b4aa';
      ctx.font = '400 20px "Hanken Grotesk", Inter, sans-serif';
      const synLines = wrapCanvasText(ctx, program.synopsis, colW, 4);
      for (const sl of synLines) {
        ctx.fillText(sl, tx, cyTxt);
        cyTxt += 29;
      }
    }

    // Right 3D Kitab Photo
    const bookBoxW = innerW * 0.47;
    const bookBoxH = Math.min(bodyH - 10, fmt.id === 'square' ? 430 : 540);
    const bookBoxY = bodyTop + (bodyH - bookBoxH) / 2;
    drawImageContain(ctx, coverImg, leftX + colW + 18, bookBoxY, bookBoxW + 12, bookBoxH);
  } else if (layout === 'arch-pedestal') {
    // Centered Islamic Arch Portal housing the 3D Kitab + Plinth beneath with Arab + Indo + Muallif + Synopsis
    const isSt = fmt.id === 'story';
    const isSq = fmt.id === 'square';
    const archW = isSq ? 350 : (isSt ? 530 : 445);
    const archH = isSq ? 290 : (isSt ? 600 : 450);
    const archX = cx - archW / 2;
    const archY = bodyTop + (isSt ? 64 : 10);

    // Subtle double gold arch portal outline
    ctx.save();
    const archGrad = ctx.createLinearGradient(archX, archY, archX, archY + archH);
    archGrad.addColorStop(0, 'rgba(252, 232, 178, 0.55)');
    archGrad.addColorStop(0.7, 'rgba(201, 154, 74, 0.25)');
    archGrad.addColorStop(1, 'rgba(201, 154, 74, 0.04)');
    ctx.strokeStyle = archGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(archX, archY + archH);
    ctx.lineTo(archX, archY + archW * 0.44);
    ctx.quadraticCurveTo(archX, archY + 26, cx, archY);
    ctx.quadraticCurveTo(archX + archW, archY + 26, archX + archW, archY + archW * 0.44);
    ctx.lineTo(archX + archW, archY + archH);
    ctx.stroke();
    ctx.restore();

    drawImageContain(ctx, coverImg, cx - archW * 0.48, archY + 14, archW * 0.96, archH - 10);

    // Gold pedestal line
    const pedY = archY + archH + 8;
    drawGoldDivider(ctx, cx, pedY, 220);

    // Arabic Title + Indonesian Title + Muallif + Concise Synopsis
    let ty = pedY + (isSt ? 84 : (isSq ? 52 : 64));
    drawFitArabic(ctx, arTitle, cx, ty, innerW - 40, isSq ? 42 : (isSt ? 58 : 50), 'center');

    ty += isSq ? 50 : (isSt ? 72 : 58);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fafafa';
    const tSz = isSq ? 42 : (isSt ? 56 : 48);
    ctx.font = `500 ${tSz}px "Newsreader", Georgia, serif`;
    const tLines = wrapCanvasText(ctx, idTitle, innerW - 60, 2);
    for (const ln of tLines) {
      ctx.fillText(ln, cx, ty);
      ty += tSz * 1.12;
    }

    ctx.fillStyle = '#e9b85a';
    ctx.font = `600 ${isSt ? 26 : 22}px "Hanken Grotesk", Inter, sans-serif`;
    ctx.fillText(ustadz, cx, ty + 4);

    if (!isSq) {
      ctx.fillStyle = '#b9b4aa';
      ctx.font = `400 ${isSt ? 24 : 20}px "Hanken Grotesk", Inter, sans-serif`;
      const synLines = wrapCanvasText(ctx, program.synopsis, innerW - 140, 2);
      let sy = ty + (isSt ? 48 : 38);
      for (const sl of synLines) {
        ctx.fillText(sl, cx, sy);
        sy += isSt ? 34 : 28;
      }
    }
  } else if (layout === 'collector-showcase') {
    // Grand 5-Kitab Collector Bundle Showcase
    const isSt = fmt.id === 'story';
    const isSq = fmt.id === 'square';
    let curY = bodyTop + (isSt ? 60 : 8);
    drawFormatPill(ctx, "HEMAT 31%  ·  8 KITAB FONDASI TA'SIS", cx, curY, 'center');
    curY += 50;

    const bundleH = isSq ? 275 : (isSt ? 580 : 450);
    const bundleW = isSq ? 460 : (isSt ? 780 : 680);
    drawImageContain(ctx, coverImg, cx - bundleW / 2, curY, bundleW, bundleH);
    curY += bundleH + (isSq ? 42 : (isSt ? 76 : 52));

    drawFitArabic(ctx, arTitle, cx, curY, innerW - 40, isSq ? 42 : (isSt ? 58 : 48), 'center');
    curY += isSq ? 50 : (isSt ? 70 : 56);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fafafa';
    const tSz = isSq ? 40 : (isSt ? 54 : 46);
    ctx.font = `500 ${tSz}px "Newsreader", Georgia, serif`;
    const tLines = wrapCanvasText(ctx, idTitle, innerW - 50, 2);
    for (const ln of tLines) {
      ctx.fillText(ln, cx, curY);
      curY += tSz * 1.12;
    }

    ctx.fillStyle = '#e9b85a';
    ctx.font = `600 ${isSt ? 25 : 21}px "Hanken Grotesk", Inter, sans-serif`;
    ctx.fillText(`${ustadz}  ·  ${program.sessions} Sesi Rekaman`, cx, curY + 4);

    if (!isSq) {
      drawGoldDivider(ctx, cx, curY + 30, 170);
      ctx.fillStyle = '#b9b4aa';
      ctx.font = `400 ${isSt ? 24 : 20}px "Hanken Grotesk", Inter, sans-serif`;
      const synLines = wrapCanvasText(ctx, program.synopsis, innerW - 140, 2);
      let sy = curY + (isSt ? 68 : 60);
      for (const sl of synLines) {
        ctx.fillText(sl, cx, sy);
        sy += isSt ? 34 : 28;
      }
    }
  } else {
    // sanctuary-hero (and Story vertical layout for split/monolith!)
    const isSt = fmt.id === 'story';
    const isSq = fmt.id === 'square';
    let curY = bodyTop + (isSt ? 52 : 6);

    drawFormatPill(ctx, `${program.format}  ·  ${program.status}`, cx, curY, 'center');
    curY += isSt ? 102 : (isSq ? 80 : 90);

    // Crowning Arabic Title (Amiri Bold Gold Foil)
    drawFitArabic(ctx, arTitle, cx, curY, innerW - 40, isSq ? 44 : (isSt ? 60 : 54), 'center');
    curY += isSq ? 12 : (isSt ? 28 : 14);

    // Centerpiece 3D Modified Kitab Photo
    const bookH = isSq ? 245 : (isSt ? 590 : 425);
    const bookW = isSq ? 260 : (isSt ? 530 : 430);
    drawImageContain(ctx, coverImg, cx - bookW / 2, curY, bookW, bookH);
    curY += bookH + (isSq ? 30 : (isSt ? 64 : 38));

    // Indonesian Editorial Display Title (Newsreader)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fafafa';
    const tSz = isSq ? 40 : (isSt ? 56 : 46);
    ctx.font = `500 ${tSz}px "Newsreader", Georgia, serif`;
    const tLines = wrapCanvasText(ctx, idTitle, innerW - 60, 2);
    for (const ln of tLines) {
      ctx.fillText(ln, cx, curY);
      curY += tSz * 1.12;
    }

    // Muallif + gold hairline ornament + concise synopsis
    ctx.fillStyle = '#e9b85a';
    ctx.font = `600 ${isSt ? 26 : 22}px "Hanken Grotesk", Inter, sans-serif`;
    ctx.fillText(ustadz, cx, curY + 4);

    if (!isSq) {
      drawGoldDivider(ctx, cx, curY + 30, 160);
      ctx.fillStyle = '#c4bfb6';
      ctx.font = `400 ${isSt ? 25 : 20}px "Hanken Grotesk", Inter, sans-serif`;
      const synLines = wrapCanvasText(ctx, program.synopsis, innerW - 140, isSt ? 3 : 2);
      let sy = curY + (isSt ? 74 : 60);
      for (const sl of synLines) {
        ctx.fillText(sl, cx, sy);
        sy += isSt ? 36 : 28;
      }
    }
  }

  // 6. Bottom Metadata Double-Bezel Pills
  const halfW = (innerW - 20) / 2;
  const metaCards = [
    { lbl: 'JADWAL / FORMAT', val: schedule },
    { lbl: 'FASILITAS PESERTA', val: promo }
  ];
  metaCards.forEach((mc, idx) => {
    const bx = leftX + idx * (halfW + 20);
    drawRoundedRect(ctx, bx, metaY, halfW, 92, 18);
    ctx.fillStyle = 'rgba(20, 19, 17, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#2d2b26';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#928d82';
    ctx.font = '600 15px "Hanken Grotesk", Inter, sans-serif';
    ctx.fillText(mc.lbl, bx + 22, metaY + 32);

    ctx.fillStyle = '#fafafa';
    ctx.font = '600 20px "Hanken Grotesk", Inter, sans-serif';
    const valLine = wrapCanvasText(ctx, mc.val, halfW - 44, 1)[0] || '';
    ctx.fillText(valLine, bx + 22, metaY + 66);
  });

  // 7. Glossy Gold Price & CTA Bar
  drawRoundedRect(ctx, leftX, priceBarY, innerW, 108, 22);
  ctx.fillStyle = '#141310';
  ctx.fill();
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  if (program.originalPrice) {
    const oldTxt = formatRupiah(program.originalPrice);
    ctx.fillStyle = '#8e8a80';
    ctx.font = '500 18px "Hanken Grotesk", Inter, sans-serif';
    ctx.fillText(oldTxt, leftX + 28, priceBarY + 34);
    const ow = ctx.measureText(oldTxt).width;
    ctx.strokeStyle = '#8e8a80';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(leftX + 28, priceBarY + 28);
    ctx.lineTo(leftX + 28 + ow, priceBarY + 28);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#a3a19b';
    ctx.font = '500 17px "Hanken Grotesk", Inter, sans-serif';
    ctx.fillText('Investasi Ilmu', leftX + 28, priceBarY + 34);
  }
  ctx.fillStyle = '#fce8b2';
  ctx.font = '500 44px "Newsreader", Georgia, serif';
  ctx.fillText(formatRupiah(program.price), leftX + 28, priceBarY + 84);

  // Glossy Metallic Gold CTA Pill
  ctx.font = '700 20px "Hanken Grotesk", Inter, sans-serif';
  const ctaW = Math.min(440, Math.max(270, ctx.measureText(cta).width + 64));
  const ctaX = rightX - ctaW - 18;
  const ctaY = priceBarY + 22;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, 64, 32);
  const ctaBg = ctx.createLinearGradient(ctaX, ctaY, ctaX, ctaY + 64);
  ctaBg.addColorStop(0, '#fbe3a6');
  ctaBg.addColorStop(0.5, '#e9b85a');
  ctaBg.addColorStop(1, '#c99232');
  ctx.fillStyle = ctaBg;
  ctx.fill();
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.fillText(cta, ctaX + ctaW / 2, ctaY + 39);

  // 8. Footer Colophon
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8e8a80';
  ctx.font = '500 16px "Hanken Grotesk", Inter, sans-serif';
  ctx.fillText(`akademitm.id  ·  Edisi #${program.flyerNo || '01'}  ·  Berdiri ${ACADEMY_META.founded}`, leftX + 4, colophonY);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c99a4a';
  ctx.fillText('WhatsApp  ·  Instagram  ·  Telegram', rightX - 4, colophonY);

  return canvas;
}

/* Trigger browser PNG HD download for any class flyer */
export async function exportFlyerPNG(program, opts = {}) {
  const fmt = FLYER_FORMATS[opts.format || 'portrait'] || FLYER_FORMATS.portrait;
  const canvas = await renderFlyerToCanvas(program, opts);
  const link = document.createElement('a');
  link.download = `${program.flyerNo || '00'}-flayer-${program.slug}-${fmt.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
