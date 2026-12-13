/* Akademi Taufiqul Mubtadiin — Master Seed Data & Local State Store
   Single source of truth for Katalog, Kitab PDF, Study Workspace (LessonSyncPayload),
   Pencari Ibarat (turath.io + local fallback), Dashboard Santri, and Admin CMS. */

/* ==========================================================================
   KONFIGURASI LINK CHECKOUT PEMBAYARAN EKSTERNAL (Ganti 1x di sini)
   Cocok untuk Mayar, Scalev, Lynk.id, Loket.com, Midtrans Payment Link, atau WA.
   ========================================================================== */
export const EXTERNAL_CHECKOUT_LINKS = {
  risalahJamiah: 'https://lynk.id/taufiqulmubtadiin/v452m4xv4l40/checkout',
  bundlingTasis: 'https://checkout.akademitm.example/bundling-tasis',
  konsultasiWa: 'https://wa.me/6282342903422?text=Assalamu%27alaikum%20Admin%20Akademi%20TM%2C%20saya%20ingin%20bertanya%20tentang%20Kelas%20Khataman%20Risalah%20Jami%27ah'
};

export const ACADEMY_META = {
  name: 'Akademi Taufiqul Mubtadiin',
  shortName: 'Akademi Taufiqul Mubtadiin',
  motto: 'Menyelaraskan Iman, Islam, dan Ihsan',
  founded: '1 Ramadhan 2025',
  community: {
    whatsapp: 'https://chat.whatsapp.com/',
    instagram: 'https://instagram.com/',
    telegram: 'https://t.me/'
  },
  featuredEvent: {
    id: 'prg_risalah_jamiah',
    slug: 'khataman-risalah-jamiah',
    title: "Kelas Khataman Kitab Risalah Jami'ah",
    subtitle: "Kajian tuntas pokok-pokok iman, Islam, dan ihsan karya Al-Habib Ahmad bin Zain Al-Habsyi.",
    author: "Al-Habib Ahmad bin Zain Al-Habsyi",
    track: 'live',
    trackLabel: 'Event Aktif',
    format: 'Live Zoom + Rekaman + PDF + Mind Map',
    status: 'Pendaftaran Dibuka',
    statusKey: 'open',
    seatsFilled: 142,
    seatsTotal: 200,
    price: 49000,
    originalPrice: 70000,
    sessions: 10,
    schedule: '1 – 10 Ramadhan (9 – 19 Februari 2027) · Setiap Hari 15.40 – 17.00 WIB',
    teacher: 'Ust. Muhammad Setyo Nugroho, Lc., M.H.',
    teacherTitle: 'Pengasuh Akademi Taufiqul Mubtadiin',
    teacherPhoto: 'shared/ustadz-setyo-nugroho.webp',
    zoomUrl: 'https://zoom.us/j/98421034561',
    // 4 days, 12 hours, 35 minutes from first load
    closesInSec: (4 * 86400) + (12 * 3600) + (35 * 60),
    lessonId: 'lsn_risalah_jamiah_01',
    pdfId: 'ktb_risalah_jamiah'
  }
};

