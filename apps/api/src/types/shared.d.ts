declare module '@akademi/shared/data' {
  export const EXTERNAL_CHECKOUT_LINKS: Record<string, string>;

  export const ACADEMY_META: {
    name: string;
    shortName: string;
    motto: string;
    founded: string;
    community: {
      whatsapp: string;
      instagram: string;
      telegram: string;
    };
    featuredEvent: {
      id: string;
      slug: string;
      title: string;
      subtitle: string;
      author: string;
      track: string;
      trackLabel: string;
      format: string;
      status: string;
      statusKey: string;
      seatsFilled: number;
      seatsTotal: number;
      price: number;
      originalPrice?: number;
      sessions: number;
      schedule: string;
      teacher?: string;
      teacherTitle?: string;
      teacherPhoto?: string;
      zoomUrl: string;
      closesInSec: number;
      lessonId: string;
      pdfId: string;
    };
  };

  export interface SeedProgram {
    id: string;
    slug: string;
    title: string;
    arabicTitle?: string;
    coverImage?: string;
    flyerNo?: string;
    flyerLayout?: string;
    editionTag?: string;
    motif?: string;
    schedule?: string;
    author: string;
    teacher?: string;
    teacherTitle?: string;
    teacherPhoto?: string;
    track: 'live' | 'tasis' | 'tatwir' | 'tematik';
    trackLabel: string;
    format: string;
    formatDetail?: string;
    status: string;
    statusKey: 'open' | 'lifetime' | 'khatam' | 'closed';
    price: number;
    originalPrice?: number;
    sessions?: number;
    quota?: string;
    featured?: boolean;
    lessonId?: string;
    pdfId?: string;
    synopsis?: string;
  }

  export interface SeedKitab {
    id: string;
    title: string;
    arabicTitle: string;
    author: string;
    track: string;
    pages: number;
    access: string;
    isPublic: boolean;
    programId?: string;
    excerptAr?: string;
    excerptId?: string;
  }

  export interface SeedLessonPayload {
    lesson_id: string;
    program_slug: string;
    title: string;
    teacher: string;
    video?: {
      youtube_id?: string;
      youtube_url?: string;
      source_title?: string;
      source_channel?: string;
      hls_url?: string;
      duration_sec?: number;
    };
    pdf?: {
      kitab_id?: string;
      kitab_title?: string;
      author?: string;
      total_pages?: number;
    };
    sync_segments: Array<{
      segment_id: string;
      chapter: string;
      start_sec: number;
      end_sec: number;
      pdf_page: number;
      highlight_bbox?: { x: number; y: number; w: number; h: number };
      arabic_text: string;
      translation_id: string;
      mufradat?: Array<{ ar: string; id: string }>;
      ai_confidence?: number;
      verified_by_admin?: boolean;
      turath_query?: string;
    }>;
    mindmap: {
      default_style?: string;
      default_palette?: string;
      root: {
        id: string;
        label_id: string;
        label_ar?: string;
        timestamp_sec: number;
        pdf_page: number;
        children?: Array<Record<string, unknown>>;
      };
    };
  }

  export interface LocalIbaratItem {
    id: string;
    book_id: number;
    book_title: string;
    author: string;
    field?: string;
    category?: string;
    madhhab?: string;
    volume: string | number;
    page: number;
    arabic: string;
    translation_id: string;
    keywords?: string[];
  }

  export const PROGRAMS: SeedProgram[];
  export const KITAB_PDFS: SeedKitab[];
  export const LESSON_PAYLOADS: Record<string, SeedLessonPayload>;
  export const LOCAL_IBARAT_INDEX: LocalIbaratItem[];
  export const LATIN_TO_ARABIC_MAP: Record<string, string>;

  export function normalizeArabic(text?: string): string;
  export function formatRupiah(amount?: number): string;
  export function formatTime(sec?: number): string;
}
