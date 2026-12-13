import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LOCAL_IBARAT_INDEX } from '@akademi/shared/data';
import { loadGuestSavedIbarat, makeIbaratKey, saveGuestIbarat } from '@akademi/shared/prefs';
import { useSantriDashboardQuery } from '../hooks/useDashboard.js';
import { useIbaratSearchQuery, useSaveIbaratMutation } from '../hooks/useIbarat.js';
import { useTranslateArabicMutation } from '../hooks/useLearning.js';
import { PublicLayout } from '../components/PublicLayout.jsx';
import { PortalLayout } from '../components/PortalLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const CATEGORIES = ['all', 'Fikih', 'Aqidah', 'Tasawuf', 'Hadis', 'Tafsir', 'Ushul Fikih'];
const SUGGESTIONS = ['niat wudhu', 'syarat shalat', 'شروط الصلاة', 'al-umuru bi maqasidiha'];

export function IbaratPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialQ = (searchParams.get('q') || '').trim();

  const [query, setQuery] = useState(initialQ);
  const [submittedQuery, setSubmittedQuery] = useState(initialQ);
  const [activeCat, setActiveCat] = useState('all');
  const [translations, setTranslations] = useState({});
  const [optimisticSavedKeys, setOptimisticSavedKeys] = useState(() => new Set());

  const { data: dashData } = useSantriDashboardQuery({ enabled: Boolean(user) });
  const searchQuery = useIbaratSearchQuery({ q: submittedQuery, category: activeCat });
  const saveIbaratMutation = useSaveIbaratMutation();
  const translateMutation = useTranslateArabicMutation();

  useEffect(() => {
    const next = (searchParams.get('q') || '').trim();
    if (next) {
      setQuery(next);
      setSubmittedQuery(next);
    }
  }, [searchParams]);

  const savedKeys = useMemo(() => {
    const keys = new Set(loadGuestSavedIbarat().map(makeIbaratKey));
    (dashData?.savedIbarat || []).forEach((it) => keys.add(makeIbaratKey(it)));
    optimisticSavedKeys.forEach((k) => keys.add(k));
    return keys;
  }, [dashData, optimisticSavedKeys]);

  const hasSearched = Boolean(submittedQuery);
  const searching = searchQuery.isFetching;
  const lastQuery = submittedQuery;

  const results = useMemo(() => {
    if (!submittedQuery) return [];
    if (Array.isArray(searchQuery.data?.results)) {
      return searchQuery.data.results;
    }
    if (searchQuery.isError) {
      const needle = submittedQuery.toLowerCase();
      return LOCAL_IBARAT_INDEX.filter((it) => {
        if (activeCat !== 'all' && it.category !== activeCat) return false;
        return `${it.book_title} ${it.author} ${it.arabic} ${it.translation_id} ${(it.keywords || []).join(' ')}`.toLowerCase().includes(needle);
      });
    }
    return [];
  }, [submittedQuery, activeCat, searchQuery.data, searchQuery.isError]);

  const executeSearch = (rawQ, cat = activeCat) => {
    const q = (rawQ || '').trim();
    setActiveCat(cat);
    setSubmittedQuery(q);
  };

  const handleSave = async item => {
    const key = makeIbaratKey(item);
    const payload = {
      book_id: item.book_id || item.bookId || 11264,
      book_title: item.book_title || item.bookTitle || 'Kitab Rujukan',
      author: item.author || '',
      volume: item.volume || 1,
      page: item.page || 1,
      arabic: item.arabic || item.text || '',
      translation_id: item.translation_id || item.translationId || ''
    };
    setOptimisticSavedKeys(prev => new Set(prev).add(key));
    if (user) {
      try {
        await saveIbaratMutation.mutateAsync(payload);
        showToast('Ibaroh disimpan ke Pustaka Saya.', 'success');
      } catch (err) {
        showToast(err?.message || 'Gagal menyimpan ibaroh.', 'error');
      }
    } else {
      saveGuestIbarat(payload);
      showToast('Disimpan di browser ini (tanpa login).', 'success');
    }
  };

  const handleTranslate = async (item, idx) => {
    try {
      const tr = await translateMutation.mutateAsync({ text: item.arabic || item.text || '' });
      const text = tr?.translation_id || item.translation_id || item.translationId;
      if (text) setTranslations(prev => ({ ...prev, [idx]: text }));
      showToast('Terjemahan diperbarui.', 'success');
    } catch {
      const fallback = item.translation_id || item.translationId;
      if (fallback) setTranslations(prev => ({ ...prev, [idx]: fallback }));
      showToast('Menampilkan terjemahan rujukan lokal.', 'info');
    }
  };

  const content = (
    <div className={`ib-stage ${!hasSearched ? 'is-idle' : ''}`}>
      <div className="ib-hero-block">
        <h1 className="ib-brand-title" style={{ marginInline: !hasSearched ? 'auto' : 0 }}>
          Pencari <em>Ibaroh</em>
        </h1>
        {!hasSearched && (
          <p className="ib-brand-sub">
            Cari teks Arab (tanpa harakat) atau kata kunci Bahasa Indonesia berdasarkan kategori buku.
          </p>
        )}

        <form
          className="ib-search-form"
          role="search"
          onSubmit={e => { e.preventDefault(); executeSearch(query); }}
        >
          <div className="ib-search-pill">
            <Icon name="search" size={18} style={{ color: 'var(--ink-muted)' }} />
            <input
              type="search"
              autoComplete="off"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Ketik kata kunci Arab atau Indonesia, misal: niat wudhu, syarat shalat..."
              aria-label="Cari ibaroh"
            />
            {query && (
              <button
                type="button"
                className="ib-clear-btn"
                onClick={() => { setQuery(''); setSubmittedQuery(''); }}
                aria-label="Hapus pencarian"
              >
                <Icon name="x" size={15} />
              </button>
            )}
            <button type="submit" className="f-btn f-btn--primary" disabled={searching}>
              {searching ? 'Mencari...' : 'Cari'}
            </button>
          </div>

          <div className="ib-cat-row" role="tablist" aria-label="Kategori Buku">
            <span className="ib-cat-label">Kategori Buku:</span>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                className={`cat-pill ${activeCat === cat ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveCat(cat);
                  if (hasSearched && query.trim()) executeSearch(query, cat);
                }}
              >
                {cat === 'all' ? 'Semua' : cat}
              </button>
            ))}
          </div>
        </form>

        {!hasSearched && (
          <div className="ib-suggestions">
            <span>Contoh:</span>
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                type="button"
                className="ib-sug-btn"
                onClick={() => { setQuery(s); executeSearch(s); }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {hasSearched && (
        <section aria-live="polite" style={{ display: 'grid', gap: 16 }}>
          <div className="ib-results-bar">
            <span>
              Ditemukan <strong style={{ color: 'var(--ink)' }}>{results.length}</strong> hasil untuk{' '}
              <strong style={{ color: 'var(--brand-gold)' }}>&ldquo;{lastQuery}&rdquo;</strong> · Kategori Buku:{' '}
              <strong style={{ color: 'var(--ink)' }}>{activeCat === 'all' ? 'Semua Kategori' : activeCat}</strong>
            </span>
            <button
              type="button"
              className="f-btn f-btn--ghost f-btn--sm"
              onClick={() => { setQuery(''); setSubmittedQuery(''); }}
            >
              Pencarian Baru
            </button>
          </div>

          {results.length ? (
            <div className="ib-results">
              {results.map((r, idx) => {
                const key = makeIbaratKey(r);
                const isSaved = savedKeys.has(key);
                const bookTitle = r.book_title || r.bookTitle || 'Kitab Rujukan';
                const vol = r.volume || 1;
                const page = r.page || 1;
                const bookId = r.book_id || r.bookId || 11264;
                const arabic = r.arabic || r.text || '';
                const trans = translations[idx] || r.translation_id || r.translationId || '';
                return (
                  <article key={`${key}_${idx}`} className="ib-card">
                    <div className="ib-card__meta">
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                        <span className="f-badge f-badge--gold">{r.category || 'Fikih'}</span>
                        {r.author && <span>{r.author}</span>}
                      </div>
                      <span className="f-badge">Jilid {vol} · Hal. {page}</span>
                    </div>

                    <h2 className="ib-card__title">{bookTitle}</h2>

                    <div className="ib-card__matan">
                      <p className="ar-text">{arabic}</p>
                    </div>

                    <p className="ib-card__trans">
                      <b>Terjemahan:</b> {trans || 'Klik tombol Terjemahkan untuk melihat terjemahan Bahasa Indonesia.'}
                    </p>

                    <div className="ib-card__foot">
                      <div className="ib-card__actions">
                        <a
                          className="f-btn f-btn--secondary f-btn--sm"
                          href={`https://app.turath.io/book/${encodeURIComponent(bookId)}?page=${encodeURIComponent(page)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Icon name="arrow-up-right" size={13} />
                          <span>Buka Sumber Kitab</span>
                        </a>
                        <button type="button" className="f-btn f-btn--secondary f-btn--sm" onClick={() => handleTranslate(r, idx)}>
                          <Icon name="sparkles" size={13} />
                          <span>Terjemahkan</span>
                        </button>
                        <button
                          type="button"
                          className="f-btn f-btn--secondary f-btn--sm"
                          onClick={async () => {
                            const cite = `${bookTitle} (${r.author || ''}), Jilid ${vol}, Hal. ${page} — "${arabic}"`;
                            try { await navigator.clipboard.writeText(cite); } catch {}
                            showToast('Sitasi kitab berhasil disalin!', 'success');
                          }}
                        >
                          <Icon name="copy" size={13} />
                          <span>Salin Sitasi</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        className={`f-btn ${isSaved ? 'f-btn--primary' : 'f-btn--ghost'} f-btn--sm`}
                        onClick={() => handleSave(r)}
                      >
                        <Icon name="bookmark" size={13} />
                        <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="ib-empty">
              <Icon name="search" size={26} style={{ color: 'var(--brand-gold)' }} />
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 20 }}>Hasil tidak ditemukan</strong>
              <p className="f-caption" style={{ margin: 0, maxWidth: '40ch' }}>
                Coba gunakan kata kunci lain seperti <strong>niat wudhu</strong>, <strong>syarat shalat</strong>, atau pilih kategori buku <strong>Semua</strong>.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );

  if (user) {
    return (
      <PortalLayout activeTab="ibarat" pageTitle="Pencari Ibaroh">
        {content}
      </PortalLayout>
    );
  }
  return <PublicLayout activeNav="ibarat">{content}</PublicLayout>;
}
