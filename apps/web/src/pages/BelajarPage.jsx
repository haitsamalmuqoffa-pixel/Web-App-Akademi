import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LESSON_PAYLOADS, LOCAL_IBARAT_INDEX, formatTime } from '@akademi/shared/data';
import { arabicSizeToPx, getStudyPrefs } from '@akademi/shared/prefs';
import {
  useCompleteLessonMutation,
  useCreateBookmarkMutation,
  useCreateNoteMutation,
  useDeleteNoteMutation,
  useLessonQuery,
  useLessonsQuery,
  useLogMindMapExportMutation,
  useNotesQuery,
  useSaveProgressMutation,
  useTrackEventMutation,
} from '../hooks/useLearning.js';
import { useIbaratSearchQuery } from '../hooks/useIbarat.js';
import { Icon } from '../components/Icons.jsx';
import { ThemeToggleButton } from '../components/PublicLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCheckout } from '../context/CheckoutContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const HARAKAT_RE = /[\u064B-\u065F\u0670]/g;

const PALETTES = {
  obsidian_gold:    { name: 'Obsidian Gold',    bg: '#0F0E0E', card: '#1A1716', line: '#C8A24A', activeFill: '#2C2211', text: '#F3EFE6', accent: '#F9DC95' },
  royal_burgundy:   { name: 'Royal Burgundy',   bg: '#22090F', card: '#3A1019', line: '#E5C77B', activeFill: '#5A1927', text: '#F7F1E8', accent: '#F9DC95' },
  parchment_kitab:  { name: 'Klasik Kitab',     bg: '#F6EEDB', card: '#EDE1C6', line: '#8C6A2F', activeFill: '#DFCFA9', text: '#2C1E14', accent: '#7A5610' },
  midnight_emerald: { name: 'Midnight Emerald', bg: '#0B1F1A', card: '#122E27', line: '#C8A24A', activeFill: '#1B463B', text: '#EAF2EE', accent: '#F9DC95' },
  clean_print:      { name: 'Clean Print',      bg: '#FFFFFF', card: '#F8F7F4', line: '#333333', activeFill: '#EFE6D0', text: '#141414', accent: '#9A7422' }
};

