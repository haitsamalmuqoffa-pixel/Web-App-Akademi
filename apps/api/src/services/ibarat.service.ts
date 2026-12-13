import { and, eq } from 'drizzle-orm';
import { LOCAL_IBARAT_INDEX } from '@akademi/shared/data';
import { db } from '../db/index.js';
import {
  ibaratCache,
  ibaratSearchLogs,
  userSavedIbarat,
  type TurathHit,
} from '../db/schema/index.js';
import { env } from '../env.js';
import { normalizeArabic, resolveArabicQuery } from '../lib/arabic.js';
import { uid } from '../lib/ids.js';
import { getUserStateBundle } from './user.service.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

interface TurathApiRow {
  book_id?: number;
  page?: number;
  vol?: number | string;
  text?: string;
  book_name?: string;
  meta?: {
    name?: string;
    author?: string;
    cat_name?: string;
  };
}

export async function searchIbarat(params: {
  q?: string;
  category?: string;
  userId?: string | null;
}) {
  const started = Date.now();
  const raw = (params.q || '').trim();
  const mapped = raw ? resolveArabicQuery(raw) : '';
  const norm = normalizeArabic(mapped);
  const cat = (params.category || 'all').trim();

  // 1. Local fallback index matching (instant & authoritative for core academy kitabs)
  const localHits: TurathHit[] = LOCAL_IBARAT_INDEX.filter((item) => {
    const itemCat = item.field || item.category || 'Fikih';
    const catOk = cat === 'all' || itemCat.toLowerCase() === cat.toLowerCase();
    if (!catOk) return false;
    if (!raw) return true;
    const low = raw.toLowerCase();
    return (
      (Boolean(norm) && normalizeArabic(item.arabic).includes(norm)) ||
      (Array.isArray(item.keywords) && item.keywords.some((k) => k.toLowerCase().includes(low))) ||
      item.book_title.toLowerCase().includes(low) ||
      item.author.toLowerCase().includes(low) ||
      item.translation_id.toLowerCase().includes(low)
    );
  }).map((item) => ({
    id: item.id,
    book_id: item.book_id,
    book_title: item.book_title,
    author: item.author,
    field: item.field || item.category || 'Fikih',
    category: item.field || item.category || 'Fikih',
    madhhab: item.madhhab || "Syafi'i",
    volume: String(item.volume ?? 1),
    page: item.page,
    arabic: item.arabic,
    translation_id: item.translation_id,
    source: 'local',
    turath_url: `https://app.turath.io/book/${item.book_id}?page=${item.page}`,
  }));

  let remoteHits: TurathHit[] = [];
  let source = 'local';
  let cacheStatus: 'hit' | 'miss' | 'bypass' = 'bypass';

  // 2. PostgreSQL 7-day cache -> Live Turath.io Public API (strict 2000ms timeout per PRD 4.4)
  if (raw && mapped) {
    const cacheKey = `${norm || raw.toLowerCase()}::${cat}`;
    const now = new Date();
    const [cached] = await db
      .select()
      .from(ibaratCache)
      .where(eq(ibaratCache.cacheKey, cacheKey))
      .limit(1);

    if (cached && cached.expiresAt.getTime() > now.getTime()) {
      remoteHits = Array.isArray(cached.payload) ? cached.payload : [];
      cacheStatus = 'hit';
      if (remoteHits.length) source = 'turath.io (cached)';
    } else {
      cacheStatus = 'miss';
      try {
        const res = await fetch(
          `https://api.turath.io/search?q=${encodeURIComponent(mapped)}&page=1`,
          {
            headers: {
              Accept: 'application/json',
              'User-Agent': 'AkademiTaufiqulMubtadiin/3.0',
            },
            signal: AbortSignal.timeout(env.TURATH_TIMEOUT_MS),
          }
        );

        if (res.ok) {
          const json = (await res.json()) as { data?: TurathApiRow[] };
          const rows = Array.isArray(json?.data) ? json.data : [];
          remoteHits = rows
            .slice(0, 8)
            .map((r, i) => ({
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
              translation_id:
                'Rujukan teks asli dari pustaka digital Turath.io (8.600+ kitab al-Maktaba al-Shamela).',
              source: 'turath.io',
              turath_url: `https://app.turath.io/book/${r.book_id || 11264}?page=${r.page || 1}`,
            }))
            .filter((r) => Boolean(r.arabic));

          if (remoteHits.length) {
            source = 'turath.io (live)';
            const expiresAt = new Date(Date.now() + SEVEN_DAYS_MS);
            await db
              .insert(ibaratCache)
              .values({ cacheKey, payload: remoteHits, expiresAt })
              .onConflictDoUpdate({
                target: ibaratCache.cacheKey,
                set: { payload: remoteHits, expiresAt },
              });
          }
        }
      } catch {
        // Timeout (>2000ms) or offline -> graceful fallback to local index
        source = 'local-fallback';
      }
    }
  }

  // Merge & deduplicate (local academy index prioritized)
  const seen = new Set<string>();
  const merged: TurathHit[] = [];
  for (const hit of [...localHits, ...remoteHits]) {
    const key = `${hit.book_id}:${hit.page}:${hit.arabic.slice(0, 24)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(hit);
  }

  const latencyMs = Date.now() - started;

  // 3. Persist search telemetry log into ibarat_search_logs (PRD 7.1)
  if (raw) {
    await db
      .insert(ibaratSearchLogs)
      .values({
        id: uid('ilog'),
        userId: params.userId || null,
        queryText: raw,
        normalizedQuery: norm,
        category: cat,
        turathBookId: merged[0]?.book_id ?? null,
        resultCount: merged.length,
        source,
      })
      .catch(() => {
        /* non-blocking log */
      });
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
    results: merged,
  };
}

export async function saveIbarat(
  userId: string,
  dto: {
    book_id: number;
    book_title: string;
    author: string;
    volume: string;
    page: number;
    arabic: string;
    translation_id: string;
  }
) {
  const id = uid('sib');
  await db.insert(userSavedIbarat).values({
    id,
    userId,
    bookId: dto.book_id,
    bookTitle: dto.book_title,
    author: dto.author,
    volume: dto.volume,
    page: dto.page,
    arabic: dto.arabic,
    translationId: dto.translation_id,
  });

  const bundle = await getUserStateBundle(userId);
  return { ok: true, id, savedIbarat: bundle?.savedIbarat ?? [] };
}

export async function deleteSavedIbarat(userId: string, savedId: string) {
  await db
    .delete(userSavedIbarat)
    .where(and(eq(userSavedIbarat.id, savedId), eq(userSavedIbarat.userId, userId)));
  return { ok: true, deleted: savedId };
}
