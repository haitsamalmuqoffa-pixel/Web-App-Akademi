-- Akademi Taufiqul Mubtadiin — PostgreSQL Production Schema (PRD Section 7.1)
-- Ready for Supabase / Neon deployment alongside the built-in zero-config SQLite engine.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  whatsapp TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'santri' CHECK (role IN ('santri', 'admin')),
  utm_source TEXT DEFAULT 'whatsapp',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kitab_pdfs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  arabic_title TEXT NOT NULL,
  author TEXT NOT NULL,
  track TEXT NOT NULL,
  total_pages INTEGER NOT NULL DEFAULT 28,
  file_url TEXT DEFAULT '',
  ocr_status TEXT NOT NULL DEFAULT 'completed',
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  program_id TEXT,
  excerpt_ar TEXT DEFAULT '',
  excerpt_id TEXT DEFAULT '',
  translations_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programs (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  arabic_title TEXT NOT NULL,
  cover_image TEXT DEFAULT '',
  flyer_no TEXT DEFAULT '01',
  flyer_layout TEXT DEFAULT 'editorial-split',
  edition_tag TEXT DEFAULT '',
  motif TEXT DEFAULT 'octagram',
  schedule TEXT DEFAULT '',
  author TEXT NOT NULL,
  curriculum_track TEXT NOT NULL CHECK (curriculum_track IN ('live', 'tasis', 'tatwir', 'tematik')),
  track_label TEXT NOT NULL,
  type TEXT NOT NULL,
  format_detail TEXT DEFAULT '',
  status TEXT NOT NULL,
  status_key TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  original_price INTEGER,
  sessions_count INTEGER NOT NULL DEFAULT 6,
  quota_filled INTEGER NOT NULL DEFAULT 0,
  quota_total INTEGER NOT NULL DEFAULT 200,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  zoom_link TEXT DEFAULT '',
  wa_group_link TEXT DEFAULT '',
  lesson_id TEXT DEFAULT 'lsn_risalah_jamiah_01',
  kitab_pdf_id TEXT REFERENCES kitab_pdfs(id),
  synopsis TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  program_id TEXT REFERENCES programs(id),
  program_slug TEXT NOT NULL,
  sequence_no INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  teacher TEXT NOT NULL,
  youtube_id TEXT DEFAULT '',
  youtube_url TEXT DEFAULT '',
  source_title TEXT DEFAULT '',
  source_channel TEXT DEFAULT '',
  video_hls_url TEXT DEFAULT '',
  duration_sec INTEGER NOT NULL DEFAULT 1800,
  kitab_pdf_id TEXT REFERENCES kitab_pdfs(id),
  kitab_title TEXT NOT NULL,
  kitab_author TEXT NOT NULL,
  total_pages INTEGER NOT NULL DEFAULT 6,
  sync_status TEXT NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_pdf_syncs (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  segment_id TEXT NOT NULL,
  sequence_no INTEGER NOT NULL DEFAULT 1,
  chapter TEXT NOT NULL,
  start_sec INTEGER NOT NULL,
  end_sec INTEGER NOT NULL,
  pdf_page INTEGER NOT NULL,
  highlight_coords_json JSONB NOT NULL,
  arabic_text TEXT NOT NULL,
  translation_id TEXT NOT NULL,
  mufradat_json JSONB DEFAULT '[]'::jsonb,
  ai_confidence_score NUMERIC(4,2) NOT NULL DEFAULT 0.90,
  verified_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
  turath_query TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS lesson_mindmaps (
  id TEXT PRIMARY KEY,
  lesson_id TEXT UNIQUE NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  structure_json JSONB NOT NULL,
  default_style TEXT NOT NULL DEFAULT 'tasyjir_classic',
  default_palette TEXT NOT NULL DEFAULT 'obsidian_gold',
  is_reviewed_by_admin BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  invoice_no TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id),
  program_id TEXT NOT NULL REFERENCES programs(id),
  program_title TEXT NOT NULL,
  base_amount INTEGER NOT NULL,
  discount_code TEXT DEFAULT '',
  discount_amount INTEGER NOT NULL DEFAULT 0,
  amount INTEGER NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'QRIS',
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'expired')),
  utm_source TEXT DEFAULT 'whatsapp',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  program_id TEXT NOT NULL REFERENCES programs(id),
  order_id TEXT REFERENCES orders(id),
  payment_status TEXT NOT NULL DEFAULT 'paid',
  progress_pct INTEGER NOT NULL DEFAULT 0,
  certificate_no TEXT DEFAULT '',
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  access_expires_at TIMESTAMPTZ,
  UNIQUE(user_id, program_id)
);

CREATE TABLE IF NOT EXISTS user_learning_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  event_type TEXT NOT NULL,
  video_timestamp INTEGER NOT NULL DEFAULT 0,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ibarat_search_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  query_text TEXT NOT NULL,
  normalized_query TEXT DEFAULT '',
  category TEXT DEFAULT 'all',
  turath_book_id INTEGER,
  result_count INTEGER NOT NULL DEFAULT 0,
  source TEXT DEFAULT 'local',
  saved_to_notes BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_lesson_notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  segment_id TEXT DEFAULT '',
  timestamp_sec INTEGER NOT NULL DEFAULT 0,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
