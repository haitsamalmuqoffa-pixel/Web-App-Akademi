/* ==========================================================================
   Pencari Ibarat Service — Turath.io Proxy + 7-Day SQLite Cache + Local Fallback
   Conforms to PRD Section 4.4 (Arabic Normalizer, 2000ms timeout, 7d TTL cache)
   ========================================================================== */

import { getDb, uid } from '../db.mjs';
import { LOCAL_IBARAT_INDEX, normalizeArabic, LATIN_TO_ARABIC_MAP } from '../../shared/data.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function resolveArabicQuery(rawQuery) {
  const clean = String(rawQuery || '').trim();
  const lower = clean.toLowerCase();
  if (LATIN_TO_ARABIC_MAP[lower]) return LATIN_TO_ARABIC_MAP[lower];
  // Partial key match for Indonesian / Latin fiqh terms
  for (const [k, v] of Object.entries(LATIN_TO_ARABIC_MAP)) {
    if (lower.includes(k) || k.includes(lower)) return v;
  }
  return clean;
}

export async function searchIbarat({ q = '', category = 'all', userId = '' }) {
  const started = Date.now();
  const db = getDb();
  const raw = String(q || '').trim();
  const mapped = raw ? resolveArabicQuery(raw) : '';
  const norm = normalizeArabic(mapped);
  const cat = String(category || 'all');

  // 1. Local fallback index matching (always instant & authoritative for core academy kitabs)
  const localHits = LOCAL_IBARAT_INDEX.filter(item => {
    const itemCat = item.field || item.category || 'Fikih';
    const catOk = cat === 'all' || itemCat.toLowerCase() === cat.toLowerCase();
    if (!catOk) return false;
    if (!raw) return true;
    const low = raw.toLowerCase();
    return (
      (norm && normalizeArabic(item.arabic).includes(norm)) ||
      (Array.isArray(item.keywords) && item.keywords.some(k => k.toLowerCase().includes(low))) ||
      item.book_title.toLowerCase().includes(low) ||
      item.author.toLowerCase().includes(low) ||
      item.translation_id.toLowerCase().includes(low)
    );
  }).map(item => ({
    ...item,
    field: item.field || item.category || 'Fikih',
    category: item.field || item.category || 'Fikih',
    madhhab: item.madhhab || "Syafi'i",
    source: 'local',
    turath_url: `https://app.turath.io/book/${item.book_id}?page=${item.page}`
  }));

  let remoteHits = [];
  let source = 'local';
  let cacheStatus = 'bypass';

  // 2. Check 7-day SQLite Cache / Live Turath.io Public API (strict 2000ms timeout per PRD 4.4)
  if (raw && mapped) {
    const cacheKey = `${norm || raw.toLowerCase()}::${cat}`;
    const now = Date.now();
    const cached = db.prepare('SELECT payload_json, expires_at FROM ibarat_cache WHERE cache_key = ?').get(cacheKey);

    if (cached && cached.expires_at > now) {
      try {
        remoteHits = JSON.parse(cached.payload_json);
        cacheStatus = 'hit';
        if (remoteHits.length) source = 'turath.io (cached)';
      } catch { /* ignore malformed cache */ }
    } else {
      cacheStatus = 'miss';
      try {
        const res = await fetch(`https://api.turath.io/search?q=${encodeURIComponent(mapped)}&page=1`, {
          headers: { 'Accept': 'application/json', 'User-Agent': 'AkademiTaufiqulMubtadiin/1.0' },
          signal: AbortSignal.timeout(2000)
        });
        if (res.ok) {
          const json = await res.json();
          const rows = Array.isArray(json?.data) ? json.data : [];
          remoteHits = rows.slice(0, 8).map((r, i) => ({
            id: `turath_${r.book_id || i}_${r.page || 1}`,
            book_id: Number(r.book_id || 11264),
            book_title: r.meta?.name || r.book_name || `Kitab Turath #${r.book_id || i + 1}`,
            author: r.meta?.author || 'Ulama Klasik (Turath.io)',
            field: cat === 'all' ? 'Turats Klasik' : cat,
            category: cat === 'all' ? 'Turats Klasik' : cat,
            madhhab: r.meta?.cat_name || 'Al-Maktaba Al-Shamela',
            volume: String(r.vol || 1),
            page: Number(r.page || 1),
            arabic: String(r.text || '').replace(/<[^>]+>/g, ''),
            translation_id: 'Rujukan teks asli dari pustaka digital Turath.io (8.600+ kitab al-Maktaba al-Shamela).',
            source: 'turath.io',
            turath_url: `https://app.turath.io/book/${r.book_id || 11264}?page=${r.page || 1}`
          })).filter(r => r.arabic);

          if (remoteHits.length) {
            source = 'turath.io (live)';
            db.prepare('INSERT OR REPLACE INTO ibarat_cache (cache_key, payload_json, expires_at) VALUES (?, ?, ?)')
              .run(cacheKey, JSON.stringify(remoteHits), now + SEVEN_DAYS_MS);
          }
        }
      } catch {
        // Timeout (>2000ms) or offline -> graceful fallback to local index
        source = 'local-fallback';
      }
    }
  }

  // Merge: prioritized academy local hits + live Turath hits (deduped by book_id+page)
  const seen = new Set();
  const merged = [];
  for (const hit of [...localHits, ...remoteHits]) {
    const key = `${hit.book_id}:${hit.page}:${hit.arabic.slice(0, 24)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(hit);
  }

  const latencyMs = Date.now() - started;

  // 3. Persist search telemetry log into ibarat_search_logs (PRD 7.1)
  if (raw) {
    try {
      db.prepare(`
        INSERT INTO ibarat_search_logs
        (id, user_id, query_text, normalized_query, category, turath_book_id, result_count, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uid('ilog'), userId || '', raw, norm, cat,
        merged[0]?.book_id || 0, merged.length, source
      );
    } catch { /* non-blocking log */ }
  }

  return {
    query: raw,
    mapped_arabic: mapped,
    normalized: norm,
    category: cat,
    source,
    cache_status: cacheStatus,
    latency_ms: latencyMs,
    total: merged.length,
    results: merged
  };
}