export function BelajarPage() {
  const { user } = useAuth();
  const { openCheckout } = useCheckout();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const initialPrefs = useMemo(() => getStudyPrefs(), []);
  const urlLesson = searchParams.get('lesson') || 'lsn_risalah_jamiah_01';
  const urlTime = Number(searchParams.get('t') || 0);
  const isPreviewMode = searchParams.get('preview') === '1' || !user;
  const fromSlug = searchParams.get('slug') || '';

  const [lessonId, setLessonId] = useState(LESSON_PAYLOADS[urlLesson] ? urlLesson : 'lsn_risalah_jamiah_01');
  const [currentTime, setCurrentTime] = useState(urlTime > 0 ? urlTime : 0);
  const [layoutMode, setLayoutMode] = useState('3panel');
  const [mobTab, setMobTab] = useState('video');
  const [showHarakat, setShowHarakat] = useState(initialPrefs.showHarakat !== false);
  const [translateMode, setTranslateMode] = useState('split');
  const [arSize, setArSize] = useState(() => arabicSizeToPx(initialPrefs.arabicSize));
  const [mmStyle, setMmStyle] = useState('tasyjir_classic');
  const [mmPalette, setMmPalette] = useState('obsidian_gold');
  const [mmZoom, setMmZoom] = useState(1);
  const [autoFollow, setAutoFollow] = useState(true);
  const [expandedSegId, setExpandedSegId] = useState(null);

  // Drawers: Notes & Cek Ibaroh
  const [drawer, setDrawer] = useState(null); // null | 'notes' | 'ibarat'
  const [noteInput, setNoteInput] = useState('');
  const [ibQuery, setIbQuery] = useState('');
  const [submittedIbQuery, setSubmittedIbQuery] = useState('');

  const svgRef = useRef(null);

  const fallbackLessons = useMemo(
    () => Object.values(LESSON_PAYLOADS).map(l => ({ id: l.lesson_id, title: l.title })),
    []
  );
  const fallbackLesson = LESSON_PAYLOADS[lessonId] || LESSON_PAYLOADS.lsn_risalah_jamiah_01;

  const { data: lessonsRes } = useLessonsQuery('', {
    placeholderData: { total: fallbackLessons.length, lessons: fallbackLessons },
  });
  const { data: lessonRes } = useLessonQuery(lessonId, {
    placeholderData: fallbackLesson,
  });
  const { data: notesRes } = useNotesQuery(lessonId, {
    enabled: Boolean(user && !isPreviewMode),
  });
  const ibaratQuery = useIbaratSearchQuery(
    { q: submittedIbQuery, category: 'all' },
    { enabled: drawer === 'ibarat' && Boolean(submittedIbQuery) }
  );

  const saveProgressMutation = useSaveProgressMutation();
  const completeLessonMutation = useCompleteLessonMutation();
  const createNoteMutation = useCreateNoteMutation();
  const deleteNoteMutation = useDeleteNoteMutation();
  const createBookmarkMutation = useCreateBookmarkMutation();
  const logMindMapExportMutation = useLogMindMapExportMutation();
  const trackEventMutation = useTrackEventMutation();

  const lessonsList = Array.isArray(lessonsRes?.lessons) && lessonsRes.lessons.length
    ? lessonsRes.lessons.map(l => ({ id: l.id, title: l.title }))
    : fallbackLessons;
  const lesson = lessonRes?.lesson || lessonRes || fallbackLesson;
  const notes = Array.isArray(notesRes?.notes) ? notesRes.notes : [];

  const ibResults = useMemo(() => {
    if (Array.isArray(ibaratQuery.data?.results)) return ibaratQuery.data.results;
    if (ibaratQuery.isError && submittedIbQuery) {
      const needle = submittedIbQuery.toLowerCase();
      return LOCAL_IBARAT_INDEX.filter(it => `${it.book_title} ${it.arabic} ${it.translation_id}`.toLowerCase().includes(needle));
    }
    return [];
  }, [ibaratQuery.data, ibaratQuery.isError, submittedIbQuery]);

  useEffect(() => {
    document.body.classList.add('is-app-shell');
    return () => document.body.classList.remove('is-app-shell');
  }, []);

  const segments = useMemo(() => {
    const raw = lesson?.segments || lesson?.sync_segments || [];
    return raw.map((s, idx) => ({
      ...s,
      segment_id: s.segment_id || `seg_${idx + 1}`,
      chapter_title: s.chapter_title || s.chapter || `Pasal ${idx + 1}`,
      arabic: s.arabic || s.arabic_text || '',
      translation_id: s.translation_id || ''
    }));
  }, [lesson]);
  const activeSeg = useMemo(() => {
    if (!segments.length) return null;
    return segments.find(s => currentTime >= s.start_sec && currentTime < s.end_sec) || segments[0];
  }, [segments, currentTime]);

  const pal = PALETTES[mmPalette] || PALETTES.obsidian_gold;
  const ytId = lesson?.video?.youtube_id;

  const seekTo = sec => {
    const clamped = Math.max(0, Math.min(lesson?.video?.duration_sec || 2600, Math.floor(sec)));
    const isRewind = clamped < currentTime - 10;
    setCurrentTime(clamped);
    if (user && !isPreviewMode) {
      saveProgressMutation.mutate({ lessonId, positionSec: clamped });
      if (isRewind) {
        trackEventMutation.mutate({
          lesson_id: lessonId,
          event_type: 'rewind',
          video_timestamp: clamped,
          metadata: { from_sec: currentTime },
        });
      }
    }
  };

  const handleOpenIbarat = q => {
    const queryStr = (q || activeSeg?.turath_query || 'niat wudhu').trim();
    setIbQuery(queryStr);
    setSubmittedIbQuery(queryStr);
    setDrawer('ibarat');
    if (user && !isPreviewMode) {
      trackEventMutation.mutate({
        lesson_id: lessonId,
        event_type: 'turath',
        video_timestamp: currentTime,
        metadata: { query: queryStr },
      });
    }
  };

  const handleBookmark = async () => {
    if (!activeSeg) return;
    if (!user) {
      showToast('Masuk akun terlebih dahulu untuk menyimpan bookmark ke Pustaka.', 'info');
      return;
    }
    try {
      await createBookmarkMutation.mutateAsync({
        lesson_id: lessonId,
        pdf_page: activeSeg.pdf_page || 1,
        timestamp_sec: currentTime,
        label: `${lesson.title} — ${activeSeg.chapter_title || `Hal. ${activeSeg.pdf_page || 1}`}`
      });
      showToast(`Halaman ${activeSeg.pdf_page || 1} (${formatTime(currentTime)}) tersimpan di Pustaka!`, 'success');
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan bookmark.', 'error');
    }
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const svgStr = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasyjir-${lessonId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    if (user) {
      logMindMapExportMutation.mutate({ lesson_id: lessonId, format: 'svg', style: mmStyle, palette: mmPalette });
    }
    showToast('Tasyjir SVG berhasil diunduh.', 'success');
  };

  const mmNodes = useMemo(() => {
    if (Array.isArray(lesson?.mindmap?.nodes) && lesson.mindmap.nodes.length) {
      return lesson.mindmap.nodes;
    }
    if (Array.isArray(lesson?.mindmap?.root?.children) && lesson.mindmap.root.children.length) {
      return lesson.mindmap.root.children.map((ch, i) => ({
        id: ch.id || `n_${i}`,
        label: ch.label_id || ch.label || `Bab ${i + 1}`,
        start_sec: ch.timestamp_sec ?? ch.start_sec ?? 0
      }));
    }
    return segments.slice(0, 4).map((s, i) => ({
      id: `n_${i}`,
      label: s.chapter_title || `Pasal ${i + 1}`,
      start_sec: s.start_sec
    }));
  }, [lesson, segments]);

  const backHref = isPreviewMode
    ? (fromSlug ? `/detail-kelas?slug=${encodeURIComponent(fromSlug)}` : '/')
    : '/kelas-saya';
  const backLabel = isPreviewMode
    ? (fromSlug ? 'Kembali ke Detail Kelas' : 'Kembali ke Beranda')
    : 'Kelas Saya';

  return (
    <div className="ws-page">
      <header className="ws-topbar">
        <div className="ws-topbar__left">
          <Link className="f-btn f-btn--ghost f-btn--sm" to={backHref}>
            <Icon name="arrow-left" size={15} />
            <span>{backLabel}</span>
          </Link>
          {isPreviewMode && (
            <span className="f-badge f-badge--gold">Pratinjau Gratis</span>
          )}
          <select
            className="f-select"
            value={lessonId}
            onChange={e => { setLessonId(e.target.value); setCurrentTime(0); }}
            aria-label="Pilih sesi kajian"
            style={{ maxWidth: 320, minHeight: 34, fontSize: 13 }}
          >
            {lessonsList.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
          </select>
        </div>

        <div className="ws-topbar__right">
          <div className="f-tabs" role="tablist" style={{ padding: 2 }}>
            {[
              { id: 'video', label: 'Fokus Video' },
              { id: 'focus', label: 'Fokus Baca' },
              { id: '3panel', label: 'Seimbang' }
            ].map(m => (
              <button
                key={m.id}
                type="button"
                className={`f-tab ${layoutMode === m.id ? 'is-active' : ''}`}
                style={{ minHeight: 28, padding: '0 10px', fontSize: 12 }}
                onClick={() => setLayoutMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button type="button" className="f-btn f-btn--ghost f-btn--sm" onClick={() => setDrawer(d => d === 'notes' ? null : 'notes')}>
            <Icon name="note" size={14} /><span>Catatan</span>
          </button>
          <button type="button" className="f-btn f-btn--ghost f-btn--sm" onClick={() => handleOpenIbarat()}>
            <Icon name="search" size={14} /><span>Cek Ibaroh</span>
          </button>
          {isPreviewMode ? (
            <button
              type="button"
              className="f-btn f-btn--primary f-btn--sm"
              onClick={() => openCheckout(fromSlug || lesson?.program_slug || 'khataman-risalah-jamiah')}
            >
              <span>Daftar Kelas</span>
              <Icon name="arrow-right" size={14} />
            </button>
          ) : (
            <button
              type="button"
              className="f-btn f-btn--secondary f-btn--sm"
              disabled={completeLessonMutation.isPending}
              onClick={async () => {
                try {
                  await completeLessonMutation.mutateAsync(lessonId);
                  showToast('Sesi ditandai selesai! Progres belajar diperbarui.', 'success');
                } catch (err) {
                  showToast(err?.message || 'Gagal menyelesaikan sesi.', 'error');
                }
              }}
            >
              <Icon name="check-circle" size={14} /><span>Selesai</span>
            </button>
          )}
          <ThemeToggleButton />
        </div>
      </header>

      <div className="ws-mobile-tabs">
        {[
          { id: 'video', label: 'Video & Bab' },
          { id: 'pdf', label: 'PDF Kitab' },
          { id: 'mindmap', label: 'Tasyjir' },
          { id: 'notes', label: 'Catatan' }
        ].map(t => (
          <button
            key={t.id}
            type="button"
            className={`f-tab ${mobTab === t.id ? 'is-active' : ''}`}
            onClick={() => {
              if (t.id === 'notes') setDrawer('notes');
              else setMobTab(t.id);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={`ws-shell ${layoutMode === 'video' ? 'mode-video' : layoutMode === 'focus' ? 'mode-focus' : ''}`}>
        <div className="ws-left-col">
          {/* PANEL 1: VIDEO */}
          <section className="ws-panel" style={{ display: mobTab === 'pdf' || mobTab === 'mindmap' ? undefined : 'flex' }}>
            <div className="ws-panel__head">
              <strong>Panel 1 · Video Kajian Sinkron</strong>
              {ytId && (
                <a className="f-btn f-btn--secondary f-btn--sm" style={{ minHeight: 28, fontSize: 12 }} href={`https://www.youtube.com/watch?v=${ytId}`} target="_blank" rel="noopener noreferrer">
                  YouTube &nearr;
                </a>
              )}
            </div>
            <div className="ws-panel__body" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              <div className="ws-demo-yt-wrap">
                {ytId ? (
                  <iframe
                    key={`${ytId}_${Math.floor(currentTime / 15)}`}
                    src={`https://www.youtube.com/embed/${ytId}?start=${currentTime}&rel=0`}
                    title={lesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div style={{ padding: 20, height: '100%', display: 'grid', alignContent: 'center', gap: 8, background: '#111110', color: '#fafafa' }}>
                    <span className="f-badge f-badge--gold">{activeSeg?.chapter_title || 'Kajian Kitab'}</span>
                    <p className="ar-text" style={{ margin: 0, fontSize: 20, color: '#f9dc95' }}>{activeSeg?.arabic}</p>
                    <p style={{ margin: 0, fontSize: 13, color: '#cfcac0' }}>{activeSeg?.translation_id}</p>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                <span className="f-mono">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={lesson?.video?.duration_sec || 2576}
                  value={currentTime}
                  onChange={e => seekTo(Number(e.target.value))}
                  style={{ flex: 1, accentColor: 'var(--brand-gold)' }}
                  aria-label="Garis waktu kajian"
                />
                <span className="f-mono">{formatTime(lesson?.video?.duration_sec || 2576)}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {segments.map((s, idx) => (
                  <button
                    key={s.segment_id || idx}
                    type="button"
                    className={`motion-chip ${activeSeg?.segment_id === s.segment_id ? 'is-active' : ''}`}
                    onClick={() => seekTo(s.start_sec)}
                  >
                    {formatTime(s.start_sec)} · {s.chapter_title || `Bab ${idx + 1}`}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* PANEL 2: TASYJIR MIND MAP */}
          <section className="ws-panel" style={{ borderTop: '1px solid var(--hairline)' }}>
            <div className="ws-panel__head">
              <strong>Panel 2 · Tasyjir Interaktif</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <select className="f-select" style={{ minHeight: 28, fontSize: 12 }} value={mmStyle} onChange={e => setMmStyle(e.target.value)}>
                  <option value="tasyjir_classic">1. Tasyjir Klasik</option>
                  <option value="horizontal_rtl">2. Horizontal RTL</option>
                  <option value="radial_hub">3. Radial Hub</option>
                </select>
                <select className="f-select" style={{ minHeight: 28, fontSize: 12 }} value={mmPalette} onChange={e => setMmPalette(e.target.value)}>
                  {Object.entries(PALETTES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
                </select>
                <button type="button" className="f-icon-btn" style={{ width: 28, height: 28 }} onClick={() => setMmZoom(z => Math.max(0.75, z - 0.12))} aria-label="Perkecil"><Icon name="minus" size={13} /></button>
                <button type="button" className="f-icon-btn" style={{ width: 28, height: 28 }} onClick={() => setMmZoom(z => Math.min(1.4, z + 0.12))} aria-label="Perbesar"><Icon name="plus" size={13} /></button>
                <button type="button" className="f-btn f-btn--secondary f-btn--sm" style={{ minHeight: 28, fontSize: 12 }} onClick={handleExportSvg}>
                  <Icon name="download" size={12} /><span>SVG</span>
                </button>
              </div>
            </div>
            <div className="ws-panel__body">
              <div style={{ background: pal.bg, border: `1px solid ${pal.line}`, borderRadius: 12, padding: 14, overflow: 'auto', minHeight: 170 }}>
                <svg
                  ref={svgRef}
                  viewBox="0 0 420 150"
                  style={{ width: '100%', height: 150, transform: `scale(${mmZoom})`, transformOrigin: 'top center', display: 'block' }}
                >
                  <rect x="130" y="10" width="160" height="28" rx="8" fill={pal.card} stroke={pal.line} strokeWidth="1.5" />
                  <text x="210" y="28" textAnchor="middle" fill={pal.accent} fontSize="11.5" fontWeight="700" fontFamily="Hanken Grotesk, sans-serif">
                    {(lesson?.title || 'Kitab').slice(0, 22)}
                  </text>
                  {mmNodes.slice(0, 4).map((nd, i) => {
                    const x = 52 + i * 105;
                    const active = activeSeg && Math.abs((nd.start_sec || 0) - activeSeg.start_sec) < 120;
                    return (
                      <g key={nd.id || i} style={{ cursor: 'pointer' }} onClick={() => seekTo(nd.start_sec || 0)}>
                        <path d={`M210 38 C210 62, ${x} 62, ${x} 90`} fill="none" stroke={pal.line} strokeWidth={active ? 2.2 : 1.2} opacity={active ? 1 : 0.4} />
                        <rect x={x - 46} y="90" width="92" height="32" rx="7" fill={active ? pal.activeFill : pal.card} stroke={pal.line} strokeWidth={active ? 1.8 : 1} />
                        <text x={x} y="110" textAnchor="middle" fill={active ? pal.accent : pal.text} fontSize="10" fontWeight={active ? 700 : 500} fontFamily="Hanken Grotesk, sans-serif">
                          {String(nd.label || `Bab ${i + 1}`).slice(0, 14)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </section>
        </div>

        {/* PANEL 3: PDF KITAB READER */}
        <section className="ws-panel">
          <div className="ws-panel__head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>Panel 3 · Kitab PDF</strong>
              <span className="f-badge f-badge--blue">Hal. {activeSeg?.pdf_page || 1} / {segments.length || 6}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <button type="button" className="f-btn f-btn--ghost f-btn--sm" style={{ minHeight: 28, fontSize: 12, color: autoFollow ? 'var(--brand-gold)' : 'var(--ink-muted)' }} onClick={() => setAutoFollow(a => !a)}>
                Auto-Sync: {autoFollow ? 'ON' : 'OFF'}
              </button>
              <select className="f-select" style={{ minHeight: 28, fontSize: 12 }} value={translateMode} onChange={e => setTranslateMode(e.target.value)}>
                <option value="split">Arab + Terjemah</option>
                <option value="click">Arab Saja</option>
              </select>
              <button type="button" className="f-btn f-btn--ghost f-btn--sm" style={{ minHeight: 28, fontSize: 12 }} onClick={() => setShowHarakat(h => !h)}>
                Harakat: {showHarakat ? 'ON' : 'OFF'}
              </button>
              <button type="button" className="f-btn f-btn--ghost f-btn--sm" style={{ minHeight: 28, fontSize: 12 }} onClick={() => setArSize(s => Math.max(18, s - 2))}>A-</button>
              <button type="button" className="f-btn f-btn--ghost f-btn--sm" style={{ minHeight: 28, fontSize: 12 }} onClick={() => setArSize(s => Math.min(34, s + 2))}>A+</button>
              <button type="button" className="f-btn f-btn--secondary f-btn--sm" style={{ minHeight: 28, fontSize: 12 }} onClick={handleBookmark}>
                <Icon name="bookmark" size={13} /><span>Simpan</span>
              </button>
            </div>
          </div>

          <div className="ws-panel__body">
            <div className="pdf-page-sheet">
              {segments.map((seg, idx) => {
                const isNow = activeSeg?.segment_id === seg.segment_id;
                const arText = showHarakat ? seg.arabic : String(seg.arabic || '').replace(HARAKAT_RE, '');
                const showTrans = translateMode === 'split' || expandedSegId === seg.segment_id;
                return (
                  <article
                    key={seg.segment_id || idx}
                    className={`pdf-seg ${isNow ? 'is-active' : ''}`}
                    onClick={() => {
                      seekTo(seg.start_sec);
                      if (translateMode === 'click') {
                        setExpandedSegId(prev => prev === seg.segment_id ? null : seg.segment_id);
                      }
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--kitab-muted)', marginBottom: 8 }}>
                      <span><strong>{seg.chapter_title || `Pasal ${idx + 1}`}</strong> · Hal. {seg.pdf_page || idx + 1}</span>
                      <span className="f-mono">{formatTime(seg.start_sec)}</span>
                    </div>
                    <div className={`pdf-seg__grid ${showTrans ? 'is-split' : ''}`}>
                      {showTrans && <p className="pdf-seg__id">{seg.translation_id}</p>}
                      <p className="pdf-seg__ar" style={{ fontSize: arSize }}>{arText}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="ws-floating-actions">
              <button
                type="button"
                className="f-btn f-btn--primary f-btn--sm"
                style={{ borderRadius: 99 }}
                onClick={() => setTranslateMode(m => m === 'split' ? 'click' : 'split')}
              >
                <Icon name="sparkles" size={13} /><span>Terjemahkan</span>
              </button>
              <button type="button" className="f-btn f-btn--secondary f-btn--sm" style={{ borderRadius: 99 }} onClick={() => handleOpenIbarat()}>
                <Icon name="search" size={13} /><span>Cek Ibaroh</span>
              </button>
              <button type="button" className="f-btn f-btn--secondary f-btn--sm" style={{ borderRadius: 99 }} onClick={handleBookmark}>
                <Icon name="bookmark" size={13} /><span>Simpan</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* SLIDE-OVER DRAWER: CATATAN / CEK IBAROH */}
      {drawer && (
        <div className="co-backdrop is-open" onClick={e => { if (e.target === e.currentTarget) setDrawer(null); }}>
          <div className="co-drawer">
            <div className="co-head">
              <div>
                <small>Ruang Belajar</small>
                <h2>{drawer === 'notes' ? 'Catatan Faidah Pribadi' : 'Cek Ibaroh Kitab'}</h2>
              </div>
              <button type="button" className="f-icon-btn f-icon-btn--ghost" onClick={() => setDrawer(null)} aria-label="Tutup">
                <Icon name="x" size={18} />
              </button>
            </div>

            <div className="co-body">
              {drawer === 'notes' ? (
                <>
                  <form
                    style={{ display: 'grid', gap: 10 }}
                    onSubmit={async e => {
                      e.preventDefault();
                      if (!noteInput.trim()) return;
                      if (!user) {
                        showToast('Masuk akun terlebih dahulu untuk menyimpan catatan pribadi.', 'info');
                        return;
                      }
                      try {
                        await createNoteMutation.mutateAsync({ lesson_id: lessonId, timestamp_sec: currentTime, body: noteInput.trim() });
                        setNoteInput('');
                        showToast('Catatan faidah disimpan.', 'success');
                      } catch (err) {
                        showToast(err?.message || 'Gagal menyimpan catatan.', 'error');
                      }
                    }}
                  >
                    <textarea
                      className="f-input"
                      rows={3}
                      style={{ height: 'auto', padding: 12 }}
                      placeholder="Tulis catatan faidah pada menit ini..."
                      value={noteInput}
                      onChange={e => setNoteInput(e.target.value)}
                    />
                    <button type="submit" className="f-btn f-btn--primary f-btn--sm">Simpan Catatan ({formatTime(currentTime)})</button>
                  </form>

                  <div style={{ display: 'grid', gap: 10 }}>
                    {notes.map(n => (
                      <div key={n.id} className="f-card" style={{ padding: 14, display: 'grid', gap: 6 }}>
                        <div className="co-row">
                          <span className="f-badge f-badge--gold">{formatTime(n.timestamp_sec || 0)}</span>
                          <button
                            type="button"
                            className="f-icon-btn"
                            style={{ width: 28, height: 28 }}
                            onClick={async () => {
                              try {
                                await deleteNoteMutation.mutateAsync(n.id);
                              } catch (err) {
                                showToast(err?.message || 'Gagal menghapus catatan.', 'error');
                              }
                            }}
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>{n.body}</p>
                      </div>
                    ))}
                    {!notes.length && <p className="f-caption">Belum ada catatan pada sesi ini.</p>}
                  </div>
                </>
              ) : (
                <>
                  <form
                    style={{ display: 'flex', gap: 8 }}
                    onSubmit={e => { e.preventDefault(); handleOpenIbarat(ibQuery); }}
                  >
                    <input className="f-input" value={ibQuery} onChange={e => setIbQuery(e.target.value)} placeholder="Cari ibaroh..." style={{ flex: 1 }} />
                    <button type="submit" className="f-btn f-btn--primary f-btn--sm">Cari</button>
                  </form>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {ibResults.map((r, i) => (
                      <article key={i} className="f-card" style={{ padding: 14, display: 'grid', gap: 8 }}>
                        <div className="co-row">
                          <strong style={{ fontSize: 14 }}>{r.book_title || r.bookTitle}</strong>
                          <span className="f-badge">Hal. {r.page || 1}</span>
                        </div>
                        <p className="ar-text" style={{ margin: 0, fontSize: 18, color: 'var(--brand-gold-soft)' }}>{r.arabic || r.text}</p>
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>{r.translation_id || r.translationId}</p>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
