/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Relational SQLite Engine (Node built-in node:sqlite)
   Implements all PRD Section 7.1 entities + Auth Sessions, Bookmarks,
   Turath 7-day Cache, Smart Ingestion Jobs, and Admin Settings.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const DB_PATH = process.env.ATM_DB_PATH
  ? path.resolve(process.env.ATM_DB_PATH)
  : path.join(DATA_DIR, 'akademi.db');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

let _db = null;

export function getDb() {
  if (_db) return _db;
  _db = new DatabaseSync(DB_PATH);
  _db.exec('PRAGMA journal_mode = WAL;');
  _db.exec('PRAGMA foreign_keys = ON;');
  initSchema(_db);
  return _db;
}

export function closeDb() {
  if (_db) {
    try { _db.close(); } catch { /* ignore */ }
    _db = null;
  }
}

export function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      whatsapp TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'santri' CHECK (role IN ('santri', 'admin')),
      utm_source TEXT NOT NULL DEFAULT 'whatsapp',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS kitab_pdfs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      arabic_title TEXT NOT NULL,
      author TEXT NOT NULL,
      track TEXT NOT NULL,
      pages INTEGER NOT NULL DEFAULT 28,
      access_label TEXT NOT NULL DEFAULT 'Gratis Publik',
      is_public INTEGER NOT NULL DEFAULT 0,
      program_id TEXT DEFAULT '',
      file_url TEXT DEFAULT '',
      ocr_status TEXT NOT NULL DEFAULT 'completed',
      excerpt_ar TEXT DEFAULT '',
      excerpt_id TEXT DEFAULT '',
      translations_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      arabic_title TEXT NOT NULL DEFAULT '',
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
      featured INTEGER NOT NULL DEFAULT 0,
      zoom_link TEXT DEFAULT 'https://zoom.us/j/98421034561',
      wa_group_link TEXT DEFAULT 'https://chat.whatsapp.com/',
      lesson_id TEXT DEFAULT 'lsn_risalah_jamiah_01',
      kitab_pdf_id TEXT DEFAULT '',
      synopsis TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      program_id TEXT DEFAULT '',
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
      kitab_pdf_id TEXT DEFAULT '',
      kitab_title TEXT NOT NULL,
      kitab_author TEXT NOT NULL,
      total_pages INTEGER NOT NULL DEFAULT 6,
      sync_status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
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
      highlight_coords_json TEXT NOT NULL,
      arabic_text TEXT NOT NULL,
      translation_id TEXT NOT NULL,
      mufradat_json TEXT DEFAULT '[]',
      ai_confidence_score REAL NOT NULL DEFAULT 0.90,
      verified_by_admin INTEGER NOT NULL DEFAULT 0,
      turath_query TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS lesson_mindmaps (
      id TEXT PRIMARY KEY,
      lesson_id TEXT UNIQUE NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      structure_json TEXT NOT NULL,
      default_style TEXT NOT NULL DEFAULT 'tasyjir_classic',
      default_palette TEXT NOT NULL DEFAULT 'obsidian_gold',
      is_reviewed_by_admin INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY COLLATE NOCASE,
      discount_pct INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      invoice_no TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      program_id TEXT NOT NULL REFERENCES programs(id),
      program_title TEXT NOT NULL,
      base_amount INTEGER NOT NULL,
      discount_code TEXT DEFAULT '',
      discount_amount INTEGER NOT NULL DEFAULT 0,
      amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'QRIS',
      payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'expired')),
      utm_source TEXT NOT NULL DEFAULT 'whatsapp',
      paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      program_id TEXT NOT NULL REFERENCES programs(id),
      order_id TEXT DEFAULT '',
      payment_status TEXT NOT NULL DEFAULT 'paid',
      progress_pct INTEGER NOT NULL DEFAULT 0,
      certificate_no TEXT DEFAULT '',
      paid_at TEXT NOT NULL DEFAULT (datetime('now')),
      access_expires_at TEXT,
      UNIQUE(user_id, program_id)
    );

    CREATE TABLE IF NOT EXISTS user_playback_state (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      position_sec INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS user_bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      pdf_page INTEGER NOT NULL,
      label TEXT NOT NULL,
      timestamp_sec INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_saved_ibarat (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      book_id INTEGER NOT NULL DEFAULT 0,
      book_title TEXT NOT NULL,
      author TEXT DEFAULT '',
      volume INTEGER NOT NULL DEFAULT 1,
      page INTEGER NOT NULL DEFAULT 1,
      arabic TEXT NOT NULL,
      translation_id TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_downloaded_maps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT DEFAULT '',
      title TEXT NOT NULL,
      style TEXT NOT NULL,
      palette TEXT NOT NULL,
      format TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_learning_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      video_timestamp INTEGER NOT NULL DEFAULT 0,
      metadata_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ibarat_search_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT DEFAULT '',
      query_text TEXT NOT NULL,
      normalized_query TEXT DEFAULT '',
      category TEXT DEFAULT 'all',
      turath_book_id INTEGER DEFAULT 0,
      result_count INTEGER NOT NULL DEFAULT 0,
      source TEXT DEFAULT 'local',
      saved_to_notes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ibarat_cache (
      cache_key TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ingestion_jobs (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      program_id TEXT DEFAULT '',
      title TEXT NOT NULL,
      youtube_url TEXT DEFAULT '',
      kitab_title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'needs_review',
      steps_json TEXT NOT NULL DEFAULT '[]',
      created_by TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS user_lesson_notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      segment_id TEXT DEFAULT '',
      timestamp_sec INTEGER NOT NULL DEFAULT 0,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS academy_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_events_lesson ON user_learning_events(lesson_id, event_type);
    CREATE INDEX IF NOT EXISTS idx_syncs_lesson ON lesson_pdf_syncs(lesson_id, start_sec);
    CREATE INDEX IF NOT EXISTS idx_notes_user_lesson ON user_lesson_notes(user_id, lesson_id);
  `);
}

/* Password Hashing (Node built-in crypto.scryptSync with per-user salt) */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hex] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const target = Buffer.from(hex, 'hex');
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

export function uid(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}
