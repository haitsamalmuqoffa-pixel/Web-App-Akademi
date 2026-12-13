import { env } from '../env.js';

export const MANUAL_BSI_ACCOUNT = {
  bank: 'Bank Syariah Indonesia (BSI)',
  shortBank: 'BSI',
  accountName: 'Haitsam Al Muqoffa',
  accountNumber: '7243214577',
  adminWhatsappDisplay: '082342903422',
  adminWhatsappIntl: env.ADMIN_WHATSAPP || '6282342903422',
} as const;

export const DIRECT_LYNK_CHECKOUT_URLS: Record<string, string> = {
  prg_risalah_jamiah: 'https://lynk.id/taufiqulmubtadiin/v452m4xv4l40/checkout',
  'khataman-risalah-jamiah': 'https://lynk.id/taufiqulmubtadiin/v452m4xv4l40/checkout',
};

export interface LynkPaymentSession {
  provider: 'lynk.id';
  configured: boolean;
  externalPaymentId: string | null;
  paymentUrl: string | null;
}

/**
 * Pluggable Lynk.id API checkout adapter.
 * Uses direct product checkout link when configured, or creates a live
 * Lynk.id API session once LYNK_ID_API_KEY is provided in .env.
 */
export async function createLynkPaymentSession(params: {
  invoiceNo: string;
  amount: number;
  programId?: string;
  programSlug?: string;
  programTitle: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
}): Promise<LynkPaymentSession> {
  const directUrl =
    (params.programId && DIRECT_LYNK_CHECKOUT_URLS[params.programId]) ||
    (params.programSlug && DIRECT_LYNK_CHECKOUT_URLS[params.programSlug]) ||
    null;

  if (!env.LYNK_ID_API_KEY) {
    return {
      provider: 'lynk.id',
      configured: Boolean(directUrl),
      externalPaymentId: null,
      paymentUrl: directUrl,
    };
  }

  try {
    const res = await fetch(`${env.LYNK_ID_BASE_URL.replace(/\/+$/, '')}/v1/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.LYNK_ID_API_KEY}`,
        ...(env.LYNK_ID_MERCHANT_KEY ? { 'X-Merchant-Key': env.LYNK_ID_MERCHANT_KEY } : {}),
      },
      body: JSON.stringify({
        reference_id: params.invoiceNo,
        amount: params.amount,
        title: params.programTitle,
        customer: {
          name: params.customerName,
          email: params.customerEmail,
          phone: params.customerWhatsapp,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        id?: string;
        payment_url?: string;
        checkout_url?: string;
        url?: string;
        data?: { id?: string; payment_url?: string; checkout_url?: string; url?: string };
      };
      const payload = json.data || json;
      return {
        provider: 'lynk.id',
        configured: true,
        externalPaymentId: payload.id || null,
        paymentUrl: payload.payment_url || payload.checkout_url || payload.url || null,
      };
    }
  } catch (err) {
    console.error('[Lynk.id API Error]', err);
  }

  return {
    provider: 'lynk.id',
    configured: true,
    externalPaymentId: null,
    paymentUrl: null,
  };
}

export function buildAdminWhatsappConfirmUrl(params: {
  invoiceNo: string;
  programTitle: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  amount: number;
  paymentMethod: string;
  addonPrint: boolean;
}): string {
  const formattedTotal = `Rp ${Number(params.amount || 0).toLocaleString('id-ID')}`;
  const lines = [
    "Assalamu'alaikum Admin Akademi Taufiqul Mubtadiin,",
    'Saya ingin konfirmasi pembayaran pendaftaran kelas:',
    '',
    `• No. Invoice: ${params.invoiceNo}`,
    `• Program / Kelas: ${params.programTitle}${params.addonPrint ? ' (+ Cetak Kitab Fisik)' : ''}`,
    `• Nama Peserta: ${params.customerName}`,
    `• Email: ${params.customerEmail}`,
    `• No. WhatsApp: ${params.customerWhatsapp}`,
    `• Metode: ${params.paymentMethod}`,
    `• Total Transfer: ${formattedTotal}`,
    '',
    'Berikut saya lampirkan bukti transfernya. Mohon bantuannya untuk verifikasi akses kelas. Jazakumullahu khairan.',
  ];
  return `https://wa.me/${MANUAL_BSI_ACCOUNT.adminWhatsappIntl}?text=${encodeURIComponent(lines.join('\n'))}`;
}
