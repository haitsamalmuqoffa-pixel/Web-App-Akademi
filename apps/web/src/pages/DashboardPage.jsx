import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatTodayLabel } from '@akademi/shared/prefs';
import { useSantriDashboardQuery } from '../hooks/useDashboard.js';
import { PortalLayout } from '../components/PortalLayout.jsx';
import { Icon, WhatsAppLogo, ZoomLogo } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function formatMinSec(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getNextLiveSessionMs() {
  // Kelas Khataman Risalah Jami'ah: 1 - 10 Ramadhan / 9 - 19 Februari 2027, Setiap Hari 15.40 - 17.00 WIB
  const now = Date.now();
  const firstSessionMs = Date.parse('2027-02-09T15:40:00+07:00');
  if (now < firstSessionMs) {
    return firstSessionMs - now;
  }
  const lastSessionMs = Date.parse('2027-02-19T15:40:00+07:00');
  if (now <= lastSessionMs) {
    // Next daily 15.40 WIB session
    const wibNow = new Date(now + (7 * 60 + new Date().getTimezoneOffset()) * 60000);
    const next = new Date(wibNow);
    next.setHours(15, 40, 0, 0);
    if (next.getTime() <= wibNow.getTime()) next.setDate(next.getDate() + 1);
    return Math.max(60_000, next.getTime() - wibNow.getTime());
  }
  return 3600 * 1000;
}

const TRACK_META = {
  tasis: { code: 'JENJANG 01', name: "Ta'sis", desc: 'Fondasi Akidah, Fikih & Adab' },
  tatwir: { code: 'JENJANG 02', name: 'Tatwir', desc: 'Pendalaman Kitab Induk' },
  tematik: { code: 'JENJANG 03', name: 'Tematik', desc: 'Kajian Aplikatif & Tadabbur' }
};

export function DashboardPage() {
  const { user } = useAuth();
  const { data } = useSantriDashboardQuery({ enabled: Boolean(user) });
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const targetTs = Date.now() + getNextLiveSessionMs();
    const tick = () => {
      const remSec = Math.max(0, Math.floor((targetTs - Date.now()) / 1000));
      const d = Math.floor(remSec / 86400);
      const h = Math.floor((remSec % 86400) / 3600);
      const m = Math.floor((remSec % 3600) / 60);
      const s = remSec % 60;
      setCountdown(
        d > 0
          ? `${d} Hari · ${String(h).padStart(2, '0')} Jam : ${String(m).padStart(2, '0')} Menit : ${String(s).padStart(2, '0')} Detik`
          : `${String(h).padStart(2, '0')} Jam : ${String(m).padStart(2, '0')} Menit : ${String(s).padStart(2, '0')} Detik`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const displayName = (user?.name || data?.user?.name || 'Peserta').split(' ')[0];
  const enrolledCount = data?.enrolledPrograms?.length ?? 4;
  const cw = data?.continueWatching;
  const cwPct = cw?.duration_sec ? Math.min(100, Math.round((cw.position_sec / cw.duration_sec) * 100)) : 32;
  const waHref = data?.settings?.community_links?.whatsapp || 'https://chat.whatsapp.com/';
  const stats = data?.trackStats || [
    { track: 'tasis', owned: 2, total: 8, pct: 25 },
    { track: 'tatwir', owned: 1, total: 3, pct: 33 },
    { track: 'tematik', owned: 1, total: 5, pct: 20 }
  ];

  return (
    <PortalLayout activeTab="dashboard" pageTitle="Dasbor Belajar">
      <section className="dash-greet">
        <div>
          <h1>Ahlan wa Sahlan, {displayName}</h1>
          <p>Anda memiliki {enrolledCount} kelas kitab aktif di Dasbor Belajar dan 1 jadwal kajian Live Zoom mendatang.</p>
        </div>
        <span className="f-badge">
          <Icon name="clock" size={13} />
          <span>{formatTodayLabel()}</span>
        </span>
      </section>

      <section className="dash-hero-grid">
        <article className="dash-continue">
          <div className="dash-continue__top">
            <div className="dash-continue__thumb">
              <img src="/shared/kitab-covers/khataman-risalah-jamiah.png" alt="Cover Kitab" />
            </div>
            <div style={{ display: 'grid', gap: 6 }}>
              <span className="f-eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--brand-gold)' }} />
                Lanjutkan Belajar
              </span>
              <h2>{cw?.title || "Risalah Jami'ah — Sesi 01: Pokok Iman & Islam"}</h2>
              <span className="f-caption">Ust. Muhammad Setyo Nugroho, Lc., M.H. · Pengasuh Akademi Taufiqul Mubtadiin</span>
              <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
                <div className="co-row" style={{ fontSize: 12.5 }}>
                  <span className="f-caption">Posisi terakhir</span>
                  <strong className="f-num">
                    Menit {formatMinSec(cw?.position_sec || 361)} / {formatMinSec(cw?.duration_sec || 2576)}
                  </strong>
                </div>
                <div className="atm-progress"><i style={{ width: `${Math.max(8, cwPct)}%` }} /></div>
              </div>
            </div>
          </div>
          <div className="dash-continue__foot">
            <span className="f-caption">Kurikulum Ta&apos;sis · PDF Arab &amp; Mind Map sinkron</span>
            <Link
              className="f-btn f-btn--primary"
              to={`/belajar?lesson=${encodeURIComponent(cw?.lesson_id || 'lsn_risalah_jamiah_01')}&t=${Math.floor(cw?.position_sec || 0)}`}
            >
              <span>Lanjutkan Belajar</span>
              <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        </article>

        <article className="dash-live-card">
          <div>
            <div className="co-row" style={{ marginBottom: 8 }}>
              <span className="f-badge f-badge--live"><span className="v-live-dot" /> Live Zoom · 10 Sesi</span>
              <span className="f-caption">Setiap Hari, 15.40 – 17.00 WIB</span>
            </div>
            <h2>Khataman Risalah Jami&apos;ah (1 – 10 Ramadhan)</h2>
            <p className="f-caption" style={{ margin: '0 0 8px' }}>9 – 19 Februari 2027 · Kajian Talaqqi Interaktif</p>
            <div className="ustadz-mini" style={{ marginTop: 0 }}>
              <img src="/shared/ustadz-setyo-nugroho.webp" alt="Ust. Muhammad Setyo Nugroho, Lc., M.H." />
              <span><strong>Ust. Muhammad Setyo Nugroho, Lc., M.H.</strong></span>
            </div>
          </div>

          <div className="dash-cd-box">
            <span className="f-caption">Dimulai dalam</span>
            <strong>{countdown || 'Memuat jadwal...'}</strong>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <a className="f-btn f-btn--secondary" href="https://zoom.us/j/98421034561" target="_blank" rel="noopener noreferrer" style={{ flex: 1 }}>
                <ZoomLogo size={18} />
                <span>Masuk Zoom</span>
              </a>
              <a className="f-btn f-btn--secondary" href={waHref} target="_blank" rel="noopener noreferrer">
                <WhatsAppLogo size={18} />
                <span>Grup WA</span>
              </a>
            </div>
            <span className="f-caption" style={{ textAlign: 'center', fontSize: 11.5 }}>
              Ruang Zoom dibuka 15 menit sebelum majelis dimulai
            </span>
          </div>
        </article>
      </section>

      <section style={{ display: 'grid', gap: 14 }}>
        <div className="co-row">
          <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500 }}>Progres per Jenjang</h2>
          <Link className="f-link" to="/katalog">Lihat Kurikulum</Link>
        </div>
        <div className="track-grid">
          {stats.map(st => {
            const meta = TRACK_META[st.track] || { code: 'JENJANG', name: st.track, desc: '' };
            const badgeClass = st.pct >= 100 ? 'f-badge--gold' : st.pct > 0 ? 'f-badge--success' : '';
            const badgeText = st.pct >= 100 ? 'Khatam' : st.pct > 0 ? 'Aktif' : 'Belum Mulai';
            return (
              <article key={st.track} className="track-card">
                <div className="co-row">
                  <div>
                    <span className="f-eyebrow" style={{ fontSize: 10.5 }}>{meta.code}</span>
                    <h3>{meta.name}</h3>
                  </div>
                  <span className={`f-badge ${badgeClass}`}>{badgeText}</span>
                </div>
                <p className="f-caption" style={{ margin: 0 }}>{meta.desc}</p>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div className="co-row" style={{ fontSize: 12.5 }}>
                    <strong style={{ color: 'var(--brand-gold)' }}>{st.pct}% Berjalan</strong>
                    <span className="f-caption f-num">{st.owned} dari {st.total} Kitab</span>
                  </div>
                  <div className="atm-progress"><i style={{ width: `${Math.max(4, st.pct)}%` }} /></div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="upsell-banner">
        <div style={{ maxWidth: 620 }}>
          <h2>Siap Melangkah Lebih Dalam ke Kurikulum <em>Tatwir</em>?</h2>
          <p className="f-caption" style={{ margin: 0 }}>
            Lanjutkan telaah kitab Al-Hikam, Shohih Bukhori, dan Tafsir Jalalain bersama Dewan Asatidz Akademi Taufiqul Mubtadiin.
          </p>
        </div>
        <Link className="f-btn f-btn--primary" to="/katalog?track=tatwir">
          <span>Lihat Kelas Tatwir</span>
          <Icon name="arrow-right" size={15} />
        </Link>
      </section>
    </PortalLayout>
  );
}