export const PROGRAMS = [
  {
    id: 'prg_risalah_jamiah',
    slug: 'khataman-risalah-jamiah',
    title: "Kelas Khataman Kitab Risalah Jami'ah",
    arabicTitle: 'الرسالة الجامعة والتذكرة النافعة',
    coverImage: 'shared/kitab-covers/khataman-risalah-jamiah.png',
    flyerNo: '01',
    flyerLayout: 'sanctuary-hero',
    editionTag: 'EDISI KHATAMAN · LIVE ZOOM',
    motif: 'mihrab',
    schedule: '1 – 10 Ramadhan (9 – 19 Februari 2027) · Setiap Hari 15.40 – 17.00 WIB',
    author: "Al-Habib Ahmad bin Zain Al-Habsyi",
    teacher: 'Ust. Muhammad Setyo Nugroho, Lc., M.H.',
    teacherTitle: 'Pengasuh Akademi Taufiqul Mubtadiin',
    teacherPhoto: 'shared/ustadz-setyo-nugroho.webp',
    track: 'live',
    trackLabel: 'Live Zoom',
    format: 'Live Zoom',
    formatDetail: '10 Sesi Live Zoom · Rekaman · PDF · Mind Map',
    status: 'Pendaftaran Dibuka',
    statusKey: 'open',
    price: 49000,
    originalPrice: 70000,
    sessions: 10,
    quota: '142 / 200 kursi',
    featured: true,
    lessonId: 'lsn_risalah_jamiah_01',
    pdfId: 'ktb_risalah_jamiah',
    synopsis: "Khataman tuntas matan Risalah Jami'ah yang menghimpun asas aqidah Ahlussunnah, rukun fikih ibadah, serta penyucian hati."
  },
  // Kurikulum Ta'sis (8 Kitab)
  {
    id: 'prg_riyadhotus_syifa',
    slug: 'riyadhotus-syifaaul-maushub',
    title: 'Riyadhotus - Syifaaul Maushub',
    arabicTitle: 'رياضة الشفاء الموصوب',
    coverImage: 'shared/kitab-covers/riyadhotus-syifaaul-maushub.png',
    flyerNo: '02',
    flyerLayout: 'editorial-split',
    editionTag: "KURIKULUM TA'SIS · 01/08",
    motif: 'octagram',
    author: 'Syaikh Muhammad Nawawi Al-Bantani',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '10 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 49000,
    sessions: 10,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_riyadhotus_syifa',
    synopsis: 'Pengantar latihan jiwa dan adab dasar penuntut ilmu sebelum memasuki kitab-kitab cabang syariat.'
  },
  {
    id: 'prg_riyadhotus_shibyan',
    slug: 'riyadhotus-shibyan',
    title: 'Riyadhotus Shibyan',
    arabicTitle: 'رياضة الصبيان',
    coverImage: 'shared/kitab-covers/riyadhotus-shibyan.png',
    flyerNo: '03',
    flyerLayout: 'arch-pedestal',
    editionTag: "KURIKULUM TA'SIS · 02/08",
    motif: 'octagram',
    author: 'Ulama Nusantara Klasik',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '8 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 45000,
    sessions: 8,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_riyadhotus_shibyan',
    synopsis: 'Pembinaan dasar aqidah, tata cara bersuci, dan shalat untuk membangun fondasi ibadah harian yang tertib.'
  },
  {
    id: 'prg_risalah_abu_hanifah',
    slug: 'risalah-abu-hanifah',
    title: 'Risalah Abu Hanifah',
    arabicTitle: 'رسالة الإمام أبي حنيفة',
    coverImage: 'shared/kitab-covers/risalah-abu-hanifah.png',
    flyerNo: '04',
    flyerLayout: 'arch-pedestal',
    editionTag: "KURIKULUM TA'SIS · 03/08",
    motif: 'octagram',
    author: 'Imam Abu Hanifah An-Nu\'man',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '6 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 49000,
    sessions: 6,
    lessonId: 'lsn_risalah_jamiah_01',
    pdfId: 'ktb_risalah_abu_hanifah',
    synopsis: 'Wasiat dan pokok-pokok keyakinan Ahlussunnah wal Jamaah dari Imam Abu Hanifah dalam menghadapi perselisihan kalam.'
  },
  {
    id: 'prg_sullam_taufiq',
    slug: 'sullam-taufiq',
    title: 'Sullam Taufiq',
    arabicTitle: 'سُلَّم التوفيق إلى محبة الله',
    coverImage: 'shared/kitab-covers/sullam-taufiq.png',
    flyerNo: '05',
    flyerLayout: 'editorial-split',
    editionTag: "KURIKULUM TA'SIS · 04/08",
    motif: 'octagram',
    author: 'Sayyid Abdullah bin Husain bin Thahir',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '12 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 59000,
    sessions: 12,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_sullam_taufiq',
    synopsis: 'Ringkasan fardhu ain lengkap: aqidah, thaharah, shalat, zakat, puasa, muamalah, hingga daftar maksiat hati dan anggota badan.'
  },
  {
    id: 'prg_matan_waroqot',
    slug: 'syarah-matan-waroqot',
    title: 'Syarah Matan Waroqot',
    arabicTitle: 'شرح متن الورقات في أصول الفقه',
    coverImage: 'shared/kitab-covers/syarah-matan-waroqot.png',
    flyerNo: '06',
    flyerLayout: 'arch-pedestal',
    editionTag: "KURIKULUM TA'SIS · 05/08",
    motif: 'octagram',
    author: 'Imam Al-Haramain Al-Juwaini',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '11 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 59000,
    sessions: 11,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_matan_waroqot',
    synopsis: 'Kaidah dasar ushul fikih: hukum taklifi, amr dan nahi, amm dan khash, ijma, qiyas, hingga syarat ijtihad.'
  },
  {
    id: 'prg_nimal_qut',
    slug: 'nimal-qut-bi-tarifatil-yaqut',
    title: "Ni'mal Qut Bi Ta'rifatil Yaqut",
    arabicTitle: 'نعم القوت بتعريفات الياقوت',
    coverImage: 'shared/kitab-covers/nimal-qut-bi-tarifatil-yaqut.png',
    flyerNo: '07',
    flyerLayout: 'editorial-split',
    editionTag: "KURIKULUM TA'SIS · 06/08",
    motif: 'octagram',
    author: 'Sayyid Ahmad bin Umar Asy-Syathiri',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '9 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 55000,
    sessions: 9,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_nimal_qut',
    synopsis: 'Definisi presisi istilah-istilah fikih Mazhab Syafi\'i untuk memudahkan pembacaan kitab-kitab mu\'tamad.'
  },
  {
    id: 'prg_adabul_bahsi',
    slug: 'adabul-bahsi-wal-munadzoroh',
    title: 'Adabul Bahsi Wal Munadzoroh',
    arabicTitle: 'آداب البحث والمناظرة',
    coverImage: 'shared/kitab-covers/adabul-bahsi-wal-munadzoroh.png',
    flyerNo: '08',
    flyerLayout: 'arch-pedestal',
    editionTag: "KURIKULUM TA'SIS · 07/08",
    motif: 'octagram',
    author: 'Syaikh Muhammad Al-Amin Asy-Syinqithi',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '7 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 55000,
    sessions: 7,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_adabul_bahsi',
    synopsis: 'Metodologi diskusi ilmiah, cara menguji dalil, man\'u, naqdh, dan mu\'aradhah secara adil dalam tradisi ulama.'
  },
  {
    id: 'prg_bidayatul_hidayah',
    slug: 'bidayatul-hidayah',
    title: 'Bidayatul Hidayah',
    arabicTitle: 'بداية الهداية',
    coverImage: 'shared/kitab-covers/bidayatul-hidayah.png',
    flyerNo: '09',
    flyerLayout: 'editorial-split',
    editionTag: "KURIKULUM TA'SIS · 08/08",
    motif: 'octagram',
    author: 'Hujjatul Islam Imam Al-Ghazali',
    track: 'tasis',
    trackLabel: "Ta'sis",
    format: 'Rekaman',
    formatDetail: '14 Sesi Rekaman · PDF Arab · Mind Map',
    status: 'Khatam',
    statusKey: 'khatam',
    price: 65000,
    sessions: 14,
    lessonId: 'lsn_al_hikam_01',
    pdfId: 'ktb_bidayatul_hidayah',
    synopsis: 'Panduan harian adab ketaatan dari bangun tidur hingga malam hari, menjaga anggota tubuh, dan adab pergaulan.'
  },
  // Bundling Ta'sis
  {
    id: 'prg_bundle_tasis',
    slug: 'paket-lengkap-8-kitab-tasis',
    title: "Paket Bundling Lengkap 8 Kitab Ta'sis",
    arabicTitle: 'حزمة كتب التأسيس الثمانية',
    coverImage: 'shared/kitab-covers/paket-lengkap-8-kitab-tasis.png',
    flyerNo: '10',
    flyerLayout: 'collector-showcase',
    editionTag: "EDISI KOLEKTOR · 8 KITAB TA'SIS",
    motif: 'crest',
    schedule: 'Hemat 31% · Akses Selamanya',
    author: 'Kurikulum Fondasi Akademi Taufiqul Mubtadiin',
    track: 'tasis',
    trackLabel: "Bundling Ta'sis",
    format: 'Bundling',
    formatDetail: '77 Sesi Rekaman · 8 Kitab PDF · Semua Mind Map',
    status: 'Akses Selamanya',
    statusKey: 'lifetime',
    price: 299000,
    originalPrice: 436000,
    sessions: 77,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_sullam_taufiq',
    synopsis: "Akses penuh seluruh 8 kitab Kurikulum Ta'sis yang telah khatam lengkap dengan terjemah otomatis, PDF, dan Tasyjir siap cetak."
  },
  // Kurikulum Tatwir (3 Kitab)
  {
    id: 'prg_al_hikam',
    slug: 'al-hikam',
    title: 'Al-Hikam',
    arabicTitle: 'الحكم العطائية',
    coverImage: 'shared/kitab-covers/al-hikam.png',
    flyerNo: '11',
    flyerLayout: 'editorial-split',
    editionTag: 'SERIES TATWIR · 01/03',
    motif: 'astrolabe',
    schedule: 'Series Live Zoom + Rekaman',
    author: 'Syaikh Ibnu Athaillah As-Sakandari',
    track: 'tatwir',
    trackLabel: 'Tatwir',
    format: 'Live Zoom',
    formatDetail: 'Series Live Zoom + Rekaman Berjenjang · PDF',
    status: 'Pendaftaran Dibuka',
    statusKey: 'open',
    price: 89000,
    sessions: 16,
    lessonId: 'lsn_al_hikam_01',
    pdfId: 'ktb_al_hikam',
    synopsis: 'Untaian hikmah penyucian batin, tawakal, dan keikhlasan beramal dengan syarah ulama muktabar.'
  },
  {
    id: 'prg_shohih_bukhori',
    slug: 'shohih-bukhori',
    title: 'Shohih Bukhori',
    arabicTitle: 'صحيح الإمام البخاري',
    coverImage: 'shared/kitab-covers/shohih-bukhori.png',
    flyerNo: '12',
    flyerLayout: 'sanctuary-hero',
    editionTag: 'SERIES TATWIR · 02/03',
    motif: 'astrolabe',
    schedule: 'Series Live Zoom + Rekaman',
    author: 'Imam Muhammad bin Ismail Al-Bukhari',
    track: 'tatwir',
    trackLabel: 'Tatwir',
    format: 'Live Zoom',
    formatDetail: 'Series Live Zoom + Rekaman · Sanad & Fikih Hadis',
    status: 'Pendaftaran Dibuka',
    statusKey: 'open',
    price: 95000,
    sessions: 20,
    lessonId: 'lsn_risalah_jamiah_01',
    pdfId: 'ktb_shohih_bukhori',
    synopsis: 'Pembacaan sistematis kitab hadis paling shahih disertai penjelasan tarjamatul bab dan istinbath hukum.'
  },
  {
    id: 'prg_tafsir_jalalain',
    slug: 'tafsir-jalalain',
    title: 'Tafsir Jalalain',
    arabicTitle: 'تفسير الجلالين',
    coverImage: 'shared/kitab-covers/tafsir-jalalain.png',
    flyerNo: '13',
    flyerLayout: 'sanctuary-hero',
    editionTag: 'SERIES TATWIR · 03/03',
    motif: 'astrolabe',
    schedule: 'Series Live Zoom + Rekaman',
    author: 'Imam Al-Mahalli & Imam As-Suyuthi',
    track: 'tatwir',
    trackLabel: 'Tatwir',
    format: 'Live Zoom',
    formatDetail: 'Series Live Zoom + Rekaman · PDF Arab + Terjemah',
    status: 'Pendaftaran Dibuka',
    statusKey: 'open',
    price: 95000,
    sessions: 24,
    lessonId: 'lsn_risalah_jamiah_01',
    pdfId: 'ktb_tafsir_jalalain',
    synopsis: 'Telaah tafsir ringkas-padat ayat Al-Qur\'an dengan sorotan aspek nahwu, balaghah, dan sebab turunnya ayat.'
  },
  // Kelas Tematik (5 Kelas)
  {
    id: 'prg_seni_tadabur',
    slug: 'seni-tadabur-al-quran',
    title: "Seni Tadabur Al-Qur'an",
    arabicTitle: 'فن تدبر القرآن الكريم',
    coverImage: 'shared/kitab-covers/seni-tadabur-al-quran.png',
    flyerNo: '14',
    flyerLayout: 'minimal-monolith',
    editionTag: 'KELAS TEMATIK · 01/05',
    motif: 'arch',
    author: 'Tim Pengajar Akademi Taufiqul Mubtadiin',
    track: 'tematik',
    trackLabel: 'Tematik',
    format: 'Rekaman',
    formatDetail: '4 Sesi Mini E-Course · Modul PDF · Mind Map',
    status: 'Akses Selamanya',
    statusKey: 'lifetime',
    price: 39000,
    sessions: 4,
    lessonId: 'lsn_al_hikam_01',
    pdfId: 'ktb_modul_tadabur',
    synopsis: "Kaidah praktis menghayati makna ayat Al-Qur'an dalam shalat dan tilawah harian sesuai koridor tafsir."
  },
  {
    id: 'prg_tadabur_tanpa_arab',
    slug: 'tadabbur-tanpa-basic-bahasa-arab',
    title: 'Tadabbur Tanpa Basic Bahasa Arab',
    arabicTitle: 'التدبر الميسر للقرآن',
    coverImage: 'shared/kitab-covers/tadabbur-tanpa-basic-bahasa-arab.png',
    flyerNo: '15',
    flyerLayout: 'minimal-monolith',
    editionTag: 'KELAS TEMATIK · 02/05',
    motif: 'arch',
    author: 'Tim Pengajar Akademi Taufiqul Mubtadiin',
    track: 'tematik',
    trackLabel: 'Tematik',
    format: 'Rekaman',
    formatDetail: '3 Sesi Mini E-Course · Modul PDF',
    status: 'Akses Selamanya',
    statusKey: 'lifetime',
    price: 35000,
    sessions: 3,
    lessonId: 'lsn_al_hikam_01',
    pdfId: 'ktb_modul_tadabur',
    synopsis: 'Langkah terukur memetik pelajaran dari tafsir terpercaya bagi peserta yang belum menguasai nahwu-sharaf.'
  },
  {
    id: 'prg_perbedaan_fikih',
    slug: 'menyikapi-perbedaan-fikih',
    title: 'Menyikapi Perbedaan Fikih',
    arabicTitle: 'أدب الاختلاف في الفقه',
    coverImage: 'shared/kitab-covers/menyikapi-perbedaan-fikih.png',
    flyerNo: '16',
    flyerLayout: 'minimal-monolith',
    editionTag: 'KELAS TEMATIK · 03/05',
    motif: 'arch',
    author: 'Tim Pengajar Akademi Taufiqul Mubtadiin',
    track: 'tematik',
    trackLabel: 'Tematik',
    format: 'Rekaman',
    formatDetail: '3 Sesi Mini E-Course · Modul PDF · Mind Map',
    status: 'Akses Selamanya',
    statusKey: 'lifetime',
    price: 39000,
    sessions: 3,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_modul_fikih',
    synopsis: 'Memahami sebab ikhtilaf ulama empat mazhab, batas khilaf mu\'tabar, dan adab bermazhab secara tenang.'
  },
  {
    id: 'prg_fikih_puasa',
    slug: 'fikih-puasa-zahir-batin',
    title: 'Fikih Puasa Zahir & Batin',
    arabicTitle: 'فقه الصيام ظاهراً وباطناً',
    coverImage: 'shared/kitab-covers/fikih-puasa-zahir-batin.png',
    flyerNo: '17',
    flyerLayout: 'minimal-monolith',
    editionTag: 'KELAS TEMATIK · 04/05',
    motif: 'arch',
    author: 'Tim Pengajar Akademi Taufiqul Mubtadiin',
    track: 'tematik',
    trackLabel: 'Tematik',
    format: 'Rekaman',
    formatDetail: '4 Sesi Mini E-Course · Modul PDF · Mind Map',
    status: 'Akses Selamanya',
    statusKey: 'lifetime',
    price: 39000,
    sessions: 4,
    lessonId: 'lsn_risalah_jamiah_01',
    pdfId: 'ktb_modul_fikih',
    synopsis: 'Hukum syarat, rukun, pembatal puasa sekaligus rahasia puasa anggota badan dan hati menurut Imam Al-Ghazali.'
  },
  {
    id: 'prg_langkah_fikih',
    slug: 'langkah-belajar-fikih-pemula',
    title: 'Langkah Belajar Fikih Pemula',
    arabicTitle: 'منهج تعلم الفقه للمبتدئين',
    coverImage: 'shared/kitab-covers/langkah-belajar-fikih-pemula.png',
    flyerNo: '18',
    flyerLayout: 'minimal-monolith',
    editionTag: 'KELAS TEMATIK · 05/05',
    motif: 'arch',
    author: 'Tim Pengajar Akademi Taufiqul Mubtadiin',
    track: 'tematik',
    trackLabel: 'Tematik',
    format: 'Rekaman',
    formatDetail: '3 Sesi Mini E-Course · Peta Kitab PDF',
    status: 'Akses Selamanya',
    statusKey: 'lifetime',
    price: 35000,
    sessions: 3,
    lessonId: 'lsn_sullam_taufiq_01',
    pdfId: 'ktb_modul_fikih',
    synopsis: 'Peta tangga belajar kitab fikih dari matan ringkas hingga syarah panjang agar tidak salah urutan.'
  }
];

