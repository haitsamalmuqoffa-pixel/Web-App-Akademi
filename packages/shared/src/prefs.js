const PREFS_KEY = 'atm_study_prefs_v1';
const THEME_KEY = 'atm_theme_mode';
const GUEST_IBARAT_KEY = 'atm_guest_saved_ibarat';

export function getStudyPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return {
      showHarakat: true,
      waReminders: true,
      kitabPaper: true,
      arabicSize: 'medium',
      ...(raw ? JSON.parse(raw) : {})
    };
  } catch {
    return { showHarakat: true, waReminders: true, kitabPaper: true, arabicSize: 'medium' };
  }
}

export function saveStudyPrefs(next) {
  const merged = { ...getStudyPrefs(), ...next };
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(merged)); } catch {}
  return merged;
}

export function arabicSizeToPx(size) {
  if (size === 'small') return 20;
  if (size === 'large') return 29;
  return 24;
}

export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return 'dark';
}

export function storeTheme(theme) {
  const mode = theme === 'light' ? 'light' : 'dark';
  try { localStorage.setItem(THEME_KEY, mode); } catch {}
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#fbfaf7' : '#000000');
  }
  return mode;
}

export function getInitials(name = 'Peserta') {
  const parts = String(name || 'Peserta').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] || 'PA').slice(0, 2).toUpperCase();
}

export function formatTodayLabel() {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(new Date());
  } catch {
    return 'Majelis Ilmu Aktif';
  }
}

export function makeIbaratKey(item) {
  const bid = item?.book_id || item?.bookId || 11264;
  const pg = item?.page || 1;
  const ar = String(item?.arabic || item?.text || '').slice(0, 48);
  return `${bid}|${pg}|${ar}`;
}

export function loadGuestSavedIbarat() {
  try {
    const list = JSON.parse(localStorage.getItem(GUEST_IBARAT_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveGuestIbarat(item) {
  const list = loadGuestSavedIbarat();
  const key = makeIbaratKey(item);
  const filtered = list.filter(x => makeIbaratKey(x) !== key);
  filtered.unshift({ ...item, id: item.id || `local_${Date.now()}`, savedAt: new Date().toISOString() });
  try { localStorage.setItem(GUEST_IBARAT_KEY, JSON.stringify(filtered.slice(0, 40))); } catch {}
  return filtered;
}

export function removeGuestIbarat(id) {
  const next = loadGuestSavedIbarat().filter(x => x.id !== id);
  try { localStorage.setItem(GUEST_IBARAT_KEY, JSON.stringify(next)); } catch {}
  return next;
}

const PROGRAM_CATEGORY_MAP = {
  'khataman-risalah-jamiah': 'Aqidah & Fiqih',
  'riyadhotus-syifaaul-maushub': 'Adab & Tasawuf',
  'riyadhotus-shibyan': 'Aqidah & Fiqih',
  'risalah-abu-hanifah': 'Aqidah',
  'sullam-taufiq': 'Fiqih & Aqidah',
  'syarah-matan-waroqot': 'Ushul Fiqih',
  'nimal-qut-bi-tarifatil-yaqut': 'Fiqih',
  'adabul-bahsi-wal-munadzoroh': 'Ilmu Alat',
  'bidayatul-hidayah': 'Tasawuf & Adab',
  'paket-lengkap-8-kitab-tasis': "Bundling Ta'sis",
  'al-hikam': 'Tasawuf',
  'shohih-bukhori': 'Hadis',
  'tafsir-jalalain': 'Tafsir',
  'seni-tadabur-al-quran': 'Tafsir & Tadabbur',
  'tadabbur-tanpa-basic-bahasa-arab': 'Tafsir & Tadabbur',
  'menyikapi-perbedaan-fikih': 'Fiqih & Ushul',
  'fikih-puasa-zahir-batin': 'Fiqih',
  'langkah-belajar-fikih-pemula': 'Fiqih'
};

export function getProgramCategory(prog) {
  if (!prog) return 'Kajian Kitab';
  if (prog.category) return prog.category;
  const slug = prog.slug || prog.id || '';
  if (PROGRAM_CATEGORY_MAP[slug]) return PROGRAM_CATEGORY_MAP[slug];
  const text = `${prog.title || ''} ${prog.synopsis || ''}`.toLowerCase();
  if (text.includes('ushul') || text.includes('waroqot')) return 'Ushul Fiqih';
  if (text.includes('nahwu') || text.includes('shorof') || text.includes('mantiq') || text.includes('munadzoroh')) return 'Ilmu Alat';
  if (text.includes('hadis') || text.includes('bukhori')) return 'Hadis';
  if (text.includes('tafsir') || text.includes('tadabur') || text.includes('tadabbur')) return 'Tafsir';
  if (text.includes('hikam') || text.includes('tasawuf') || text.includes('adab')) return 'Tasawuf';
  if (text.includes('aqidah') || text.includes('akidah') || text.includes('hanifah')) return 'Aqidah';
  if (text.includes('fikih') || text.includes('fiqih')) return 'Fiqih';
  if ((prog.format || prog.type) === 'Bundling') return 'Bundling';
  return prog.trackLabel || prog.track_label || 'Kajian Kitab';
}
