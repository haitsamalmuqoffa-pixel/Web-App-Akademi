CREATE TYPE "public"."user_role" AS ENUM('santri', 'admin');--> statement-breakpoint
CREATE TYPE "public"."curriculum_track" AS ENUM('live', 'tasis', 'tatwir', 'tematik');--> statement-breakpoint
CREATE TYPE "public"."ocr_status" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."program_status_key" AS ENUM('open', 'lifetime', 'khatam', 'closed');--> statement-breakpoint
CREATE TYPE "public"."ingestion_status" AS ENUM('queued', 'processing', 'needs_review', 'published', 'failed');--> statement-breakpoint
CREATE TYPE "public"."sync_status" AS ENUM('draft', 'processing', 'needs_review', 'published');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'paid', 'expired', 'refunded');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"whatsapp" text DEFAULT '' NOT NULL,
	"role" "user_role" DEFAULT 'santri' NOT NULL,
	"utm_source" text DEFAULT 'whatsapp' NOT NULL,
	"study_prefs" jsonb DEFAULT '{"showHarakat":true,"waReminders":true,"kitabPaper":true,"arabicSize":"medium"}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kitab_pdfs" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"arabic_title" text DEFAULT '' NOT NULL,
	"author" text NOT NULL,
	"track" text NOT NULL,
	"total_pages" integer DEFAULT 28 NOT NULL,
	"access_label" text DEFAULT 'Gratis Publik' NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"program_id" text DEFAULT '' NOT NULL,
	"file_url" text DEFAULT '' NOT NULL,
	"ocr_status" "ocr_status" DEFAULT 'completed' NOT NULL,
	"excerpt_ar" text DEFAULT '' NOT NULL,
	"excerpt_id" text DEFAULT '' NOT NULL,
	"translations_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "programs" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"arabic_title" text DEFAULT '' NOT NULL,
	"cover_image" text DEFAULT '' NOT NULL,
	"flyer_no" text DEFAULT '01' NOT NULL,
	"flyer_layout" text DEFAULT 'editorial-split' NOT NULL,
	"edition_tag" text DEFAULT '' NOT NULL,
	"motif" text DEFAULT 'octagram' NOT NULL,
	"schedule" text DEFAULT '' NOT NULL,
	"author" text NOT NULL,
	"curriculum_track" "curriculum_track" NOT NULL,
	"track_label" text NOT NULL,
	"type" text NOT NULL,
	"format_detail" text DEFAULT '' NOT NULL,
	"status" text NOT NULL,
	"status_key" "program_status_key" DEFAULT 'lifetime' NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"original_price" integer,
	"sessions_count" integer DEFAULT 6 NOT NULL,
	"quota_filled" integer DEFAULT 0 NOT NULL,
	"quota_total" integer DEFAULT 200 NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"zoom_link" text DEFAULT 'https://zoom.us/j/98421034561' NOT NULL,
	"wa_group_link" text DEFAULT 'https://chat.whatsapp.com/' NOT NULL,
	"lesson_id" text DEFAULT 'lsn_risalah_jamiah_01' NOT NULL,
	"kitab_pdf_id" text,
	"synopsis" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "programs_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "ingestion_jobs" (
	"id" text PRIMARY KEY NOT NULL,
	"lesson_id" text NOT NULL,
	"program_id" text,
	"title" text NOT NULL,
	"youtube_url" text DEFAULT '' NOT NULL,
	"kitab_title" text NOT NULL,
	"status" "ingestion_status" DEFAULT 'needs_review' NOT NULL,
	"steps_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "lesson_mindmaps" (
	"id" text PRIMARY KEY NOT NULL,
	"lesson_id" text NOT NULL,
	"structure_json" jsonb NOT NULL,
	"default_style" text DEFAULT 'tasyjir_classic' NOT NULL,
	"default_palette" text DEFAULT 'obsidian_gold' NOT NULL,
	"is_reviewed_by_admin" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_mindmaps_lesson_id_unique" UNIQUE("lesson_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_pdf_syncs" (
	"id" text PRIMARY KEY NOT NULL,
	"lesson_id" text NOT NULL,
	"segment_id" text NOT NULL,
	"sequence_no" integer DEFAULT 1 NOT NULL,
	"chapter_title" text NOT NULL,
	"start_sec" integer NOT NULL,
	"end_sec" integer NOT NULL,
	"pdf_page" integer NOT NULL,
	"highlight_coords" jsonb DEFAULT '{"x":0.12,"y":0.18,"w":0.76,"h":0.16}'::jsonb NOT NULL,
	"arabic_text" text NOT NULL,
	"translation_id" text NOT NULL,
	"mufradat" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ai_confidence_score" numeric(4, 2) DEFAULT '0.90' NOT NULL,
	"verified_by_admin" boolean DEFAULT false NOT NULL,
	"turath_query" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" text PRIMARY KEY NOT NULL,
	"program_id" text,
	"program_slug" text NOT NULL,
	"sequence_no" integer DEFAULT 1 NOT NULL,
	"title" text NOT NULL,
	"teacher" text NOT NULL,
	"youtube_id" text DEFAULT '' NOT NULL,
	"youtube_url" text DEFAULT '' NOT NULL,
	"source_title" text DEFAULT '' NOT NULL,
	"source_channel" text DEFAULT '' NOT NULL,
	"video_hls_url" text DEFAULT '' NOT NULL,
	"duration_sec" integer DEFAULT 1800 NOT NULL,
	"kitab_pdf_id" text,
	"kitab_title" text NOT NULL,
	"kitab_author" text NOT NULL,
	"total_pages" integer DEFAULT 6 NOT NULL,
	"sync_status" "sync_status" DEFAULT 'published' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "enrollments" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"program_id" text NOT NULL,
	"order_id" text,
	"payment_status" "payment_status" DEFAULT 'paid' NOT NULL,
	"progress_pct" integer DEFAULT 0 NOT NULL,
	"certificate_no" text,
	"paid_at" timestamp with time zone DEFAULT now() NOT NULL,
	"access_expires_at" timestamp with time zone,
	CONSTRAINT "enrollments_certificate_no_unique" UNIQUE("certificate_no")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"invoice_no" text NOT NULL,
	"user_id" text NOT NULL,
	"program_id" text NOT NULL,
	"program_title" text NOT NULL,
	"base_amount" integer NOT NULL,
	"addon_print" boolean DEFAULT false NOT NULL,
	"addon_amount" integer DEFAULT 0 NOT NULL,
	"discount_code" text,
	"discount_amount" integer DEFAULT 0 NOT NULL,
	"amount" integer NOT NULL,
	"payment_method" text DEFAULT 'QRIS' NOT NULL,
	"payment_status" "payment_status" DEFAULT 'paid' NOT NULL,
	"external_payment_id" text,
	"utm_source" text DEFAULT 'whatsapp' NOT NULL,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_invoice_no_unique" UNIQUE("invoice_no")
);
--> statement-breakpoint
CREATE TABLE "promo_codes" (
	"code" text PRIMARY KEY NOT NULL,
	"discount_pct" integer NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"max_uses" integer,
	"used_count" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_bookmarks" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"pdf_page" integer DEFAULT 1 NOT NULL,
	"label" text NOT NULL,
	"timestamp_sec" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_downloaded_maps" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"lesson_id" text,
	"title" text NOT NULL,
	"style" text DEFAULT 'tasyjir_classic' NOT NULL,
	"palette" text DEFAULT 'obsidian_gold' NOT NULL,
	"format" text DEFAULT 'SVG' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_lesson_notes" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"segment_id" text DEFAULT '' NOT NULL,
	"timestamp_sec" integer DEFAULT 0 NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_playback_state" (
	"user_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"position_sec" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_playback_state_user_id_lesson_id_pk" PRIMARY KEY("user_id","lesson_id")
);
--> statement-breakpoint
CREATE TABLE "user_saved_ibarat" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"book_id" integer DEFAULT 0 NOT NULL,
	"book_title" text NOT NULL,
	"author" text DEFAULT '' NOT NULL,
	"volume" text DEFAULT '1' NOT NULL,
	"page" integer DEFAULT 1 NOT NULL,
	"arabic" text NOT NULL,
	"translation_id" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "academy_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ibarat_cache" (
	"cache_key" text PRIMARY KEY NOT NULL,
	"payload" jsonb NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ibarat_search_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"query_text" text NOT NULL,
	"normalized_query" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'all' NOT NULL,
	"turath_book_id" integer,
	"result_count" integer DEFAULT 0 NOT NULL,
	"source" text DEFAULT 'local' NOT NULL,
	"saved_to_notes" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_learning_events" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"event_type" text NOT NULL,
	"video_timestamp" integer DEFAULT 0 NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "programs" ADD CONSTRAINT "programs_kitab_pdf_id_kitab_pdfs_id_fk" FOREIGN KEY ("kitab_pdf_id") REFERENCES "public"."kitab_pdfs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingestion_jobs" ADD CONSTRAINT "ingestion_jobs_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingestion_jobs" ADD CONSTRAINT "ingestion_jobs_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingestion_jobs" ADD CONSTRAINT "ingestion_jobs_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_mindmaps" ADD CONSTRAINT "lesson_mindmaps_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_pdf_syncs" ADD CONSTRAINT "lesson_pdf_syncs_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_kitab_pdf_id_kitab_pdfs_id_fk" FOREIGN KEY ("kitab_pdf_id") REFERENCES "public"."kitab_pdfs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_discount_code_promo_codes_code_fk" FOREIGN KEY ("discount_code") REFERENCES "public"."promo_codes"("code") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_bookmarks" ADD CONSTRAINT "user_bookmarks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_bookmarks" ADD CONSTRAINT "user_bookmarks_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_downloaded_maps" ADD CONSTRAINT "user_downloaded_maps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_downloaded_maps" ADD CONSTRAINT "user_downloaded_maps_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_lesson_notes" ADD CONSTRAINT "user_lesson_notes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_lesson_notes" ADD CONSTRAINT "user_lesson_notes_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_playback_state" ADD CONSTRAINT "user_playback_state_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_playback_state" ADD CONSTRAINT "user_playback_state_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_saved_ibarat" ADD CONSTRAINT "user_saved_ibarat_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ibarat_search_logs" ADD CONSTRAINT "ibarat_search_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_learning_events" ADD CONSTRAINT "user_learning_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_learning_events" ADD CONSTRAINT "user_learning_events_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "kitab_pdfs_track_idx" ON "kitab_pdfs" USING btree ("track");--> statement-breakpoint
CREATE INDEX "programs_track_status_idx" ON "programs" USING btree ("curriculum_track","status_key");--> statement-breakpoint
CREATE INDEX "programs_featured_idx" ON "programs" USING btree ("featured");--> statement-breakpoint
CREATE INDEX "ingestion_jobs_created_idx" ON "ingestion_jobs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "syncs_lesson_start_idx" ON "lesson_pdf_syncs" USING btree ("lesson_id","start_sec");--> statement-breakpoint
CREATE INDEX "syncs_review_idx" ON "lesson_pdf_syncs" USING btree ("verified_by_admin","ai_confidence_score");--> statement-breakpoint
CREATE INDEX "lessons_program_seq_idx" ON "lessons" USING btree ("program_id","sequence_no");--> statement-breakpoint
CREATE INDEX "lessons_sync_status_idx" ON "lessons" USING btree ("sync_status");--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_user_program_uidx" ON "enrollments" USING btree ("user_id","program_id");--> statement-breakpoint
CREATE INDEX "enrollments_user_idx" ON "enrollments" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "orders_user_created_idx" ON "orders" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "orders_status_utm_idx" ON "orders" USING btree ("payment_status","utm_source");--> statement-breakpoint
CREATE INDEX "bookmarks_user_created_idx" ON "user_bookmarks" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "downloaded_maps_user_idx" ON "user_downloaded_maps" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "notes_user_lesson_idx" ON "user_lesson_notes" USING btree ("user_id","lesson_id");--> statement-breakpoint
CREATE INDEX "saved_ibarat_user_idx" ON "user_saved_ibarat" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "ibarat_cache_expires_idx" ON "ibarat_cache" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "ibarat_logs_created_idx" ON "ibarat_search_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "events_lesson_type_ts_idx" ON "user_learning_events" USING btree ("lesson_id","event_type","video_timestamp");