export const KITAB_PDFS = [
  {
    id: 'ktb_risalah_jamiah',
    title: "Matan Risalah Jami'ah",
    arabicTitle: 'الرسالة الجامعة والتذكرة النافعة',
    author: "Al-Habib Ahmad bin Zain Al-Habsyi",
    track: 'Live Zoom',
    pages: 28,
    access: 'Gratis Publik',
    isPublic: true,
    programId: 'prg_risalah_jamiah',
    excerptAr: 'فَصْلٌ: أَرْكَانُ الْإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامُ الصَّلَاةِ، وَإِيتَاءُ الزَّكَاةِ، وَصَوْمُ رَمَضَانَ، وَحَجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا.',
    excerptId: 'Pasal: Rukun Islam ada lima: bersaksi bahwa tiada tuhan selain Allah dan bahwa Muhammad utusan Allah, mendirikan shalat, menunaikan zakat, berpuasa Ramadhan, dan menunaikan haji bagi yang mampu.'
  },
  {
    id: 'ktb_sullam_taufiq',
    title: 'Matan Sullam Taufiq',
    arabicTitle: 'سلم التوفيق إلى محبة الله على التحقيق',
    author: 'Sayyid Abdullah bin Husain bin Thahir',
    track: "Ta'sis",
    pages: 42,
    access: 'Gratis Publik',
    isPublic: true,
    programId: 'prg_sullam_taufiq',
    excerptAr: 'فَصْلٌ فِي شُرُوطِ الصَّلَاةِ: الطَّهَارَةُ عَنِ الْحَدَثَيْنِ وَعَنِ النَّجَاسَةِ فِي الثَّوْبِ وَالْبَدَنِ وَالْمَكَانِ، وَسَتْرُ الْعَوْرَةِ، وَاسْتِقْبَالُ الْقِبْلَةِ، وَدُخُولُ الْوَقْتِ.',
    excerptId: 'Pasal tentang syarat sah shalat: suci dari dua hadas dan dari najis pada pakaian, badan, dan tempat, menutup aurat, menghadap kiblat, dan masuknya waktu shalat.'
  },
  {
    id: 'ktb_matan_waroqot',
    title: 'Syarah Matan Al-Waroqot',
    arabicTitle: 'شرح الورقات في أصول الفقه',
    author: 'Imam Al-Haramain Al-Juwaini',
    track: "Ta'sis",
    pages: 36,
    access: 'Khusus Peserta',
    isPublic: false,
    programId: 'prg_matan_waroqot',
    excerptAr: 'وَالْأَحْكَامُ سَبْعَةٌ: الْوَاجِبُ، وَالْمَنْدُوبُ، وَالْمُبَاحُ، وَالْمَحْظُورُ، وَالْمَكْرُوهُ، وَالصَّحِيحُ، وَالْبَاطِلُ.',
    excerptId: 'Hukum syariat ada tujuh: wajib, mandub (sunnah), mubah, mahzhur (haram), makruh, shahih, dan bathil.'
  },
  {
    id: 'ktb_bidayatul_hidayah',
    title: 'Bidayatul Hidayah',
    arabicTitle: 'بداية الهداية',
    author: 'Imam Abu Hamid Al-Ghazali',
    track: "Ta'sis",
    pages: 84,
    access: 'Khusus Peserta',
    isPublic: false,
    programId: 'prg_bidayatul_hidayah',
    excerptAr: 'اعْلَمْ أَنَّ لِلْهِدَايَةِ بِدَايَةً وَنِهَايَةً، وَظَاهِرًا وَبَاطِنًا، وَلَا يُمْكِنُ الْوُصُولُ إِلَى نِهَايَتِهَا إِلَّا بَعْدَ إِحْكَامِ بِدَايَتِهَا.',
    excerptId: 'Ketahuilah bahwa hidayah memiliki permulaan dan puncak, sisi zahir dan batin; seseorang tidak akan mencapai puncaknya sebelum mengokohkan permulaannya.'
  },
  {
    id: 'ktb_al_hikam',
    title: "Matan Al-Hikam Al-Atha'iyyah",
    arabicTitle: 'الحكم العطائية',
    author: 'Syaikh Ibnu Athaillah As-Sakandari',
    track: 'Tatwir',
    pages: 64,
    access: 'Gratis Publik',
    isPublic: true,
    programId: 'prg_al_hikam',
    excerptAr: 'مِنْ عَلَامَاتِ الِاعْتِمَادِ عَلَى الْعَمَلِ نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُودِ الزَّلَلِ.',
    excerptId: 'Di antara tanda seseorang bersandar kepada amalnya sendiri adalah berkurangnya rasa harap kepada rahmat Allah ketika ia tergelincir dalam kesalahan.'
  },
  {
    id: 'ktb_shohih_bukhori',
    title: 'Mukhtashar Shohih Bukhori',
    arabicTitle: 'الجامع المسند الصحيح المختصر',
    author: 'Imam Al-Bukhari',
    track: 'Tatwir',
    pages: 148,
    access: 'Khusus Peserta',
    isPublic: false,
    programId: 'prg_shohih_bukhori',
    excerptAr: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.',
    excerptId: 'Sesungguhnya setiap amal bergantung pada niatnya, dan setiap orang hanya mendapatkan sesuai apa yang ia niatkan.'
  },
  {
    id: 'ktb_tafsir_jalalain',
    title: 'Tafsir Al-Jalalain (Juz Amma)',
    arabicTitle: 'تفسير الجلالين',
    author: 'Imam Al-Mahalli & Imam As-Suyuthi',
    track: 'Tatwir',
    pages: 92,
    access: 'Khusus Peserta',
    isPublic: false,
    programId: 'prg_tafsir_jalalain',
    excerptAr: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ: أَيْ أَرْشِدْنَا إِلَيْهِ وَثَبِّتْنَا عَلَيْهِ.',
    excerptId: 'Tunjukilah kami jalan yang lurus: yakni bimbinglah kami menuju jalan itu dan teguhkanlah kami di atasnya.'
  },
  {
    id: 'ktb_modul_tadabur',
    title: "Modul Seni Tadabur Al-Qur'an",
    arabicTitle: 'قواعد تدبر القرآن الكريم',
    author: 'Tim Pengajar Akademi Taufiqul Mubtadiin',
    track: 'Tematik',
    pages: 22,
    access: 'Gratis Publik',
    isPublic: true,
    programId: 'prg_seni_tadabur',
    excerptAr: 'كِتَابٌ أَنْزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِيَدَّبَّرُوا آيَاتِهِ وَلِيَتَذَكَّرَ أُولُو الْأَلْبَابِ.',
    excerptId: 'Ini adalah kitab yang Kami turunkan kepadamu penuh berkah supaya mereka merenungi ayat-ayatnya dan agar orang-orang yang berakal mendapat pelajaran.'
  }
];

