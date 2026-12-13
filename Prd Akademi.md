# Product Requirements Document (PRD): Web App Akademi Taufiqul Mubtadiin

**Versi Dokumen:** 1.0 (Master Blueprint — Web Design, Data Architecture & Smart Pipeline)  
**Nama Produk:** Akademi Taufiqul Mubtadiin (ATM) Learning & Ticketing Hub  
**Moto:** *"Menyelaraskan Iman, Islam, dan Ihsan"*  
**Sejarah Berdiri:** 1 Ramadhan 2025  
**Model Bisnis Utama:** Penjualan Kelas Turots Live via Zoom, Akses Rekaman Kajian (E-Course), & Perpustakaan Kitab Digital (PDF)  
**Kanal Komunitas:** WhatsApp Group, Instagram, Telegram  

---

## 1. Ringkasan Eksekutif & Positioning Produk

Akademi Taufiqul Mubtadiin berevolusi dari komunitas kajian berbasis WhatsApp/Zoom menjadi **platform EdTech Turots terpadu** yang menggabungkan kemudahan transaksi tiket acara (`loket.com`), struktur katalog kajian Islami yang rapi (`masjidarafahindonesia.com`), dan ruang belajar kitab kuning interaktif berbasis AI.

### Benchmark Arsitektur UX
* **Inspirasi `loket.com` (Conversion & Ticketing Engine):** Banner hero dengan *countdown* pendaftaran event aktif (*Kelas Khataman Kitab Risalah Jami'ah*), kartu kelas dengan informasi harga/kuota yang jelas, alur *checkout* cepat (maksimal 3 klik), kode promo/bundling, serta pengiriman otomatis E-Ticket & akses Zoom ke Dashboard dan WhatsApp/Email.
* **Inspirasi `masjidarafahindonesia.com` (Islamic Program Hub):** Tab filter kategori yang intuitif (`Semua`, `Live Zoom`, `Rekaman / E-Course`, `Kurikulum Ta'sis`, `Kurikulum Tatwir`, `Tematik`, `Katalog Kitab PDF`, `Arsip Berakhir`), label status transparan (*Pendaftaran Dibuka*, *Akses Selamanya*, *Sudah Khatam*), serta navigasi mobile-first (*Home, Katalog, Kelas Saya, Akun*).
* **Keunggulan Diferensiasi ATM:** Ruang belajar sinkron (Video + PDF Kitab Arab + Terjemah Otomatis + Mind Map/Tasyjir dinamis mengikuti *timestamp*) dan fitur verifikasi *ibarat* fikih/hadis terintegrasi `turath.io`.

---

## 2. Inventaris Data & Taksonomi Kurikulum

Seluruh aset ilmu akademi dipetakan ke dalam 4 kategori utama sebagai *seed data* sistem:

| Kategori / Jalur | Status Default | Daftar Kitab / Judul Kelas | Format Produk |
| :--- | :--- | :--- | :--- |
| **Event Aktif (Featured)** | Pendaftaran Dibuka | **Kelas Khataman Kitab Risalah Jami'ah** | Live Zoom + Rekaman + PDF + Mind Map |
| **Kurikulum Ta'sis (Fondasi)** | Khatam (8 Kitab) | 1. Riyadhotus - Syifaaul Maushub<br>2. Riyadhotus Shibyan<br>3. Risalah Abu Hanifah<br>4. Sullam Taufiq<br>5. Syarah Matan Waroqot<br>6. Ni'mal Qut Bi Ta'rifatil Yaqut<br>7. Adabul Bahsi Wal Munadzoroh<br>8. Bidayatul Hidayah | Rekaman Kajian (On-Demand) + Paket Bundling Ta'sis + Katalog PDF |
| **Kurikulum Tatwir (Lanjutan)** | Reguler / Series (3 Kitab) | 1. Al-Hikam<br>2. Shohih Bukhori<br>3. Tafsir Jalalain | Series Live Zoom / Rekaman Berjenjang + PDF |
| **Kelas Tematik (Aplikatif)** | On-Demand (5 Kelas) | 1. Seni Tadabur Al-Qur'an<br>2. Tadabbur Tanpa Basic Bahasa Arab<br>3. Menyikapi Perbedaan Fikih<br>4. Fikih Puasa Zahir & Batin<br>5. Langkah Belajar Fikih Pemula | Mini E-Course Rekaman + Modul PDF |

---

## 3. Sistem Desain (UI/UX & Visual Identity)

Mengusung estetika **Scholarly Dark Luxury**—perpaduan warna gelap *matte*, aksen emas klasik, dan sentuhan *deep burgundy/maroon* yang berwibawa, tenang untuk membaca kitab dalam durasi lama, serta bersih tanpa efek *neon glow* atau ornamen berlebihan.

### Palet Warna (Matte Dark-Gold & Deep Burgundy)
| Peran Warna | Nama Token | Kode HEX | Penggunaan UI |
| :--- | :--- | :--- | :--- |
| **Primary Surface** | Obsidian Matte | `#0F0E0E` | Latar utama halaman (*background*) |
| **Elevated Surface** | Charcoal Warm | `#1A1716` | Kartu katalog, sidebar, modal, panel PDF |
| **Brand Secondary** | Royal Burgundy | `#4A121D` | Banner event *featured*, badge Kurikulum Tatwir, tombol sekunder |
| **Burgundy Hover / Soft** | Velvet Maroon | `#631A28` | *Hover state* kartu unggulan & sorotan teks aktif |
| **Primary Accent** | Antique Gold | `#C8A24A` | Tombol CTA utama (*Daftar Sekarang*), ikon aktif, garis tipis (*1px border*) |
| **Gold Soft / Highlight** | Champagne Gold | `#E5C77B` | Judul sorotan, *timestamp* aktif pada Mind Map |
| **Text Primary** | Warm Ivory | `#F3EFE6` | Teks utama & teks Arab (kontras tinggi, tidak menyilaukan mata) |
| **Text Muted** | Ash Taupe | `#9E9589` | Metadata, durasi video, sub-judul, label tanggal |
| **Semantic Success** | Muted Olive | `#3D6B4F` | Status *Khatam*, pembayaran terverifikasi, progres selesai |

### Tipografi & Prinsip Tata Letak
* **UI & Teks Latin:** `Inter` atau `Plus Jakarta Sans` (bersih, modern, optimal untuk tabel data dan dashboard).
* **Display / Judul Kitab:** `Playfair Display` atau `Cinzel` (opsional khusus *hero headline* agar bernuansa klasik-akademis).
* **Teks Arab (PDF Reader & Pencari Ibarat):** `Amiri` atau `Noto Naskh Arabic` dengan `line-height: 2.0`, ukuran font dinamis (`18px–32px`), dan dukungan *harakat* yang tajam.
* **Grid & Border:** Menggunakan garis batas tipis `1px solid rgba(200, 162, 74, 0.22)` untuk pemisah antar panel (Video, PDF, Mind Map) agar fokus tetap pada materi kitab.

---

## 4. Spesifikasi Fitur Fungsional

### 4.1 Landing Page & Katalog Kitab / Kelas (Publik)
* **Hero Spotlight (Loket-style):** Menampilkan **Kelas Khataman Kitab Risalah Jami'ah** lengkap dengan *countdown* penutupan pendaftaran, jadwal Zoom, kuota tersisa, dan tombol CTA langsung ke *checkout*.
* **Trust Bar & Identitas Akademi:** Menampilkan rekam jejak sejak 1 Ramadhan 2025, jumlah kitab khatam (8 Ta'sis, 3 Tatwir, 5 Tematik), dan tautan cepat komunitas (WhatsApp Group, Instagram, Telegram).
* **Katalog Multi-Filter (MasjidArafah-style):**
  * Filter berdasarkan: **Kategori** (*Event Live, Ta'sis, Tatwir, Tematik, Perpustakaan PDF*), **Format** (*Live Zoom, Rekaman, Bundling*), dan **Status** (*Buka Pendaftaran, Akses Selamanya, Khatam*).
  * **Katalog Kitab & PDF:** Halaman khusus berisi daftar kitab yang dipelajari lengkap dengan *cover*, nama muallif (pengarang), sinopsis singkat, tombol *Preview PDF*, tombol *Unduh PDF* (gratis/khusus peserta terdaftar), dan tautan langsung ke kelas kajiannya.
* **Alur Checkout & Payment Gateway:** Dukungan QRIS, Virtual Account, E-Wallet (integrasi Midtrans/Xendit/Mayar), kode voucher, dan opsi *Bundling* (misal: *Paket Lengkap 8 Kitab Ta'sis*). Setelah bayar berhasil, akses kelas & tautan Zoom langsung terbuka otomatis di Dashboard.

### 4.2 Interactive Study Workspace (Video + PDF Reader + Terjemah Otomatis)
Tampilan *split-screen* responsif (3 panel yang dapat diubah ukurannya / *resizable* di desktop, dan sistem *tab switch* di mobile):

1. **Panel Video Rekaman Kajian:**
   * *Adaptive streaming* (HLS) dengan kontrol kecepatan (`0.75x – 2x`), penanda bab (*chapter markers*), *picture-in-picture*, dan penyimpanan posisi tonton terakhir (*resume playback*).
   * Proteksi video (*signed URL / domain-restricted embed*) agar rekaman berbayar tidak mudah dibagikan secara ilegal.
2. **Panel PDF Reader Sinkron + Terjemah Otomatis Teks Arab:**
   * **Auto-Sync Halaman:** Ketika video diputar dan memasuki *timestamp* tertentu (misal `14:20`), PDF Reader otomatis berpindah ke halaman terkait dan menyorot paragraf (*highlight box* emas tipis) yang sedang dijelaskan ustadz. Pengguna bisa mematikan mode *Auto-Follow* jika ingin membaca halaman lain secara bebas.
   * **Terjemah Otomatis Teks Arab (3 Mode):**
     * *Click/Select-to-Translate:* Blok atau klik kalimat Arab di PDF untuk memunculkan *popover* terjemah Bahasa Indonesia + makna mufradat (kosakata kunci) secara instan.
     * *Side-by-Side / Toggle Layer:* Menampilkan kolom teks Arab (hasil ekstraksi OCR/Text-layer PDF) berdampingan dengan terjemah otomatis Bahasa Indonesia per paragraf.
     * *Cache Terjemahan:* Hasil terjemahan per kitab/halaman disimpan di database agar cepat, hemat biaya API, dan bisa dikoreksi oleh Admin/Ustadz untuk akurasi istilah fikih/tauhid/tasawuf.

### 4.3 Automated Timestamped Mind Map (Tasyjir Interaktif)
Panel khusus yang memvisualisasikan struktur materi kitab secara dinamis mengikuti progres video kajian:

* **Sinkronisasi Dua Arah (*Bi-Directional Sync*):**
  * Saat video berjalan, *node* (cabang) Mind Map yang sedang dibahas otomatis menyala (*active focus*) dan kamera kanvas melakukan *auto-pan/zoom* halus ke cabang tersebut.
  * Sebaliknya, jika santri mengklik salah satu *node* di Mind Map (misal: *"Syarat Sah Shalat — 23:15"*), video langsung melompat ke menit `23:15` dan PDF melompat ke halaman terkait.
* **Minimal 5 Gaya Layout (*Layout Presets*):**
  1. **Tasyjir Klasik (`tasyjir_classic`):** Pohon vertikal atas-ke-bawah (`Dagre TB`), gaya bagan kitab kuning tradisional.
  2. **Horizontal Mind Map (`horizontal_rtl`):** Cabang memanjang dari kanan-ke-kiri (`Dagre RL`), optimal untuk layar lebar & teks Arab dominan.
  3. **Radial Hub (`radial_hub`):** Topik utama di tengah dengan sub-bab menyebar melingkar (cocok untuk kelas Tematik & Tadabbur).
  4. **Sequential Timeline (`timeline_flow`):** Alur bertahap bernomor (`1 -> 2 -> 3`) (ideal untuk *Langkah Belajar Fikih Pemula* atau *Adabul Bahsi*).
  5. **Structured Matrix (`structured_matrix`):** Tampilan kartu hierarkis modern (*accordion/grid cards*) yang paling nyaman dibaca di layar ponsel.
* **Minimal 5 Tema Warna (*Color Palettes*):**
  1. **Obsidian Gold (`obsidian_gold` — Default):** BG `#0F0E0E`, Card `#1A1716`, Line/Active `#C8A24A`, Text `#F3EFE6`.
  2. **Royal Burgundy (`royal_burgundy`):** BG `#22090F`, Card `#3A1019`, Line/Active `#E5C77B`, Text `#F7F1E8`.
  3. **Klasik Kitab (`parchment_kitab`):** BG `#F6EEDB`, Card `#EDE1C6`, Line `#8C6A2F`, Text `#2C1E14` (ramah cetak).
  4. **Midnight Emerald (`midnight_emerald`):** BG `#0B1F1A`, Card `#122E27`, Line `#C8A24A`, Text `#EAF2EE`.
  5. **Clean Print (`clean_print`):** BG `#FFFFFF`, Card `#F8F7F4`, Line `#333333`, Active `#9A7422`, Text `#141414` (hemat tinta).
* **Fitur Ekspor / Download:**
  * Unduh Mind Map sesuai gaya & warna yang sedang dipilih dalam format **PNG (Resolusi Tinggi 2x/3x)**, **SVG (Vektor)**, dan **PDF (Siap Cetak A4/A3)** dengan *watermark* halus logo & moto Akademi Taufiqul Mubtadiin.

### 4.4 Pencari Ibarat Fikih & Hadis (Integrasi `turath.io`)
Fitur verifikasi referensi primer agar peserta maupun ustadz dapat mengecek asal *ibarat* langsung dari ribuan kitab klasik tanpa meninggalkan aplikasi:

* **Arsitektur Integrasi:**
  * Terhubung ke **Public API `turath.io`** (berisi 8.600+ kitab turats berbasis *al-Maktaba al-Shamela* lintas bidang Fikih, Hadis, Tafsir, Aqidah, Usul, dan Tasawuf) melalui *backend proxy* dengan mekanisme *caching* Redis (TTL 7 hari).
  * Dilengkapi *fallback* indeks lokal (Meilisearch / PostgreSQL Arabic full-text search) untuk kitab-kitab inti yang sering dirujuk akademi (Syafi'iyah, Risalah Jami'ah, Sullam Taufiq, Bukhori, Jalalain, Al-Hikam) agar pencarian tetap berjalan meski API eksternal *timeout* (`> 2000 ms`).
* **Kemampuan Pencarian:**
  * **Pencarian Teks Arab (*Diacritics-Tolerant*):** Fungsi *Arabic Normalizer* menghapus harakat (`\u064B-\u065F`), menyamakan bentuk Alif (`أ إ آ` $\rightarrow$ `ا`), Ya/Alif Maqsurah (`ى` $\rightarrow$ `ي`), dan Ta Marbutah (`ة` $\rightarrow$ `ه`).
  * **Transliterasi & Kata Kunci Indonesia:** Pengguna tanpa keyboard Arab bisa mengetik kata kunci Latin/Indonesia (misal: *"niat wudhu"* atau *"al-umuru bi maqasidiha"*) yang otomatis dipetakan ke kata kunci Arab.
  * **Filter Bidang Ilmu:** Fikih (4 Mazhab), Hadis (Kutubus Sittah), Tafsir, Aqidah, Tasawuf, Ushul Fikih.
* **Tampilan Hasil & Aksi:**
  * Menampilkan kutipan teks Arab (*snippet*), **Nama Kitab**, **Nama Pengarang**, **Jilid/Halaman**, serta tombol **"Buka Sumber Asli di Turath.io"** (`https://app.turath.io/book/{book_id}?page={page}`).
  * Tombol **"Terjemahkan Ibarat"**, **"Salin Sitasi Rapi"**, dan **"Simpan ke Catatan Saya"**.
  * Dapat diakses sebagai halaman mandiri maupun *drawer* samping di dalam PDF Reader (blok teks Arab $\rightarrow$ *"Cek Ibarat di Turath"*).

### 4.5 Autentikasi & User Dashboard (Santri / Peserta)
* **Login & Registrasi:** Email + Password, Google OAuth (1 klik), dan verifikasi nomor WhatsApp (untuk pengingat jadwal Zoom & akses grup WA).
* **Modul Dashboard Peserta:**
  * **Ringkasan Belajar:** Progres persentase per kurikulum (Ta'sis, Tatwir, Tematik), lencana khatam kitab, dan kartu *"Lanjutkan Menonton"*.
  * **Jadwal Live Zoom Mendatang:** Countdown sesi berikutnya (misal: *Risalah Jami'ah — Pertemuan 1*), tombol **"Masuk Zoom"** (aktif 15 menit sebelum mulai), dan tombol gabung grup WA/Telegram kelas.
  * **Kelas & Rekaman Saya:** Daftar semua kelas yang sudah dibeli/diikuti beserta status akses.
  * **Pustaka Tersimpan:** Bookmark halaman PDF, hasil pencarian *ibarat* yang disimpan, dan riwayat Mind Map yang diunduh.
  * **Sertifikat & Transaksi:** Unduh E-Sertifikat Khataman Kitab dan riwayat invoice pembelian.

### 4.6 Admin CMS & Smart Video-to-PDF-MindMap Pipeline
Panel kendali terpusat bagi pengelola Akademi Taufiqul Mubtadiin:

#### A. Alur Kerja Upload Video Otomatis (*Smart Ingestion Pipeline*)
1. **Upload & Transcoding:** Video diunggah ke *object storage* (Cloudflare Stream / Mux) dan diproses ke multi-resolusi HLS (`360p–1080p`).
2. **PDF Parsing & Arabic OCR:** Ekstraksi teks Arab + nomor halaman + koordinat *bounding box* per paragraf (PyMuPDF / Arabic OCR).
3. **Speech-to-Text (Bilingual ID-AR) & Timestamping:** Transkripsi audio campuran Bahasa Indonesia dan kutipan Bahasa Arab (*code-switching*) ber-*timestamp* akurat.
4. **Auto-Alignment (Video $\leftrightarrow$ PDF):** AI mencocokkan penjelasan ustadz dengan paragraf PDF: `[Timestamp Mulai - Selesai]` $\rightarrow$ `[Halaman PDF & Koordinat Paragraf]`.
5. **Auto-Generate Mind Map JSON:** AI menyusun struktur JSON hierarkis (Topik Utama $\rightarrow$ Sub-bab $\rightarrow$ Poin Detail + `timestamp_sec` + `pdf_page`).
6. **Review & Publish Studio (Human-in-the-Loop):** Pratinjau Video + PDF + Mind Map dalam satu layar. Baris dengan skor keyakinan AI `< 0.75` diberi penanda kuning untuk diperiksa Admin, lalu klik **Publish**.

#### B. Modul CMS Lengkap
* **Manajemen Kurikulum & Produk:** CRUD untuk Kurikulum Ta'sis, Tatwir, Tematik, dan Event Live (harga, promo, kuota, jadwal Zoom, *bundle*).
* **Manajemen Katalog PDF:** Upload PDF kitab, metadata pengarang, status akses (Publik Gratis vs. Khusus Peserta Kelas).
* **Manajemen Peserta & Transaksi:** Daftar peserta, verifikasi pembayaran manual, *grant/revoke* akses, ekspor CSV/Excel, dan pengingat Zoom via WA/Email.
* **Manajemen Komunitas & Pengumuman:** Atur tautan aktif WA, IG, Telegram, serta banner pengumuman dashboard.

---

## 5. Blueprint Wireframe Antarmuka (UI/UX)

### 5.1 Landing Page & Katalog Hybrid (`loket.com` $\times$ `masjidarafahindonesia.com`)

```text
+----------------------------------------------------------------------------------+
| [LOGO ATM]   Katalog Kelas   Kitab PDF   Pencari Ibarat   Komunitas   [Masuk]    |
+----------------------------------------------------------------------------------+
| HERO SPOTLIGHT (Latar: Royal Burgundy #4A121D + Border Emas Tipis 1px)           |
| [BADGE: PENDAFTARAN DIBUKA • LIVE ZOOM]                   +--------------------+ |
| Kelas Khataman Kitab Risalah Jami'ah                      | Poster / Cover     | |
| "Menyelaraskan Iman, Islam, dan Ihsan"                    | Kitab Risalah      | |
|                                                           | Jami'ah (4:5)      | |
| Berakhir dalam: [ 04 Hari : 12 Jam : 35 Mnt ]             | Kuota: 142/200     | |
| [ Daftar Sekarang — Rp XX.000 ]  [ Lihat Silabus ]        +--------------------+ |
+----------------------------------------------------------------------------------+
| TRUST BAR: Berdiri sejak 1 Ramadhan 2025 | 8 Kitab Ta'sis | 3 Tatwir | 5 Tematik |
+----------------------------------------------------------------------------------+
| FILTER BAR (Sticky - Gaya MasjidArafah)                                          |
| [Semua] [Live Zoom] [Ta'sis (8)] [Tatwir (3)] [Tematik (5)] [Katalog PDF]        |
| Search: [ Cari kitab, misal: Sullam Taufiq / Al-Hikam... ]   Urutkan: [Terbaru v]|
+----------------------------------------------------------------------------------+
| GRID KATALOG (3 Kolom Desktop / 1 Kolom Mobile - Gaya Kartu Loket)               |
| +----------------------+  +----------------------+  +----------------------+     |
| | [Thumb + Status Tag] |  | [Thumb + Status Tag] |  | [Thumb + Status Tag] |     |
| | TA'SIS • KHATAM      |  | TATWIR • SERIES      |  | TEMATIK • REKAMAN    |     |
| | Sullam Taufiq        |  | Al-Hikam             |  | Langkah Belajar      |     |
| | 12 Sesi • PDF+MindMap|  | Live Zoom + Rekaman  |  | Fikih Pemula         |     |
| | Rp XX.000  [Detail]  |  | Rp XX.000  [Daftar]  |  | Rp XX.000  [Detail]  |     |
| +----------------------+  +----------------------+  +----------------------+     |
+----------------------------------------------------------------------------------+
| FOOTER: Tautan Komunitas [WhatsApp Group] [Instagram] [Telegram]                 |
+----------------------------------------------------------------------------------+
```

### 5.2 Interactive Study Workspace (3 Panel Sinkron)

```text
+----------------------------------------------------------------------------------+
| <- Dashboard | Risalah Jami'ah — Sesi 01: Pokok Iman & Islam | [Cek Ibarat] [WA] |
+------------------------------------+---------------------------------------------+
| PANEL 1: VIDEO REKAMAN (HLS)       | PANEL 3: PDF READER + TERJEMAH OTOMATIS     |
| +--------------------------------+ | [Hal 4/28] [Auto-Sync: ON] [Terjemah: Split]|
| |                                | | [A- / A+] [Mode: Arab | Arab+ID] [Bookmark] |
| |        [ VIDEO PLAYER ]        | +---------------------------------------------+
| |      00:14:22 / 01:12:05       | |  (Teks Arab - Noto Naskh Arabic, RTL)       |
| +--------------------------------+ |  +---------------------------------------+  |
| [0.75x|1x|1.5x] [Bab: Rukun Islam] |  | [HIGHLIGHT AKTIF - BORDER EMAS 1PX]   |  |
|------------------------------------+  |  فصل: أركان الإسلام خمسة، شهادة أن لا |  |
| PANEL 2: AUTOMATED MIND MAP        |  |  إله إلا الله وأن محمداً رسول الله... |  |
| Gaya : [Tasyjir v] (5 Opsi)        |  +---------------------------------------+  |
| Warna: [Obsidian Gold v] (5 Opsi)  |  Terjemah Otomatis (ID):                    |
| Aksi : [Zoom] [Download PNG/PDF]   |  "Pasal: Rukun Islam ada lima: bersaksi     |
| +--------------------------------+ |  tiada tuhan selain Allah dan Muhammad..."  |
| |     [Risalah Jami'ah]          | |                                             |
| |        /         \             | |  [Blok Teks Popover]:                       |
| |  [Iman 04:10]  *[Islam 14:15]* | |  [Terjemahkan] [Cek Ibarat di Turath.io]    |
| |                 /       \      | |                                             |
| |           [Syahadat] [Shalat]  | |                                             |
| +--------------------------------+ +---------------------------------------------+
```

---

## 6. Spesifikasi Teknis: Skema JSON & Prompt AI Pipeline

### 6.1 Skema JSON Master Sinkronisasi (`LessonSyncPayload`)
Satu objek JSON terstandar mengendalikan Video Player, PDF Reader, Terjemah Otomatis, dan Mind Map secara bersamaan dengan latensi lokal `< 50 ms`:

```json
{
  "lesson_id": "lsn_risalah_jamiah_01",
  "program_slug": "khataman-risalah-jamiah",
  "video": {
    "hls_url": "https://stream.akademitm.id/lsn_risalah_jamiah_01/manifest.m3u8",
    "duration_sec": 4325
  },
  "pdf": {
    "kitab_id": "ktb_risalah_jamiah",
    "file_url": "https://cdn.akademitm.id/pdfs/risalah-jamiah-matan.pdf",
    "total_pages": 28
  },
  "sync_segments": [
    {
      "segment_id": "seg_001",
      "start_sec": 250,
      "end_sec": 854,
      "pdf_page": 3,
      "highlight_bbox": { "x": 0.12, "y": 0.24, "w": 0.76, "h": 0.14 },
      "arabic_text": "أَرْكَانُ الْإِيمَانِ سِتَّةٌ: أَنْ تُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الْآخِرِ وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ.",
      "translation_id": "Rukun iman ada enam: engkau beriman kepada Allah, para malaikat-Nya, kitab-kitab-Nya, para rasul-Nya, hari akhir, serta takdir baik maupun buruknya.",
      "ai_confidence": 0.96,
      "verified_by_admin": true
    },
    {
      "segment_id": "seg_002",
      "start_sec": 855,
      "end_sec": 1410,
      "pdf_page": 4,
      "highlight_bbox": { "x": 0.12, "y": 0.18, "w": 0.76, "h": 0.16 },
      "arabic_text": "فَصْلٌ: أَرْكَانُ الْإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ...",
      "translation_id": "Pasal: Rukun Islam ada lima: bersaksi bahwa tiada tuhan selain Allah dan bahwa Muhammad adalah utusan Allah...",
      "ai_confidence": 0.94,
      "verified_by_admin": true
    }
  ],
  "mindmap": {
    "default_style": "tasyjir_classic",
    "default_palette": "obsidian_gold",
    "root": {
      "id": "node_root",
      "label_id": "Pokok Agama (Risalah Jami'ah)",
      "label_ar": "أصول الدين",
      "timestamp_sec": 0,
      "pdf_page": 1,
      "children": [
        {
          "id": "node_iman",
          "label_id": "Rukun Iman (6 Perkara)",
          "label_ar": "أركان الإيمان",
          "timestamp_sec": 250,
          "pdf_page": 3,
          "children": []
        },
        {
          "id": "node_islam",
          "label_id": "Rukun Islam (5 Perkara)",
          "label_ar": "أركان الإسلام",
          "timestamp_sec": 855,
          "pdf_page": 4,
          "children": []
        }
      ]
    }
  }
}
```

### 6.2 Blueprint Prompt Sistem (AI Alignment & Mind Map Generator)

```text
Peran: Anda adalah editor kitab turots dan arsitek kurikulum digital.
Input:
1. `pdf_paragraphs`: Daftar paragraf teks Arab beserta `page_number` dan `paragraph_id`.
2. `transcript_chunks`: Transkrip audio kajian berbahasa Indonesia-Arab beserta `start_sec` dan `end_sec`.

Tugas:
1. Cocokkan setiap segmen penjelasan ustadz di `transcript_chunks` dengan `paragraph_id` yang sedang dibaca/disyarah pada `pdf_paragraphs` (abaikan variasi harakat).
2. Hasilkan `translation_id` yang akurat secara istilah fikih/aqidah/tasawuf untuk setiap `arabic_text`.
3. Susun struktur pohon `mindmap` maksimal 4 tingkat kedalaman (Root -> Bab -> Sub-bab -> Poin) dengan `label_id` (maks 6 kata), `label_ar`, `timestamp_sec`, dan `pdf_page`.
4. Berikan nilai `ai_confidence` (0.0 - 1.0). Tandai < 0.75 jika ustadz menjelaskan syarah lepas di luar matan.
5. Keluarkan HANYA valid JSON sesuai skema `LessonSyncPayload`.
```

---

## 7. Arsitektur Data & Kerangka Analitik (Perspektif Data Analyst)

### 7.1 Skema Entitas Database Utama (PostgreSQL)
* `users` (`id`, `name`, `email`, `whatsapp`, `role`, `created_at`, `utm_source`)
* `programs` (`id`, `title`, `slug`, `curriculum_track`, `type`, `status`, `price`, `zoom_link`, `kitab_pdf_id`)
* `kitab_pdfs` (`id`, `title`, `author`, `file_url`, `total_pages`, `ocr_status`, `is_public`, `translations_json`)
* `lessons` (`id`, `program_id`, `sequence_no`, `title`, `video_hls_url`, `duration_sec`, `sync_status`)
* `lesson_pdf_syncs` (`id`, `lesson_id`, `start_sec`, `end_sec`, `pdf_page`, `highlight_coords_json`, `ai_confidence_score`)
* `lesson_mindmaps` (`id`, `lesson_id`, `structure_json`, `default_style`, `default_palette`, `is_reviewed_by_admin`)
* `orders` & `enrollments` (`id`, `user_id`, `program_id`, `amount`, `discount_code`, `payment_status`, `paid_at`, `access_expires_at`)
* `user_learning_events` (`id`, `user_id`, `lesson_id`, `event_type`, `video_timestamp`, `metadata_json`, `created_at`)
* `ibarat_search_logs` (`id`, `user_id`, `query_text`, `turath_book_id`, `saved_to_notes`, `created_at`)

### 7.2 KPI Dashboard & Funnel Analitik

| Lapisan Analitik | Metrik Kunci (KPI) | Tujuan & Aksi Bisnis |
| :--- | :--- | :--- |
| **1. Akuisisi & Konversi (Loket Funnel)** | *Visit-to-Checkout Rate*, *Checkout-to-Paid Conversion*, *Revenue per Kanal* (WA vs IG vs Telegram), *Bundle Attachment Rate* | Mengukur efektivitas promosi *Kelas Khataman Risalah Jami'ah* dan kanal komunitas paling menguntungkan. |
| **2. Retensi & Tangga Kurikulum (*Cohort*)** | *Ta'sis-to-Tatwir Upgrade Rate*, *Tematik-to-Ta'sis Conversion*, *Customer Lifetime Value (LTV)* | Memastikan alur kurikulum berjalan sehat dan memicu penawaran *upsell* otomatis saat kitab khatam. |
| **3. Keterlibatan Belajar (*Engagement*)** | *Video Completion Rate*, *Drop-off Timestamp Heatmap*, *PDF Auto-Translate Usage*, *Mind Map Download Rate*, *Top Searched Ibarat* | Menemukan bagian kitab paling sulit dipahami santri untuk bahan Q&A Zoom atau ide kelas Tematik baru. |

### 7.3 Query Analitik & Rumus Friction Score

**SQL Cohort Kenaikan Jenjang (Ta'sis $\rightarrow$ Tatwir):**
```sql
WITH tasis_alumni AS (
  SELECT DISTINCT e.user_id, MIN(e.paid_at) AS first_tasis_date
  FROM enrollments e
  JOIN programs p ON p.id = e.program_id
  WHERE p.curriculum_track = 'tasis' AND e.payment_status = 'paid'
  GROUP BY e.user_id
),
tatwir_upgraders AS (
  SELECT DISTINCT e.user_id
  FROM enrollments e
  JOIN programs p ON p.id = e.program_id
  WHERE p.curriculum_track = 'tatwir' AND e.payment_status = 'paid'
)
SELECT
  DATE_TRUNC('month', t.first_tasis_date) AS cohort_month,
  COUNT(t.user_id) AS total_tasis_students,
  COUNT(u.user_id) AS upgraded_to_tatwir,
  ROUND(COUNT(u.user_id)::NUMERIC / NULLIF(COUNT(t.user_id), 0) * 100, 1) AS upgrade_rate_pct
FROM tasis_alumni t
LEFT JOIN tatwir_upgraders u ON u.user_id = t.user_id
GROUP BY 1
ORDER BY 1 DESC;
```

**Rumus Friction Score per Timestamp (Heatmap Kesulitan Kitab):**
$$\text{Friction Score} = (0.4 \times \text{Rewind Count}) + (0.35 \times \text{Translate Clicks}) + (0.25 \times \text{Turath Lookups})$$

---

## 8. Rekomendasi Stack Teknologi

* **Frontend & Web App:** Next.js (App Router) + TypeScript + Tailwind CSS.
* **PDF Reader:** `PDF.js` (custom canvas + Arabic text layer untuk seleksi & terjemah).
* **Mind Map Interaktif & Export:** `React Flow` / `D3.js` + `html-to-image` / `jsPDF`.
* **Backend & Database:** PostgreSQL (Supabase / Neon) + Redis (cache API `turath.io` & antrean job BullMQ/Inngest).
* **Video Hosting & AI Pipeline:** Cloudflare Stream / Mux (HLS) + Whisper Large-v3 / Gemini Multimodal API.
* **Pembayaran & Notifikasi:** Midtrans / Xendit (QRIS & VA) + WhatsApp Webhook (Fonnte / Wablas / WA Cloud API).

---

## 9. Roadmap Implementasi & Kriteria Keberhasilan

### Roadmap Bertahap
* **Fase 1 — MVP Launch (Minggu 1–5):** Landing page Dark-Gold-Burgundy (*Hero Spotlight Risalah Jami'ah*), katalog multi-filter, checkout otomatis, Login/Dashboard, Admin CMS dasar, serta Ruang Belajar v1 (Video + PDF Reader + Terjemah Otomatis).
* **Fase 2 — Smart Learning & Ibarat Engine (Minggu 6–10):** Smart Video Upload Pipeline (auto-sync + auto-mindmap + Review Studio), Interactive Mind Map (5 gaya, 5 warna, ekspor PNG/SVG/PDF), dan Pencari Ibarat terintegrasi `turath.io`.
* **Fase 3 — Data Intelligence & Growth Automation (Minggu 11–14):** Admin Analytics Dashboard penuh, E-Sertifikat Khataman otomatis, pengingat Zoom via WhatsApp, dan sistem referral komunitas.

### Acceptance Criteria (Rilis Awal)
1. Peserta baru dapat mendaftar *Kelas Khataman Kitab Risalah Jami'ah* hingga mendapat akses Dashboard/Zoom dalam waktu **$< 2$ menit**.
2. Sinkronisasi halaman PDF dan sorotan *node* Mind Map saat video diputar memiliki latensi **$< 1$ detik**, serta hasil unduhan Mind Map bersih tanpa *clipping* teks Arab.
3. Pencarian *ibarat* Arab maupun kata kunci Latin mengembalikan referensi + tautan sumber dalam **$< 2,5$ detik**.
4. Admin mengunggah 1 video kajian (60–90 menit) + PDF dan menerima draf sinkronisasi serta Mind Map otomatis dalam **$< 10$ menit**.