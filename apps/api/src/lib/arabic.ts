import { LATIN_TO_ARABIC_MAP, normalizeArabic as sharedNormalizeArabic } from '@akademi/shared/data';

export function normalizeArabic(input = ''): string {
  return sharedNormalizeArabic(input);
}

export function resolveArabicQuery(rawQuery = ''): string {
  const clean = String(rawQuery || '').trim();
  const lower = clean.toLowerCase();
  if (!lower) return '';
  if (LATIN_TO_ARABIC_MAP[lower]) return LATIN_TO_ARABIC_MAP[lower];
  for (const [k, v] of Object.entries(LATIN_TO_ARABIC_MAP)) {
    if (lower.includes(k) || k.includes(lower)) return v;
  }
  return clean;
}

export function extractYouTubeId(urlOrId = ''): string {
  const s = String(urlOrId || '').trim();
  if (!s) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const match = s.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : '';
}
