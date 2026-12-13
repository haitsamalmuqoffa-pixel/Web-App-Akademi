import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ACADEMY_META, PROGRAMS } from '@akademi/shared/data';
import { useSantriDashboardQuery } from '../hooks/useDashboard.js';
import { dashboardService } from '../services/dashboard.service.js';
import { PortalLayout } from '../components/PortalLayout.jsx';
import { Icon, WhatsAppLogo } from '../components/Icons.jsx';

export function KelasSayaPage() {
  const { data: dashData } = useSantriDashboardQuery();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const progs = dashData?.enrolledPrograms?.length ? dashData.enrolledPrograms : PROGRAMS.slice(0, 4);
    const certs = Array.isArray(dashData?.certificates) ? dashData.certificates : [];
    const cw = dashData?.continueWatching || null;
    const waFallback = dashData?.settings?.community_links?.whatsapp || ACADEMY_META.community.whatsapp;

    return progs.map((p, idx) => {
      const cert = certs.find(c => c.title === p.title);
      const isKhatam = Boolean(cert);
      const lessonId = p.lessonId || p.lesson_id || 'lsn_risalah_jamiah_01';
      let pct = isKhatam ? 100 : 0;
      if (!isKhatam && cw && cw.lesson_id === lessonId && cw.duration_sec) {
        pct = Math.min(95, Math.max(8, Math.round((cw.position_sec / cw.duration_sec) * 100)));
      } else if (!isKhatam) {
        pct = idx === 0 ? 35 : 15;
      }
      const total = Number(p.sessions || p.sessions_count || 6);
      const done = isKhatam ? total : Math.max(1, Math.round((pct / 100) * total));
      return {
        ...p,
        trackLabel: p.trackLabel || p.track_label || "Ta'sis",
        lessonId,
        isKhatam,
        progressPct: pct,
        totalSessions: total,
        doneSessions: done,
        certificateNo: cert?.certificate_no || '',
        waLink: p.wa_group_link || waFallback,
        contextText: isKhatam
          ? 'Alhamdulillah telah khatam · E-Sertifikat Syahadah siap diunduh'
          : (p.schedule ? `Jadwal: ${p.schedule}` : `Sesi aktif: Sesi ${done} dari ${total}`)
      };
    });
  }, [dashData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(it => {
      if (tab === 'active' && it.isKhatam) return false;
      if (tab === 'khatam' && !it.isKhatam) return false;
      if (q && !`${it.title} ${it.author} ${it.trackLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, tab, search]);

  return (
    <PortalLayout activeTab="kelas-saya" pageTitle="Kelas Saya">
      <section>
        <h1 style={{ margin: '0 0 6px', fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px, 3vw, 34px)', fontWeight: 500 }}>Kelas Saya</h1>
        <p className="f-caption" style={{ margin: 0, fontSize: 14 }}>Daftar seluruh kajian kitab kuning yang sedang Anda ikuti maupun yang telah khatam.</p>
      </section>

      <section style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, borderBottom: '1px solid var(--hairline)' }}>
        <div className="stitch-tabs" style={{ borderBottom: 0 }}>
          <button type="button" className={`stitch-tab ${tab === 'all' ? 'is-active' : ''}`} onClick={() => setTab('all')}>Semua ({items.length})</button>
          <button type="button" className={`stitch-tab ${tab === 'active' ? 'is-active' : ''}`} onClick={() => setTab('active')}>Sedang Berjalan ({items.filter(i => !i.isKhatam).length})</button>
          <button type="button" className={`stitch-tab ${tab === 'khatam' ? 'is-active' : ''}`} onClick={() => setTab('khatam')}>Khatam ({items.filter(i => i.isKhatam).length})</button>
        </div>
        <div style={{ minWidth: 240, flex: '0 1 300px', paddingBottom: 8 }}>
          <input className="f-input" type="search" placeholder="Cari judul kitab atau pengarang..." style={{ width: '100%' }} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </section>

      <section className="ks-grid">
        {filtered.length ? filtered.map(it => (
          <article key={it.id || it.slug} className="ks-card">
            <div style={{ display: 'grid', gap: 12 }}>
              <div className="co-row">
                <span className="f-badge f-badge--gold">{it.trackLabel}</span>
                <span className={`f-badge ${it.isKhatam ? 'f-badge--success' : 'f-badge--warn'}`}>
                  {it.isKhatam ? <><Icon name="check-circle" size={12} /> Khatam</> : '● Sedang Berjalan'}
                </span>
              </div>
              <div>
                <h2>{it.title}</h2>
                <span className="f-caption" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Icon name="user" size={13} /> {it.author}
                </span>
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                <div className="co-row" style={{ fontSize: 12.5 }}>
                  <span className="f-caption">{it.doneSessions} dari {it.totalSessions} Sesi</span>
                  <strong style={{ color: 'var(--brand-gold)' }}>{it.progressPct}% Selesai</strong>
                </div>
                <div className="atm-progress"><i style={{ width: `${it.progressPct}%` }} /></div>
              </div>
              <div className="ks-context-box">
                <Icon name={it.isKhatam ? 'award' : 'clock'} size={14} style={{ color: 'var(--brand-gold)' }} />
                <span>{it.contextText}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link className={`f-btn ${it.isKhatam ? 'f-btn--secondary' : 'f-btn--primary'} f-btn--sm`} to={`/belajar?lesson=${encodeURIComponent(it.lessonId)}`}>
                <span>{it.isKhatam ? 'Tonton Ulang' : 'Buka Ruang Belajar'}</span>
                <Icon name="arrow-right" size={13} />
              </Link>
              <Link className="f-btn f-btn--secondary f-btn--sm" to={`/detail-kelas?slug=${encodeURIComponent(it.slug)}`}>Silabus</Link>
              {it.certificateNo ? (
                <a className="f-btn f-btn--secondary f-btn--sm" href={dashboardService.getCertificateUrl(it.certificateNo)} target="_blank" rel="noopener noreferrer">
                  <Icon name="download" size={13} /><span>Unduh Sertifikat</span>
                </a>
              ) : (
                <a className="f-btn f-btn--ghost f-btn--sm" href={it.waLink} target="_blank" rel="noopener noreferrer">
                  <WhatsAppLogo size={15} /><span>Grup WA</span>
                </a>
              )}
            </div>
          </article>
        )) : (
          <div className="f-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '44px 20px' }}>
            <p className="f-caption" style={{ margin: '0 0 12px' }}>Belum ada kelas pada kategori ini.</p>
            <Link className="f-btn f-btn--primary f-btn--sm" to="/katalog">Eksplorasi Katalog</Link>
          </div>
        )}
      </section>

      <section className="upsell-banner" style={{ background: 'var(--surface-1)' }}>
        <div>
          <strong style={{ fontSize: 15, display: 'block', marginBottom: 3 }}>Ingin menambah kajian kitab baru?</strong>
          <span className="f-caption">Jelajahi kurikulum Ta&apos;sis, Tatwir, dan Tematik yang sedang membuka pendaftaran.</span>
        </div>
        <Link className="f-btn f-btn--primary" to="/katalog">
          <span>Jelajahi Katalog Kelas</span>
          <Icon name="arrow-right" size={15} />
        </Link>
      </section>
    </PortalLayout>
  );
}
