import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PROGRAMS, formatRupiah } from '@akademi/shared/data';
import { getProgramCategory } from '@akademi/shared/prefs';
import { useProgramsQuery } from '../hooks/useCatalog.js';
import { PublicLayout } from '../components/PublicLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { normalizeAsset } from '../components/CheckoutDrawer.jsx';
import { useCheckout } from '../context/CheckoutContext.jsx';

const PAGE_SIZE = 9;
const TRACKS = [
  { key: 'all', label: 'Semua' },
  { key: 'live', label: 'Live Zoom' },
  { key: 'tasis', label: "Kurikulum Ta'sis" },
  { key: 'tatwir', label: 'Kurikulum Tatwir' },
  { key: 'tematik', label: 'Kelas Tematik' },
  { key: 'bundle', label: 'Bundling Hemat' }
];

export function KatalogPage() {
  const { openCheckout } = useCheckout();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [format, setFormat] = useState('all');
  const [track, setTrack] = useState(searchParams.get('track') || 'all');
  const [page, setPage] = useState(1);

  const { data: programsRes } = useProgramsQuery({}, {
    placeholderData: { total: PROGRAMS.length, programs: PROGRAMS },
  });
  const programs = Array.isArray(programsRes?.programs) && programsRes.programs.length
    ? programsRes.programs
    : PROGRAMS;

  useEffect(() => {
    const t = searchParams.get('track');
    if (t) setTrack(t);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs.filter(p => {
      const tr = p.track || p.curriculum_track || '';
      const fmt = p.format || p.type || '';
      if (track === 'bundle' && fmt !== 'Bundling') return false;
      if (track !== 'all' && track !== 'bundle' && tr !== track) return false;
      if (format !== 'all' && !fmt.toLowerCase().includes(format.toLowerCase())) return false;
      const cat = getProgramCategory(p);
      if (q && !`${p.title} ${p.author} ${cat} ${p.synopsis || ''} ${p.trackLabel || p.track_label || ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [programs, search, format, track]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <PublicLayout activeNav="katalog">
      <main className="f-wrap cat-main">
        <section className="cat-head">
          <h1>Katalog Kelas <em>Kajian</em></h1>
          <p>Jelajahi seluruh {programs.length} program kajian kitab kuning terstruktur bersama Dewan Asatidz Akademi Taufiqul Mubtadiin.</p>
        </section>

        <section className="cat-controls">
          <div className="cat-search-row">
            <div className="cat-search-box">
              <Icon name="search" size={16} />
              <input
                className="f-input"
                type="search"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Cari judul kitab, pengarang, atau bidang ilmu..."
              />
            </div>
            <div className="cat-sort-wrap">
              <label htmlFor="cat-format-select">Format:</label>
              <select
                className="f-select"
                id="cat-format-select"
                value={format}
                onChange={e => { setFormat(e.target.value); setPage(1); }}
              >
                <option value="all">Semua Format</option>
                <option value="Live Zoom">Live Zoom</option>
                <option value="Rekaman">Rekaman / E-Course</option>
                <option value="Bundling">Paket Bundling</option>
              </select>
            </div>
          </div>

          <div className="pill-group" role="tablist">
            {TRACKS.map(t => (
              <button
                key={t.key}
                type="button"
                className={`filter-pill ${track === t.key ? 'is-active' : ''}`}
                onClick={() => { setTrack(t.key); setPage(1); }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section className="bundle-strip">
          <div>
            <span className="f-badge f-badge--gold">Rekomendasi Kurikulum Dasar · Hemat 25%</span>
            <h2>Paket Bundling 8 Kitab Kurikulum Ta&apos;sis</h2>
            <p className="f-caption" style={{ margin: 0 }}>
              Akses selamanya seluruh 8 kitab fondasi Ta&apos;sis, PDF Arab berharakat, dan Mind Map Tasyjir siap cetak. Gunakan kode <strong>TASISBUNDLE</strong>.
            </p>
          </div>
          <button type="button" className="f-btn f-btn--primary" onClick={() => openCheckout('bundling-8-kitab-tasis')}>
            <span>Ambil Paket Bundling</span>
            <Icon name="arrow-right" size={15} />
          </button>
        </section>

        {slice.length ? (
          <section className="cat-grid">
            {slice.map(p => {
              const cover = normalizeAsset(p.coverImage || p.cover_image);
              const sessions = p.sessions || p.sessions_count || 6;
              const badge = getProgramCategory(p);
              return (
                <article key={p.id || p.slug} className="cat-card">
                  <Link className="cat-card__media" to={`/detail-kelas?slug=${encodeURIComponent(p.slug)}`}>
                    <span className="f-badge f-badge--gold cat-card__tag">{badge}</span>
                    <img src={cover} alt={p.title} loading="lazy" />
                  </Link>
                  <div className="cat-card__body">
                    <div>
                      <h3 className="cat-card__title">
                        <Link to={`/detail-kelas?slug=${encodeURIComponent(p.slug)}`}>{p.title}</Link>
                      </h3>
                      <div className="cat-card__meta">
                        <span><Icon name="user" size={13} /> {p.author}</span>
                        <span><Icon name="video" size={13} /> {sessions} Pertemuan · {p.format || p.type || 'Rekaman'}</span>
                      </div>
                    </div>
                    <div className="cat-card__foot">
                      <div>
                        <span className="cat-price-label">Biaya Program</span>
                        <div className="cat-price-row">
                          <span className="cat-price-val">{formatRupiah(p.price)}</span>
                          {(p.originalPrice || p.original_price) > p.price && (
                            <span className="cat-price-strike">{formatRupiah(p.originalPrice || p.original_price)}</span>
                          )}
                        </div>
                      </div>
                      <Link className="f-btn f-btn--primary f-btn--sm" to={`/detail-kelas?slug=${encodeURIComponent(p.slug)}`}>
                        Lihat Detail
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <div className="cat-empty">
            <Icon name="search" size={26} style={{ color: 'var(--brand-gold)' }} />
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>Program tidak ditemukan</strong>
            <p className="f-caption" style={{ margin: 0 }}>Coba ubah kata kunci pencarian atau reset filter kategori.</p>
            <button
              type="button"
              className="f-btn f-btn--secondary f-btn--sm"
              onClick={() => { setSearch(''); setFormat('all'); setTrack('all'); setPage(1); }}
            >
              Reset Filter
            </button>
          </div>
        )}

        {totalPages > 1 && (
          <nav className="cat-pagination" aria-label="Halaman Katalog">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button
                key={n}
                type="button"
                className={`page-btn ${safePage === n ? 'is-active' : ''}`}
                onClick={() => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              >
                {n}
              </button>
            ))}
          </nav>
        )}
      </main>
    </PublicLayout>
  );
}
