import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '@akademi/shared/data';
import { useLoginMutation } from '../hooks/useAuthActions.js';
import { useKitabsQuery, useProgramsQuery } from '../hooks/useCatalog.js';
import {
  useAdminAnalyticsQuery,
  useAdminEnrollmentsQuery,
  useReviewStudioQuery,
  useUpdateOrderStatusMutation,
  useVerifySegmentMutation,
} from '../hooks/useAdmin.js';
import { adminService } from '../services/admin.service.js';
import { catalogService } from '../services/catalog.service.js';
import { Icon } from '../components/Icons.jsx';
import { ThemeToggleButton } from '../components/PublicLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function AdminPage() {
  const { user, refreshUser, logout } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState('analytics');

  const isAdmin = user?.role === 'admin';

  const loginMutation = useLoginMutation();
  const { data: analytics } = useAdminAnalyticsQuery({ enabled: isAdmin });
  const { data: programsRes } = useProgramsQuery({}, { enabled: isAdmin });
  const { data: enrollmentsRes } = useAdminEnrollmentsQuery(50, { enabled: isAdmin });
  const { data: kitabsRes } = useKitabsQuery({ enabled: isAdmin });
  const { data: reviewRes } = useReviewStudioQuery({ enabled: isAdmin });

  const verifySegmentMutation = useVerifySegmentMutation();
  const updateOrderStatusMutation = useUpdateOrderStatusMutation();

  const programs = programsRes?.programs || [];
  const enrollments = enrollmentsRes?.orders || enrollmentsRes?.rows || [];
  const kitabs = kitabsRes?.kitabs || [];
  const reviewSegments = reviewRes?.segments || [];

  useEffect(() => {
    document.body.classList.add('is-app-shell');
    return () => document.body.classList.remove('is-app-shell');
  }, []);

  const handleLogin = async e => {
    e.preventDefault();
    try {
      const data = await loginMutation.mutateAsync({ email: email.trim(), password });
      const freshUser = (await refreshUser()) || data?.user;
      if (freshUser?.role === 'admin') {
        showToast('Berhasil masuk Admin Console.', 'success');
      } else {
        showToast('Akun tidak memiliki hak akses administrator.', 'error');
      }
    } catch (err) {
      showToast(err?.message || 'Email atau kata sandi admin tidak cocok.', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <section className="admin-gate">
        <div className="admin-gate__card">
          <div className="admin-gate__head">
            <div className="admin-gate__brand">
              <img src="/shared/logo-akademi-mark.png" alt="Akademi TM" />
              <div>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 16, display: 'block' }}>Admin Console</strong>
                <span className="f-caption">Akademi Taufiqul Mubtadiin</span>
              </div>
            </div>
            <ThemeToggleButton />
          </div>

          <div style={{ display: 'grid', gap: 4 }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>Masuk Administrator</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Seluruh data analitik SQL, manajemen kelas, dan ekspor peserta dilindungi otorisasi admin.
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 12 }}>
            <label className="app-field">
              Email Admin
              <input className="f-input" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@akademitm.id" />
            </label>
            <label className="app-field">
              Kata Sandi
              <input className="f-input" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan kata sandi admin" />
            </label>
            <button className="f-btn f-btn--primary" type="submit" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Memverifikasi...' : 'Masuk Admin Console'}
            </button>
          </form>

          <div className="co-row" style={{ paddingTop: 10, borderTop: '1px solid var(--hairline-soft)', fontSize: 13 }}>
            <Link className="f-link" to="/dashboard"><Icon name="arrow-left" size={14} /> Kembali ke Dasbor</Link>
            <Link className="f-caption" to="/">Beranda</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <Link className="app-sidebar__brand" to="/">
          <img src="/shared/logo-akademi-mark.png" alt="Akademi TM" />
          <div className="app-sidebar__brand-text">
            <strong>Akademi TM</strong>
            <small>Admin Console</small>
          </div>
        </Link>

        <nav className="app-nav-group">
          <span className="app-nav-label">Operasional</span>
          {[
            { id: 'analytics', icon: 'bar-chart', label: 'Analitik & KPI' },
            { id: 'programs', icon: 'layers', label: 'Kurikulum & Kelas', count: programs.length },
            { id: 'studio', icon: 'sparkles', label: 'Review Studio', count: reviewSegments.length },
            { id: 'enrollments', icon: 'users', label: 'Transaksi & Peserta', count: enrollments.length },
            { id: 'pustaka', icon: 'book-open', label: 'Pustaka & Ibaroh', count: kitabs.length }
          ].map(item => (
            <button
              key={item.id}
              type="button"
              className={`app-nav-item ${tab === item.id ? 'is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <Icon name={item.icon} size={16} />
              <span>{item.label}</span>
              {item.count !== undefined && <span className="app-nav-pill">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="app-sidebar__footer">
          <div className="app-user-card">
            <span className="app-avatar">AD</span>
            <span className="app-user-meta">
              <strong>{user.name || 'Administrator'}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <button type="button" className="f-btn f-btn--danger-ghost f-btn--sm" onClick={logout}>
            <Icon name="log-out" size={14} /><span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <div id="atm-santri-topbar">
          <header className="app-topbar">
            <span className="app-topbar__title">Panel Pengelola · Akademi Taufiqul Mubtadiin</span>
            <div className="app-topbar__right">
              <a className="f-btn f-btn--secondary f-btn--sm" href={adminService.getParticipantsCsvUrl()} target="_blank" rel="noopener noreferrer">
                <Icon name="download" size={14} /><span>Ekspor CSV</span>
              </a>
              <ThemeToggleButton />
            </div>
          </header>
        </div>

        <main className="app-content">
          {tab === 'analytics' && (
            <section style={{ display: 'grid', gap: 18 }}>
              <div className="kpi-grid">
                <div className="kpi-box">
                  <div className="kpi-box__label">Total Peserta</div>
                  <div className="kpi-box__val">{analytics?.summary?.totalUsers ?? '—'}</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-box__label">Total Pendapatan</div>
                  <div className="kpi-box__val">{formatRupiah(analytics?.summary?.totalRevenue || 0)}</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-box__label">Konversi Ta&apos;sis &rarr; Tatwir</div>
                  <div className="kpi-box__val">{analytics?.cohort?.conversionPct ?? 0}%</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-box__label">Program Aktif</div>
                  <div className="kpi-box__val">{programs.length}</div>
                </div>
              </div>
              <div className="app-card">
                <h2 className="app-card__title">Friction Score Heatmap (Materi Tersulit)</h2>
                <div style={{ display: 'grid', gap: 10 }}>
                  {(analytics?.frictionHeatmap || []).slice(0, 6).map((f, i) => (
                    <div key={i} className="co-row" style={{ fontSize: 13 }}>
                      <span>{f.chapter_title || f.segment_id}</span>
                      <strong style={{ color: 'var(--brand-gold)' }}>Skor {f.friction_score}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {tab === 'programs' && (
            <div className="app-card">
              <h2 className="app-card__title">Daftar 18 Program Kurikulum</h2>
              <div className="app-table-wrap">
                <table className="app-table">
                  <thead>
                    <tr><th>Program</th><th>Jalur</th><th>Format</th><th>Harga</th><th>Kuota</th></tr>
                  </thead>
                  <tbody>
                    {programs.map(p => (
                      <tr key={p.id}>
                        <td><strong>{p.title}</strong><div className="f-caption">{p.author}</div></td>
                        <td><span className="f-badge">{p.trackLabel || p.track_label}</span></td>
                        <td>{p.format || p.type}</td>
                        <td className="f-num">{formatRupiah(p.price)}</td>
                        <td className="f-num">{p.quotaFilled ?? p.quota_filled ?? 0}/{p.quotaTotal ?? p.quota_total ?? 200}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'studio' && (
            <div className="app-card">
              <h2 className="app-card__title">Review Studio Terjemah Kitab</h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {reviewSegments.slice(0, 8).map(seg => (
                  <div key={seg.id} className="f-card" style={{ padding: 14, display: 'grid', gap: 8 }}>
                    <div className="co-row">
                      <span className="f-badge f-badge--gold">{seg.chapter_title || seg.lesson_id}</span>
                      <button
                        type="button"
                        className="f-btn f-btn--primary f-btn--sm"
                        disabled={verifySegmentMutation.isPending}
                        onClick={async () => {
                          try {
                            await verifySegmentMutation.mutateAsync({ id: seg.id });
                            showToast('Segmen terjemah diverifikasi.', 'success');
                          } catch (err) {
                            showToast(err?.message || 'Gagal memverifikasi segmen.', 'error');
                          }
                        }}
                      >
                        Verifikasi
                      </button>
                    </div>
                    <p className="ar-text" style={{ margin: 0, fontSize: 18 }}>{seg.arabic_text}</p>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>{seg.translation_id}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'enrollments' && (
            <div className="app-card">
              <h2 className="app-card__title">Transaksi &amp; Pendaftaran Peserta</h2>
              <div className="app-table-wrap">
                <table className="app-table">
                  <thead>
                    <tr><th>Invoice</th><th>Peserta</th><th>Program</th><th>Nominal</th><th>Status</th><th>Aksi</th></tr>
                  </thead>
                  <tbody>
                    {enrollments.map(o => (
                      <tr key={o.id}>
                        <td className="f-num">#{o.invoice_no}</td>
                        <td><strong>{o.user_name || o.buyer_name}</strong><div className="f-caption">{o.buyer_email}</div></td>
                        <td>{o.program_title}</td>
                        <td className="f-num">{formatRupiah(o.amount)}</td>
                        <td><span className={`f-badge ${o.payment_status === 'paid' ? 'f-badge--success' : 'f-badge--warn'}`}>{o.payment_status}</span></td>
                        <td>
                          {o.payment_status !== 'paid' && (
                            <button
                              type="button"
                              className="f-btn f-btn--primary f-btn--sm"
                              disabled={updateOrderStatusMutation.isPending}
                              onClick={async () => {
                                try {
                                  await updateOrderStatusMutation.mutateAsync({ id: o.id, status: 'paid' });
                                  showToast('Pembayaran dikonfirmasi!', 'success');
                                } catch (err) {
                                  showToast(err?.message || 'Gagal mengonfirmasi pembayaran.', 'error');
                                }
                              }}
                            >
                              Konfirmasi
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'pustaka' && (
            <div className="app-card">
              <h2 className="app-card__title">Pustaka Kitab PDF &amp; Ibaroh</h2>
              <div className="app-table-wrap">
                <table className="app-table">
                  <thead><tr><th>Kitab</th><th>Jalur</th><th>Halaman</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {kitabs.map(k => (
                      <tr key={k.id}>
                        <td><strong>{k.title}</strong><div className="f-caption">{k.author}</div></td>
                        <td><span className="f-badge">{k.track}</span></td>
                        <td className="f-num">{k.pages} Hal.</td>
                        <td>
                          <a className="f-btn f-btn--secondary f-btn--sm" href={catalogService.getKitabDownloadUrl(k.id)} target="_blank" rel="noopener noreferrer">Buka PDF</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
