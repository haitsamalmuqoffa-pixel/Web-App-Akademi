import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KITAB_PDFS, formatRupiah } from '@akademi/shared/data';
import { loadGuestSavedIbarat, removeGuestIbarat } from '@akademi/shared/prefs';
import { useKitabsQuery } from '../hooks/useCatalog.js';
import { useSantriDashboardQuery } from '../hooks/useDashboard.js';
import { useDeleteIbaratMutation } from '../hooks/useIbarat.js';
import { useDeleteBookmarkMutation } from '../hooks/useLearning.js';
import { catalogService } from '../services/catalog.service.js';
import { dashboardService } from '../services/dashboard.service.js';
import { PortalLayout } from '../components/PortalLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { useToast } from '../context/ToastContext.jsx';

function fmtTime(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PustakaPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') || 'bookmarks');
  const [q, setQ] = useState('');
  const [guestRev, setGuestRev] = useState(0);

  const { data: dashData } = useSantriDashboardQuery();
  const { data: kitabRes } = useKitabsQuery({
    placeholderData: { total: KITAB_PDFS.length, kitabs: KITAB_PDFS },
  });
  const deleteBookmarkMutation = useDeleteBookmarkMutation();
  const deleteIbaratMutation = useDeleteIbaratMutation();

  const bookmarks = dashData?.bookmarks || [];
  const certs = dashData?.certificates || [];
  const orders = dashData?.orders || [];
  const kitabs = Array.isArray(kitabRes?.kitabs) ? kitabRes.kitabs : KITAB_PDFS;

  const savedIbarat = useMemo(() => {
    void guestRev;
    const ibList = [...(dashData?.savedIbarat || [])];
    const localSaved = loadGuestSavedIbarat();
    const existing = new Set(ibList.map(x => `${x.book_id}-${x.page}-${x.arabic}`));
    localSaved.forEach((it, i) => {
      const k = `${it.book_id}-${it.page}-${it.arabic}`;
      if (!existing.has(k)) ibList.unshift({ ...it, id: it.id || `local_${i}`, _local: true });
    });
    return ibList;
  }, [dashData, guestRev]);

  const needle = q.trim().toLowerCase();

  return (
    <PortalLayout activeTab="pustaka" pageTitle="Pustaka Saya">
      <section>
        <h1 style={{ margin: '0 0 6px', fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px, 3vw, 34px)', fontWeight: 500 }}>Pustaka Saya</h1>
        <p className="f-caption" style={{ margin: 0, fontSize: 14 }}>Kumpulan bookmark kajian, ibaroh kitab tersimpan, katalog PDF kitab kuning, sertifikat kelulusan, dan riwayat invoice Anda.</p>
      </section>

      <nav className="stitch-tabs" role="tablist">
        <button type="button" className={`stitch-tab ${tab === 'bookmarks' ? 'is-active' : ''}`} onClick={() => setTab('bookmarks')}>Bookmark ({bookmarks.length})</button>
        <button type="button" className={`stitch-tab ${tab === 'ibarat' ? 'is-active' : ''}`} onClick={() => setTab('ibarat')}>Ibaroh Tersimpan ({savedIbarat.length})</button>
        <button type="button" className={`stitch-tab ${tab === 'kitabs' ? 'is-active' : ''}`} onClick={() => setTab('kitabs')}>Katalog Kitab PDF ({kitabs.length})</button>
        <button type="button" className={`stitch-tab ${tab === 'certs' ? 'is-active' : ''}`} onClick={() => setTab('certs')}>Sertifikat ({certs.length})</button>
        <button type="button" className={`stitch-tab ${tab === 'invoices' ? 'is-active' : ''}`} onClick={() => setTab('invoices')}>Invoice ({orders.length})</button>
      </nav>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <input className="f-input" type="search" placeholder="Cari judul kitab, bab, atau catatan..." style={{ flex: '1 1 280px', maxWidth: 440 }} value={q} onChange={e => setQ(e.target.value)} />
        <Link className="f-btn f-btn--secondary f-btn--sm" to="/ibarat">
          <Icon name="search" size={14} /><span>Cari Ibaroh Baru</span>
        </Link>
      </div>

      {tab === 'bookmarks' && (
        <section style={{ display: 'grid', gap: 20 }}>
          <div className="pus-list">
            {bookmarks.filter(b => !needle || `${b.label} ${b.lesson_id}`.toLowerCase().includes(needle)).map(b => (
              <article key={b.id} className="pus-row-card">
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <span className="f-badge f-badge--gold">Halaman {b.pdf_page || 1}</span>
                    <span className="f-caption"><Icon name="clock" size={12} /> Menit {fmtTime(b.timestamp_sec || 0)}</span>
                  </div>
                  <h3>{b.label || 'Bookmark Kajian'}</h3>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Link className="f-btn f-btn--secondary f-btn--sm" to={`/belajar?lesson=${encodeURIComponent(b.lesson_id || 'lsn_risalah_jamiah_01')}&t=${Math.floor(b.timestamp_sec || 0)}`}>
                    <span>Buka di Ruang Belajar</span><Icon name="arrow-right" size={13} />
                  </Link>
                  <button
                    type="button"
                    className="f-icon-btn"
                    aria-label="Hapus bookmark"
                    onClick={async () => {
                      try {
                        await deleteBookmarkMutation.mutateAsync(b.id);
                        showToast('Bookmark dihapus.', 'info');
                      } catch (err) {
                        showToast(err?.message || 'Gagal menghapus bookmark.', 'error');
                      }
                    }}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </article>
            ))}
            {!bookmarks.length && (
              <div className="f-card"><p className="f-caption" style={{ margin: 0 }}>Belum ada bookmark tersimpan. Simpan penanda halaman saat menonton di Ruang Belajar.</p></div>
            )}
          </div>

          <div className="pus-split">
            <div className="f-card" style={{ display: 'grid', gap: 12 }}>
              {certs.length ? (
                <>
                  <div className="co-row">
                    <span className="f-badge f-badge--gold">Sertifikat Khatam</span>
                    <span className="f-caption" style={{ color: 'var(--status-success)' }}>Lulus · Mumtaz</span>
                  </div>
                  <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 19 }}>{certs[0].title}</strong>
                  <span className="f-caption">No. {certs[0].certificate_no}</span>
                  <div>
                    <a className="f-btn f-btn--primary f-btn--sm" href={dashboardService.getCertificateUrl(certs[0].certificate_no)} target="_blank" rel="noopener noreferrer">
                      <Icon name="download" size={14} /><span>Unduh Sertifikat PDF</span>
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <div className="co-row">
                    <span className="f-badge">Sertifikat Khataman</span>
                    <span className="f-caption">Belum Terbit</span>
                  </div>
                  <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 19 }}>Belum ada sertifikat terbit</strong>
                  <span className="f-caption">Selesaikan seluruh sesi kajian pada kelas Anda untuk menerbitkan E-Sertifikat otomatis.</span>
                  <div><Link className="f-btn f-btn--secondary f-btn--sm" to="/kelas-saya">Lanjutkan Kelas Saya</Link></div>
                </>
              )}
            </div>

            <div className="f-card" style={{ display: 'grid', gap: 10 }}>
              <div className="co-row">
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 19 }}>Riwayat Invoice</strong>
                <span className="f-caption">{orders.length} Transaksi</span>
              </div>
              {orders.slice(0, 2).map(o => (
                <div key={o.id || o.invoice_no} className="co-row" style={{ paddingTop: 8, borderTop: '1px solid var(--hairline-soft)' }}>
                  <div>
                    <strong style={{ fontSize: 13.5, display: 'block' }}>#{o.invoice_no} — {o.program_title}</strong>
                    <span className="f-caption">{formatRupiah(o.amount)} · {o.payment_method || 'QRIS'}</span>
                  </div>
                  <span className={`f-badge ${o.payment_status === 'paid' ? 'f-badge--success' : 'f-badge--warn'}`}>
                    {o.payment_status === 'paid' ? 'Lunas' : 'Menunggu'}
                  </span>
                </div>
              ))}
              {!orders.length && <span className="f-caption">Belum ada riwayat invoice.</span>}
            </div>
          </div>
        </section>
      )}

      {tab === 'ibarat' && (
        <div className="pus-list">
          {savedIbarat.filter(x => !needle || `${x.book_title} ${x.arabic} ${x.translation_id}`.toLowerCase().includes(needle)).map(item => (
            <article key={item.id} className="f-card" style={{ display: 'grid', gap: 10 }}>
              <div className="co-row">
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 18 }}>{item.book_title} — {item.author || ''}</strong>
                <span className="f-badge">Jilid {item.volume || 1}, Hal. {item.page || 1}</span>
              </div>
              <div className="ar-text" style={{ fontSize: 21, padding: '12px 14px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--hairline-soft)' }}>{item.arabic}</div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>{item.translation_id}</p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <a className="f-btn f-btn--secondary f-btn--sm" href={`https://app.turath.io/book/${encodeURIComponent(item.book_id || 11264)}?page=${encodeURIComponent(item.page || 1)}`} target="_blank" rel="noopener noreferrer">
                  Buka Sumber Kitab <Icon name="arrow-up-right" size={13} />
                </a>
                <button
                  type="button"
                  className="f-btn f-btn--danger-ghost f-btn--sm"
                  onClick={async () => {
                    if (item._local) {
                      removeGuestIbarat(item.id);
                      setGuestRev(r => r + 1);
                    } else {
                      await deleteIbaratMutation.mutateAsync(item.id);
                    }
                    showToast('Ibaroh dihapus dari pustaka.', 'info');
                  }}
                >
                  <Icon name="trash" size={13} /> Hapus
                </button>
              </div>
            </article>
          ))}
          {!savedIbarat.length && (
            <div className="f-card"><p className="f-caption" style={{ margin: 0 }}>Belum ada ibaroh tersimpan. Cari dan simpan rujukan kitab di menu Pencari Ibaroh.</p></div>
          )}
        </div>
      )}

      {tab === 'kitabs' && (
        <div className="kitab-pdf-grid">
          {kitabs.filter(k => !needle || `${k.title} ${k.author} ${k.track}`.toLowerCase().includes(needle)).map(k => (
            <article key={k.id} className="kitab-pdf-card">
              <div className="co-row">
                <span className="f-badge f-badge--gold">{k.track || 'Kitab'}</span>
                <span className="f-caption">{k.pages || 28} Halaman</span>
              </div>
              <div>
                <h3 style={{ margin: '0 0 4px', fontFamily: 'var(--font-serif)', fontSize: 20 }}>{k.title}</h3>
                <span className="f-caption">{k.author}</span>
              </div>
              <div className="ar-text" style={{ fontSize: 20, color: 'var(--brand-gold)' }}>{k.arabicTitle || k.arabic_title || ''}</div>
              <div className="co-row" style={{ paddingTop: 10, borderTop: '1px solid var(--hairline-soft)' }}>
                <span className="f-caption">{k.access || k.access_label || 'PDF Kitab'}</span>
                <a className="f-btn f-btn--primary f-btn--sm" href={catalogService.getKitabDownloadUrl(k.id)} target="_blank" rel="noopener noreferrer">
                  <Icon name="download" size={13} /><span>Unduh / Baca PDF</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'certs' && (
        <div className="pus-split">
          {certs.length ? certs.map(c => (
            <article key={c.certificate_no} className="f-card" style={{ display: 'grid', gap: 12 }}>
              <span className="f-badge f-badge--gold">{c.track_label || 'Syahadah'}</span>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 21 }}>{c.title}</h3>
              <span className="f-caption">Nomor Sertifikat: <strong>{c.certificate_no}</strong></span>
              <div>
                <a className="f-btn f-btn--primary f-btn--sm" href={dashboardService.getCertificateUrl(c.certificate_no)} target="_blank" rel="noopener noreferrer">
                  <Icon name="download" size={14} /><span>Unduh E-Sertifikat</span>
                </a>
              </div>
            </article>
          )) : (
            <div className="f-card"><p className="f-caption" style={{ margin: 0 }}>Selesaikan 100% sesi kelas untuk menerbitkan E-Sertifikat Syahadah Khataman otomatis.</p></div>
          )}
        </div>
      )}

      {tab === 'invoices' && (
        <div className="pus-list">
          {orders.length ? orders.map(o => (
            <article key={o.id || o.invoice_no} className="pus-row-card">
              <div>
                <strong style={{ fontSize: 15 }}>#{o.invoice_no} — {o.program_title}</strong>
                <div className="f-caption">{o.created_at || ''} · {o.payment_method || 'QRIS'}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <strong className="f-num" style={{ color: 'var(--brand-gold)' }}>{formatRupiah(o.amount)}</strong>
                <span className={`f-badge ${o.payment_status === 'paid' ? 'f-badge--success' : 'f-badge--warn'}`}>
                  {o.payment_status === 'paid' ? 'Lunas' : 'Menunggu'}
                </span>
              </div>
            </article>
          )) : (
            <div className="f-card"><p className="f-caption" style={{ margin: 0 }}>Belum ada riwayat transaksi.</p></div>
          )}
        </div>
      )}
    </PortalLayout>
  );
}