/* LessonSyncPayload — conforms directly to PRD Section 6.1 */
export const LESSON_PAYLOADS = {
  lsn_risalah_jamiah_01: {
    lesson_id: 'lsn_risalah_jamiah_01',
    program_slug: 'khataman-risalah-jamiah',
    title: "Risalah Jami'ah — Sesi 01: Muqaddimah, Iman, Islam & Ihsan",
    teacher: 'Ust. Muhammad Setyo Nugroho, Lc., M.H.',
    video: {
      youtube_id: 'ktsWBxqe66I',
      youtube_url: 'https://www.youtube.com/watch?v=ktsWBxqe66I',
      source_title: 'Kajian Santri Ramadhan | Muqaddimah Kitab Risalatul Jamiah — Habib Muhammad Al Habsyi',
      source_channel: 'Ustadz Muhammad Al-Habsyi',
      hls_url: 'https://stream.akademitm.id/lsn_risalah_jamiah_01/manifest.m3u8',
      duration_sec: 2576
    },
    pdf: {
      kitab_id: 'ktb_risalah_jamiah',
      kitab_title: "Matan Risalah Jami'ah",
      author: "Al-Habib Ahmad bin Zain Al-Habsyi",
      total_pages: 6
    },
    sync_segments: [
      {
        segment_id: 'seg_001',
        chapter: 'Muqaddimah & Tujuan Kitab',
        start_sec: 0,
        end_sec: 360,
        pdf_page: 1,
        highlight_bbox: { x: 0.12, y: 0.14, w: 0.76, h: 0.16 },
        arabic_text: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ، وَصَلَّى اللَّهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ. أَمَّا بَعْدُ: فَهَذِهِ رِسَالَةٌ جَامِعَةٌ فِي أُصُولِ الدِّينِ وَالْفِقْهِ وَالتَّصَوُّفِ.',
        translation_id: 'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah Tuhan semesta alam. Ini adalah risalah ringkas yang menghimpun pokok-pokok agama: tauhid, fikih, dan tasawuf.',
        mufradat: [
          { ar: 'رِسَالَةٌ جَامِعَةٌ', id: 'risalah ringkas yang menghimpun inti ilmu' },
          { ar: 'أُصُولُ الدِّينِ', id: 'pokok-pokok agama (aqidah)' }
        ],
        ai_confidence: 0.98,
        verified_by_admin: true,
        turath_query: 'أصول الدين والفقه والتصوف'
      },
      {
        segment_id: 'seg_002',
        chapter: 'Rukun Iman (6 Perkara)',
        start_sec: 361,
        end_sec: 820,
        pdf_page: 2,
        highlight_bbox: { x: 0.12, y: 0.24, w: 0.76, h: 0.14 },
        arabic_text: 'أَرْكَانُ الْإِيمَانِ سِتَّةٌ: أَنْ تُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الْآخِرِ وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ مِنَ اللَّهِ تَعَالَى.',
        translation_id: 'Rukun iman ada enam: engkau beriman kepada Allah, para malaikat-Nya, kitab-kitab-Nya, para rasul-Nya, hari akhir, serta takdir baik maupun buruknya dari Allah Ta\'ala.',
        mufradat: [
          { ar: 'أَرْكَانُ الْإِيمَانِ', id: 'pilar-pilar pokok keimanan' },
          { ar: 'الْقَدَرُ', id: 'ketentuan dan ketetapan Allah' }
        ],
        ai_confidence: 0.96,
        verified_by_admin: true,
        turath_query: 'أركان الإيمان ستة'
      },
      {
        segment_id: 'seg_003',
        chapter: 'Rukun Islam (5 Perkara)',
        start_sec: 821,
        end_sec: 1280,
        pdf_page: 3,
        highlight_bbox: { x: 0.12, y: 0.18, w: 0.76, h: 0.16 },
        arabic_text: 'فَصْلٌ: أَرْكَانُ الْإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامُ الصَّلَاةِ، وَإِيتَاءُ الزَّكَاةِ، وَصَوْمُ رَمَضَانَ، وَحَجُّ الْبَيْتِ لِمَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا.',
        translation_id: 'Pasal: Rukun Islam ada lima: bersaksi bahwa tiada tuhan selain Allah dan bahwa Muhammad adalah utusan Allah, mendirikan shalat, menunaikan zakat, berpuasa Ramadhan, dan menunaikan haji ke Baitullah bagi yang mampu.',
        mufradat: [
          { ar: 'إِقَامُ الصَّلَاةِ', id: 'mendirikan shalat sesuai syarat dan rukunnya' },
          { ar: 'اسْتَطَاعَ سَبِيلًا', id: 'mampu bekal, kendaraan, dan aman perjalanan' }
        ],
        ai_confidence: 0.94,
        verified_by_admin: true,
        turath_query: 'أركان الإسلام خمسة'
      },
      {
        segment_id: 'seg_004',
        chapter: 'Syarat Sah & Rukun Wudhu',
        start_sec: 1281,
        end_sec: 1740,
        pdf_page: 4,
        highlight_bbox: { x: 0.12, y: 0.22, w: 0.76, h: 0.18 },
        arabic_text: 'فَصْلٌ: فُرُوضُ الْوُضُوءِ سِتَّةٌ: الْأَوَّلُ النِّيَّةُ عِنْدَ غَسْلِ الْوَجْهِ، وَالثَّانِي غَسْلُ الْوَجْهِ، وَالثَّالِثُ غَسْلُ الْيَدَيْنِ مَعَ الْمِرْفَقَيْنِ، وَالرَّابِعُ مَسْحُ بَعْضِ الرَّأْسِ، وَالْخَامِسُ غَسْلُ الرِّجْلَيْنِ مَعَ الْكَعْبَيْنِ، وَالسَّادِسُ التَّرْتِيبُ.',
        translation_id: 'Pasal: Fardhu wudhu ada enam: pertama niat bersamaan saat membasuh wajah, kedua membasuh wajah, ketiga membasuh kedua tangan hingga siku, keempat mengusap sebagian kepala, kelima membasuh kedua kaki hingga mata kaki, dan keenam tertib.',
        mufradat: [
          { ar: 'النِّيَّةُ', id: 'maksud hati bersamaan dengan awal perbuatan' },
          { ar: 'التَّرْتِيبُ', id: 'berurutan sesuai susunan yang ditetapkan syariat' }
        ],
        ai_confidence: 0.92,
        verified_by_admin: true,
        turath_query: 'فروض الوضوء ستة النية عند غسل الوجه'
      },
      {
        segment_id: 'seg_005',
        chapter: 'Syarat Sah Shalat',
        start_sec: 1741,
        end_sec: 2160,
        pdf_page: 5,
        highlight_bbox: { x: 0.12, y: 0.20, w: 0.76, h: 0.16 },
        arabic_text: 'فَصْلٌ: شُرُوطُ الصَّلَاةِ قَبْلَ الدُّخُولِ فِيهَا خَمْسَةٌ: طَهَارَةُ الْأَعْضَاءِ مِنَ الْحَدَثِ وَالنَّجَسِ، وَسَتْرُ الْعَوْرَةِ بِلِبَاسٍ طَاهِرٍ، وَالْوُقُوفُ عَلَى مَكَانٍ طَاهِرٍ، وَالْعِلْمُ بِدُخُولِ الْوَقْتِ، وَاسْتِقْبَالُ الْقِبْلَةِ.',
        translation_id: 'Pasal: Syarat sah shalat sebelum memasukinya ada lima: suci anggota badan dari hadas dan najis, menutup aurat dengan pakaian suci, berdiri di tempat suci, mengetahui masuknya waktu, dan menghadap kiblat.',
        mufradat: [
          { ar: 'الْحَدَثُ', id: 'keadaan tidak suci secara hukum yang menghalangi shalat' },
          { ar: 'سَتْرُ الْعَوْرَةِ', id: 'menutup bagian tubuh yang wajib ditutup saat shalat' }
        ],
        ai_confidence: 0.71,
        verified_by_admin: false,
        turath_query: 'شروط الصلاة طهارة الأعضاء من الحدث'
      },
      {
        segment_id: 'seg_006',
        chapter: 'Hakikat Ihsan & Tazkiyatun Nafs',
        start_sec: 2161,
        end_sec: 2576,
        pdf_page: 6,
        highlight_bbox: { x: 0.12, y: 0.26, w: 0.76, h: 0.16 },
        arabic_text: 'وَأَمَّا الْإِحْسَانُ فَأَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ. وَمِنْ ثَمَرَتِهِ الْإِخْلَاصُ وَمُرَاقَبَةُ الْقَلْبِ فِي كُلِّ طَاعَةٍ.',
        translation_id: 'Adapun ihsan adalah engkau beribadah kepada Allah seakan-akan engkau melihat-Nya; jika engkau tidak melihat-Nya, maka sesungguhnya Dia melihatmu. Di antara buahnya ialah ikhlas dan muraqabah hati dalam setiap ketaatan.',
        mufradat: [
          { ar: 'الْإِحْسَانُ', id: 'kesempurnaan ibadah disertai kehadiran hati' },
          { ar: 'مُرَاقَبَةُ الْقَلْبِ', id: 'kesadaran hati bahwa Allah senantiasa mengawasi' }
        ],
        ai_confidence: 0.95,
        verified_by_admin: true,
        turath_query: 'الإحسان أن تعبد الله كأنك تراه'
      }
    ],
    mindmap: {
      default_style: 'tasyjir_classic',
      default_palette: 'obsidian_gold',
      root: {
        id: 'node_root',
        label_id: "Pokok Agama (Risalah Jami'ah)",
        label_ar: 'أصول الدين',
        timestamp_sec: 0,
        pdf_page: 1,
        children: [
          {
            id: 'node_iman',
            label_id: 'Rukun Iman (6 Perkara)',
            label_ar: 'أركان الإيمان',
            timestamp_sec: 361,
            pdf_page: 2,
            children: [
              { id: 'node_iman_allah', label_id: 'Iman kepada Allah & Malaikat', label_ar: 'الإيمان بالله والملائكة', timestamp_sec: 480, pdf_page: 2, children: [] },
              { id: 'node_iman_qadar', label_id: 'Kitab, Rasul, Hari Akhir & Qadar', label_ar: 'الكتب والرسل والقدر', timestamp_sec: 640, pdf_page: 2, children: [] }
            ]
          },
          {
            id: 'node_islam',
            label_id: 'Rukun Islam (5 Perkara)',
            label_ar: 'أركان الإسلام',
            timestamp_sec: 821,
            pdf_page: 3,
            children: [
              { id: 'node_wudhu', label_id: 'Fardhu Wudhu (6 Perkara)', label_ar: 'فروض الوضوء', timestamp_sec: 1281, pdf_page: 4, children: [] },
              { id: 'node_shalat', label_id: 'Syarat Sah Shalat (5 Perkara)', label_ar: 'شروط الصلاة', timestamp_sec: 1741, pdf_page: 5, children: [] }
            ]
          },
          {
            id: 'node_ihsan',
            label_id: 'Hakikat Ihsan & Muraqabah',
            label_ar: 'حقيقة الإحسان',
            timestamp_sec: 2161,
            pdf_page: 6,
            children: []
          }
        ]
      }
    }
  },
  lsn_sullam_taufiq_01: {
    lesson_id: 'lsn_sullam_taufiq_01',
    program_slug: 'sullam-taufiq',
    title: 'Sullam Taufiq — Sesi 01: Kewajiban Mukallaf & Thaharah',
    teacher: 'Ustadz Pengajar Akademi Taufiqul Mubtadiin',
    video: {
      hls_url: 'https://stream.akademitm.id/lsn_sullam_taufiq_01/manifest.m3u8',
      duration_sec: 1500
    },
    pdf: {
      kitab_id: 'ktb_sullam_taufiq',
      kitab_title: 'Matan Sullam Taufiq',
      author: 'Sayyid Abdullah bin Husain bin Thahir',
      total_pages: 4
    },
    sync_segments: [
      {
        segment_id: 'st_001',
        chapter: 'Kewajiban Pertama Mukallaf',
        start_sec: 0,
        end_sec: 499,
        pdf_page: 1,
        highlight_bbox: { x: 0.12, y: 0.16, w: 0.76, h: 0.16 },
        arabic_text: 'يَجِبُ عَلَى كَافَّةِ الْمُكَلَّفِينَ الدُّخُولُ فِي دِينِ الْإِسْلَامِ وَالثَّبَاتُ عَلَيْهِ عَلَى الدَّوَامِ وَالْتِزَامُ مَا لَزِمَ عَلَيْهِ مِنَ الْأَحْكَامِ.',
        translation_id: 'Wajib atas seluruh mukallaf masuk ke dalam agama Islam, teguh di atasnya selamanya, serta menjalankan hukum-hukum yang diwajibkan kepadanya.',
        mufradat: [
          { ar: 'الْمُكَلَّفُ', id: 'muslim yang baligh, berakal, dan sampai dakwah kepadanya' },
          { ar: 'الثَّبَاتُ', id: 'keteguhan dan istiqamah' }
        ],
        ai_confidence: 0.95,
        verified_by_admin: true,
        turath_query: 'يجب على كافة المكلفين الدخول في دين الإسلام'
      },
      {
        segment_id: 'st_002',
        chapter: 'Pembagian Najis & Cara Menyucikan',
        start_sec: 500,
        end_sec: 999,
        pdf_page: 2,
        highlight_bbox: { x: 0.12, y: 0.22, w: 0.76, h: 0.16 },
        arabic_text: 'فَصْلٌ: وَيَجِبُ إِزَالَةُ النَّجَاسَةِ الَّتِي لَمْ يُعْفَ عَنْهَا، بِإِزَالَةِ عَيْنِهَا مِنْ طَعْمٍ وَلَوْنٍ وَرِيحٍ بِالْمَاءِ الْمُطَهَّرِ.',
        translation_id: 'Pasal: Wajib menghilangkan najis yang tidak dimaafkan dengan melenyapkan zatnya baik rasa, warna, maupun baunya menggunakan air yang menyucikan.',
        mufradat: [
          { ar: 'عَيْنُ النَّجَاسَةِ', id: 'wujud fisik najis yang tampak' },
          { ar: 'الْمَاءُ الْمُطَهَّرُ', id: 'air suci lagi menyucikan (air mutlak)' }
        ],
        ai_confidence: 0.89,
        verified_by_admin: true,
        turath_query: 'إزالة النجاسة بالماء المطهر'
      },
      {
        segment_id: 'st_003',
        chapter: 'Adab Belajar & Menjaga Hati',
        start_sec: 1000,
        end_sec: 1500,
        pdf_page: 3,
        highlight_bbox: { x: 0.12, y: 0.24, w: 0.76, h: 0.16 },
        arabic_text: 'وَمِنْ مَعَاصِي الْقَلْبِ: الرِّيَاءُ بِأَعْمَالِ الْبِرِّ وَهُوَ الْعَمَلُ لِأَجْلِ النَّاسِ، وَالْعُجْبُ بِطَاعَةِ اللَّهِ، وَالْكِبْرُ عَلَى عِبَادِ اللَّهِ.',
        translation_id: 'Termasuk maksiat hati ialah riya dalam amal kebaikan yakni beramal demi pandangan manusia, ujub terhadap ketaatan, serta sombong kepada hamba-hamba Allah.',
        mufradat: [
          { ar: 'الرِّيَاءُ', id: 'memperlihatkan amal agar dipuji manusia' },
          { ar: 'الْعُجْبُ', id: 'bangga diri atas amal dan lupa karunia Allah' }
        ],
        ai_confidence: 0.68,
        verified_by_admin: false,
        turath_query: 'معاصي القلب الرياء والعجب'
      }
    ],
    mindmap: {
      default_style: 'horizontal_rtl',
      default_palette: 'royal_burgundy',
      root: {
        id: 'st_root',
        label_id: 'Sullam Taufiq: Fardhu Ain',
        label_ar: 'سلم التوفيق',
        timestamp_sec: 0,
        pdf_page: 1,
        children: [
          { id: 'st_mukallaf', label_id: 'Kewajiban Mukallaf', label_ar: 'وجوب الإسلام', timestamp_sec: 0, pdf_page: 1, children: [] },
          { id: 'st_najis', label_id: 'Menyucikan Najis', label_ar: 'إزالة النجاسة', timestamp_sec: 500, pdf_page: 2, children: [] },
          { id: 'st_qalb', label_id: 'Menjaga Maksiat Hati', label_ar: 'معاصي القلب', timestamp_sec: 1000, pdf_page: 3, children: [] }
        ]
      }
    }
  },
  lsn_al_hikam_01: {
    lesson_id: 'lsn_al_hikam_01',
    program_slug: 'al-hikam',
    title: 'Al-Hikam — Sesi 01: Bersandar kepada Rahmat Allah',
    teacher: 'Ustadz Pengajar Akademi Taufiqul Mubtadiin',
    video: {
      hls_url: 'https://stream.akademitm.id/lsn_al_hikam_01/manifest.m3u8',
      duration_sec: 1200
    },
    pdf: {
      kitab_id: 'ktb_al_hikam',
      kitab_title: "Matan Al-Hikam Al-Atha'iyyah",
      author: 'Syaikh Ibnu Athaillah As-Sakandari',
      total_pages: 3
    },
    sync_segments: [
      {
        segment_id: 'hk_001',
        chapter: 'Hikmah 1: Tanda Bersandar pada Amal',
        start_sec: 0,
        end_sec: 599,
        pdf_page: 1,
        highlight_bbox: { x: 0.12, y: 0.20, w: 0.76, h: 0.15 },
        arabic_text: 'مِنْ عَلَامَاتِ الِاعْتِمَادِ عَلَى الْعَمَلِ نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُودِ الزَّلَلِ.',
        translation_id: 'Di antara tanda seseorang bersandar kepada amalnya sendiri ialah berkurangnya rasa harap (raja\') kepada Allah ketika terjadi ketergelinciran.',
        mufradat: [
          { ar: 'الِاعْتِمَادُ', id: 'bersandar penuh dengan hati' },
          { ar: 'الزَّلَلُ', id: 'kesalahan atau ketergelinciran dalam amal' }
        ],
        ai_confidence: 0.97,
        verified_by_admin: true,
        turath_query: 'من علامات الاعتماد على العمل نقصان الرجاء'
      },
      {
        segment_id: 'hk_002',
        chapter: 'Hikmah 2: Maqam Tajrid dan Asbab',
        start_sec: 600,
        end_sec: 1200,
        pdf_page: 2,
        highlight_bbox: { x: 0.12, y: 0.20, w: 0.76, h: 0.16 },
        arabic_text: 'إِرَادَتُكَ التَّجْرِيدَ مَعَ إِقَامَةِ اللَّهِ إِيَّاكَ فِي الْأَسْبَابِ مِنَ الشَّهْوَةِ الْخَفِيَّةِ، وَإِرَادَتُكَ الْأَسْبَابَ مَعَ إِقَامَةِ اللَّهِ إِيَّاكَ فِي التَّجْرِيدِ انْحِطَاطٌ عَنِ الْهِمَّةِ الْعَلِيَّةِ.',
        translation_id: 'Keinginanmu untuk fokus ibadah semata padahal Allah menempatkanmu di jalur ikhtiar adalah syahwat yang samar; dan keinginanmu mengejar sebab duniawi saat Allah menempatkanmu di maqam tajrid adalah kemerosotan dari tekad luhur.',
        mufradat: [
          { ar: 'التَّجْرِيدُ', id: 'mengosongkan diri dari kesibukan dunia untuk ibadah' },
          { ar: 'الْأَسْبَابُ', id: 'jalur ikhtiar dan sebab-sebab penghidupan' }
        ],
        ai_confidence: 0.93,
        verified_by_admin: true,
        turath_query: 'إرادتك التجريد مع إقامة الله إياك في الأسباب'
      }
    ],
    mindmap: {
      default_style: 'radial_hub',
      default_palette: 'midnight_emerald',
      root: {
        id: 'hk_root',
        label_id: 'Al-Hikam: Tauhid Amal',
        label_ar: 'الحكم العطائية',
        timestamp_sec: 0,
        pdf_page: 1,
        children: [
          { id: 'hk_n1', label_id: 'Bersandar pada Rahmat Allah', label_ar: 'الاعتماد على الفضل', timestamp_sec: 0, pdf_page: 1, children: [] },
          { id: 'hk_n2', label_id: 'Adab di Maqam Tajrid & Asbab', label_ar: 'التجريد والأسباب', timestamp_sec: 600, pdf_page: 2, children: [] }
        ]
      }
    }
  }
};

/* Local Turath.io Fallback Index (PRD Section 4.4) */
export const LOCAL_IBARAT_INDEX = [
  {
    id: 'ib_01',
    field: 'Fikih',
    madhhab: "Syafi'i",
    book_id: 11264,
    page: 18,
    volume: '1',
    book_title: 'Fathul Qarib Al-Mujib',
    author: 'Imam Ibnu Qasim Al-Ghazi',
    arabic: 'فُرُوضُ الْوُضُوءِ سِتَّةُ أَشْيَاءَ: أَحَدُهَا النِّيَّةُ، وَحَقِيقَتُهَا شَرْعًا قَصْدُ الشَّيْءِ مُقْتَرِنًا بِفِعْلِهِ، وَمَحَلُّهَا الْقَلْبُ، وَتَكُونُ النِّيَّةُ عِنْدَ غَسْلِ أَوَّلِ جُزْءٍ مِنَ الْوَجْهِ.',
    translation_id: 'Fardhu wudhu ada enam perkara: pertama adalah niat. Hakikat niat menurut syariat ialah menyengaja sesuatu bersamaan dengan permulaan pelaksanaannya. Tempatnya di dalam hati dan dilakukan saat membasuh bagian pertama dari wajah.',
    keywords: ['niat wudhu', 'fardhu wudhu', 'wudhu', 'niat', 'syarat wudhu']
  },
  {
    id: 'ib_02',
    field: 'Hadis',
    madhhab: 'Kutubus Sittah',
    book_id: 1681,
    page: 1,
    volume: '1',
    book_title: 'Shohih Al-Bukhori',
    author: 'Imam Muhammad bin Ismail Al-Bukhari',
    arabic: 'سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَقُولُ: إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ.',
    translation_id: 'Aku mendengar Rasulullah shallallahu alaihi wasallam bersabda: Sesungguhnya amal-amal itu bergantung pada niatnya, dan setiap orang hanya memperoleh sesuai apa yang ia niatkan.',
    keywords: ['niat', 'innamal amalu', 'al-umuru bi maqasidiha', 'bukhori', 'hadis niat']
  },
  {
    id: 'ib_03',
    field: 'Ushul Fikih',
    madhhab: 'Qawaid Fiqhiyyah',
    book_id: 9705,
    page: 8,
    volume: '1',
    book_title: 'Al-Asybah wan Nazhair',
    author: 'Imam Jalaluddin As-Suyuthi',
    arabic: 'الْقَاعِدَةُ الْأُولَى: الْأُمُورُ بِمَقَاصِدِهَا. وَالْأَصْلُ فِي هَذِهِ الْقَاعِدَةِ قَوْلُهُ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ.',
    translation_id: 'Kaidah pertama: Segala perkara dinilai berdasarkan maksud dan tujuannya. Landasan utama kaidah ini ialah sabda Nabi shallallahu alaihi wasallam: Sesungguhnya setiap amal bergantung pada niatnya.',
    keywords: ['al-umuru bi maqasidiha', 'kaidah fikih', 'niat', 'maqasid', 'ushul']
  },
  {
    id: 'ib_04',
    field: 'Aqidah',
    madhhab: 'Ahlussunnah',
    book_id: 12104,
    page: 12,
    volume: '1',
    book_title: "Risalah Jami'ah & Syarahnya",
    author: "Al-Habib Ahmad bin Zain Al-Habsyi",
    arabic: 'أَرْكَانُ الْإِيمَانِ سِتَّةٌ: أَنْ تُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الْآخِرِ وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ مِنَ اللَّهِ تَعَالَى.',
    translation_id: 'Rukun iman ada enam: engkau beriman kepada Allah, para malaikat-Nya, kitab-kitab-Nya, para rasul-Nya, hari akhir, dan takdir baik maupun buruknya dari Allah Ta\'ala.',
    keywords: ['rukun iman', 'iman', 'aqidah', 'risalah jamiah', 'qadar']
  },
  {
    id: 'ib_05',
    field: 'Fikih',
    madhhab: "Syafi'i",
    book_id: 11430,
    page: 46,
    volume: '1',
    book_title: 'Minhajut Thalibin',
    author: 'Imam Muhyiddin An-Nawawi',
    arabic: 'شُرُوطُ الصَّلَاةِ طَهَارَةُ الْحَدَثِ وَالنَّجَسِ فِي الثَّوْبِ وَالْبَدَنِ وَالْمَكَانِ، وَسَتْرُ الْعَوْرَةِ، وَاسْتِقْبَالُ الْقِبْلَةِ، وَالْعِلْمُ بِالْوَقْتِ.',
    translation_id: 'Syarat sah shalat ialah suci dari hadas dan najis pada pakaian, badan, dan tempat, menutup aurat, menghadap kiblat, serta mengetahui masuknya waktu shalat.',
    keywords: ['syarat sah shalat', 'shalat', 'thaharah', 'aurat', 'kiblat']
  },
  {
    id: 'ib_06',
    field: 'Fikih',
    madhhab: "Syafi'i",
    book_id: 11430,
    page: 74,
    volume: '1',
    book_title: 'Minhajut Thalibin — Bab Puasa',
    author: 'Imam Muhyiddin An-Nawawi',
    arabic: 'يُشْتَرَطُ لِصَوْمِ الْفَرْضِ تَبْيِيتُ النِّيَّةِ مِنَ اللَّيْلِ، وَتَعْيِينُهُ لِكُلِّ يَوْمٍ فِي رَمَضَانَ، وَالْإِمْسَاكُ عَنِ الْمُفَطِّرَاتِ مِنَ الْفَجْرِ إِلَى الْغُرُوبِ.',
    translation_id: 'Disyaratkan pada puasa wajib untuk meniatkannya pada malam hari (tabyit), menentukan jenis puasanya untuk setiap hari Ramadhan, dan menahan diri dari pembatal sejak fajar hingga terbenam matahari.',
    keywords: ['niat puasa', 'puasa', 'ramadhan', 'tabyit', 'fikih puasa']
  },
  {
    id: 'ib_07',
    field: 'Tasawuf',
    madhhab: 'Tazkiyah',
    book_id: 9472,
    page: 3,
    volume: '1',
    book_title: "Al-Hikam Al-Atha'iyyah",
    author: 'Syaikh Ibnu Athaillah As-Sakandari',
    arabic: 'مِنْ عَلَامَاتِ الِاعْتِمَادِ عَلَى الْعَمَلِ نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُودِ الزَّلَلِ.',
    translation_id: 'Di antara tanda bersandarnya hati pada amal perbuatan sendiri ialah menyusutnya harapan kepada rahmat Allah tatkala ia tergelincir melakukan dosa.',
    keywords: ['al-hikam', 'tasawuf', 'amal', 'raja', 'ihsan', 'hati']
  },
  {
    id: 'ib_08',
    field: 'Tafsir',
    madhhab: 'Tafsir Bil Matsur & Rayi',
    book_id: 23624,
    page: 2,
    volume: '1',
    book_title: 'Tafsir Al-Jalalain',
    author: 'Imam Al-Mahalli & Imam As-Suyuthi',
    arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ: أَيْ أَرْشِدْنَا إِلَيْهِ وَثَبِّتْنَا عَلَيْهِ، صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ بِالْهِدَايَةِ.',
    translation_id: 'Tunjukilah kami jalan yang lurus: yakni bimbinglah kami menujunya dan teguhkan kami di atasnya, yaitu jalan orang-orang yang Engkau anugerahi nikmat hidayah.',
    keywords: ['tafsir jalalain', 'al-fatihah', 'hidayah', 'tadabur', 'tafsir']
  },
  {
    id: 'ib_09',
    field: 'Ushul Fikih',
    madhhab: "Syafi'i",
    book_id: 10845,
    page: 14,
    volume: '1',
    book_title: 'Syarah Al-Waroqot',
    author: 'Imam Jalaluddin Al-Mahalli',
    arabic: 'وَالْأَمْرُ اسْتِدْعَاءُ الْفِعْلِ بِالْقَوْلِ مِمَّنْ هُوَ دُونَهُ عَلَى سَبِيلِ الْوُجُوبِ، وَصِيغَتُهُ افْعَلْ، وَهِيَ عِنْدَ الْإِطْلَاقِ وَالتَّجَرُّدِ عَنِ الْقَرِينَةِ تُحْمَلُ عَلَيْهِ.',
    translation_id: 'Perintah (amr) ialah tuntutan melakukan suatu perbuatan melalui ucapan dari pihak yang lebih tinggi kepada yang lebih rendah secara wajib. Bentuk asalnya adalah fiil amr dan saat mutlak tanpa qarinah ia menunjukkan hukum wajib.',
    keywords: ['waroqot', 'ushul fikih', 'amr', 'wajib', 'kaidah']
  }
];

/* Arabic Normalizer (PRD Section 4.4) */
export function normalizeArabic(text = '') {
  return String(text)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export const LATIN_TO_ARABIC_MAP = {
  'niat wudhu': 'فروض الوضوء النية',
  'wudhu': 'الوضوء',
  'al-umuru bi maqasidiha': 'الأمور بمقاصدها',
  'rukun islam': 'أركان الإسلام',
  'rukun iman': 'أركان الإيمان',
  'syarat shalat': 'شروط الصلاة',
  'syarat sah shalat': 'شروط الصلاة',
  'niat puasa': 'لصوم الفرض تبييت النية',
  'puasa': 'صوم',
  'ihsan': 'الإحسان',
  'hikam': 'الاعتماد على العمل',
  'waroqot': 'الأمر استدعاء الفعل',
  'tafsir': 'الصراط المستقيم'
};

/* Formatters */
export function formatRupiah(amount) {
  return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/* LocalStorage Persistence for Web App State */
const STORE_KEY = 'atm_webapp_state_v1';

const DEFAULT_STATE = {
  user: {
    loggedIn: true,
    name: 'Ahmad Fauzan',
    email: 'santri@akademitm.example',
    whatsapp: '0812-0000-1446',
    role: 'santri'
  },
  enrolledIds: ['prg_risalah_jamiah', 'prg_sullam_taufiq', 'prg_al_hikam', 'prg_seni_tadabur'],
  orders: [
    {
      id: 'INV-ATM-2026-0142',
      programId: 'prg_risalah_jamiah',
      title: "Kelas Khataman Kitab Risalah Jami'ah",
      amount: 75000,
      method: 'QRIS',
      status: 'Terverifikasi',
      date: '10 Des 2026'
    },
    {
      id: 'INV-ATM-2026-0098',
      programId: 'prg_sullam_taufiq',
      title: 'Sullam Taufiq',
      amount: 59000,
      method: 'Virtual Account',
      status: 'Terverifikasi',
      date: '02 Des 2026'
    }
  ],
  bookmarks: [
    { lessonId: 'lsn_risalah_jamiah_01', page: 3, label: "Risalah Jami'ah — Hal. 3 (Rukun Islam)", ts: 821 }
  ],
  savedIbarat: [
    {
      id: 'ib_01',
      book_title: 'Fathul Qarib Al-Mujib',
      author: 'Imam Ibnu Qasim Al-Ghazi',
      page: 18,
      book_id: 11264,
      arabic: 'فُرُوضُ الْوُضُوءِ سِتَّةُ أَشْيَاءَ: أَحَدُهَا النِّيَّةُ، وَحَقِيقَتُهَا شَرْعًا قَصْدُ الشَّيْءِ مُقْتَرِنًا بِفِعْلِهِ.',
      translation_id: 'Fardhu wudhu ada enam perkara: pertama adalah niat, yakni menyengaja sesuatu bersamaan dengan permulaan perbuatannya.'
    }
  ],
  downloadedMaps: [
    { title: "Pokok Agama (Risalah Jami'ah)", style: 'tasyjir_classic', palette: 'obsidian_gold', format: 'PNG', date: '10 Des 2026' }
  ],
  playbackPos: {
    lsn_risalah_jamiah_01: 0
  },
  customPrograms: [],
  verifiedSegments: {}
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(next) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch { /* ignore quota errors */ }
  return next;
}

export function getAllPrograms() {
  const st = loadState();
  return [...PROGRAMS, ...(st.customPrograms || [])];
}
