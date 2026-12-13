import crypto from 'node:crypto';
import { and, desc, eq, ne, or, sql } from 'drizzle-orm';
import { db, type Database } from '../db/index.js';
import { enrollments, orders, programs, promoCodes, users } from '../db/schema/index.js';
import { env } from '../env.js';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../lib/errors.js';
import { generateInvoiceNo, uid } from '../lib/ids.js';
import { getUserStateBundle } from './user.service.js';
import {
  MANUAL_BSI_ACCOUNT,
  buildAdminWhatsappConfirmUrl,
  createLynkPaymentSession,
} from './lynk.service.js';

const ADDON_PRINT_PRICE = 85000;

type TxClient = Parameters<Parameters<Database['transaction']>[0]>[0];

export async function validatePromo(rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  const [promo] = await db
    .select()
    .from(promoCodes)
    .where(and(eq(promoCodes.code, code), eq(promoCodes.active, true)))
    .limit(1);

  if (!promo) {
    throw new NotFoundError(
      'Kode promo tidak dikenali. Gunakan TAUFQ25, TASISBUNDLE, atau RAMADHAN15.'
    );
  }
  if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) {
    throw new BadRequestError('Kode promo sudah kedaluwarsa.');
  }
  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    throw new BadRequestError('Kuota pemakaian kode promo sudah habis.');
  }

  return {
    valid: true,
    code: promo.code,
    discount_pct: promo.discountPct,
    description: promo.description,
  };
}

export async function grantProgramEnrollment(
  tx: TxClient,
  userId: string,
  programId: string,
  orderId: string,
  paidAt: Date
): Promise<void> {
  await tx
    .insert(enrollments)
    .values({
      id: uid('enr'),
      userId,
      programId,
      orderId,
      paymentStatus: 'paid',
      progressPct: 0,
      paidAt,
    })
    .onConflictDoUpdate({
      target: [enrollments.userId, enrollments.programId],
      set: {
        paymentStatus: 'paid',
        orderId,
      },
    });

  // Increment seat quota safely without exceeding quotaTotal
  await tx
    .update(programs)
    .set({
      quotaFilled: sql`LEAST(${programs.quotaTotal}, ${programs.quotaFilled} + 1)`,
      updatedAt: new Date(),
    })
    .where(eq(programs.id, programId));

  // Bundling 8 Kitab Ta'sis unlocks all 8 individual Ta'sis programs automatically
  if (programId === 'prg_bundle_tasis') {
    const tasisProgs = await tx
      .select({ id: programs.id })
      .from(programs)
      .where(and(eq(programs.curriculumTrack, 'tasis'), ne(programs.type, 'Bundling')));

    for (const tp of tasisProgs) {
      await tx
        .insert(enrollments)
        .values({
          id: uid('enr'),
          userId,
          programId: tp.id,
          orderId,
          paymentStatus: 'paid',
          progressPct: 0,
          paidAt,
        })
        .onConflictDoUpdate({
          target: [enrollments.userId, enrollments.programId],
          set: { paymentStatus: 'paid', orderId },
        });
    }
  }
}

export async function createCheckout(
  userId: string,
  dto: {
    program_id?: string;
    programId?: string;
    name?: string;
    whatsapp?: string;
    payment_method?: string;
    paymentMethod?: string;
    promo_code?: string;
    promoCode?: string;
    addon_print?: boolean;
    addonPrint?: boolean;
    utm_source?: string;
    utmSource?: string;
    mode?: 'paid' | 'pending';
  }
) {
  const programKey = (dto.program_id || dto.programId || '').trim();
  const [prog] = await db
    .select()
    .from(programs)
    .where(or(eq(programs.id, programKey), eq(programs.slug, programKey)))
    .limit(1);

  if (!prog) throw new NotFoundError('Program kelas tidak ditemukan.');

  const [userRow] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!userRow) throw new NotFoundError('Akun peserta tidak ditemukan.');

  const name = (dto.name || userRow.name || '').trim();
  const whatsapp = (dto.whatsapp || userRow.whatsapp || '').trim();
  if (!name || !whatsapp) {
    throw new BadRequestError('Nama lengkap dan nomor WhatsApp wajib diisi.');
  }

  const paymentMethod = (dto.payment_method || dto.paymentMethod || 'QRIS').trim();
  const promoCode = (dto.promo_code || dto.promoCode || '').trim().toUpperCase();
  const addonPrint = Boolean(dto.addon_print ?? dto.addonPrint ?? false);
  const utmSource = (dto.utm_source || dto.utmSource || userRow.utmSource || 'whatsapp').trim();

  // Server-side authoritative pricing (never trust client totals)
  const baseAmount = prog.price;
  const addonAmount = addonPrint ? ADDON_PRINT_PRICE : 0;
  const subtotal = baseAmount + addonAmount;

  let discountPct = 0;
  let validPromoCode: string | null = null;

  if (promoCode) {
    const [promo] = await db
      .select()
      .from(promoCodes)
      .where(and(eq(promoCodes.code, promoCode), eq(promoCodes.active, true)))
      .limit(1);

    const notExpired = !promo?.expiresAt || promo.expiresAt.getTime() >= Date.now();
    const hasQuota = promo?.maxUses === null || (promo && promo.usedCount < promo.maxUses);
    if (promo && notExpired && hasQuota) {
      discountPct = promo.discountPct;
      validPromoCode = promo.code;
    }
  }

  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const finalAmount = Math.max(0, subtotal - discountAmount);
  const orderId = uid('ord');
  const invoiceNo = generateInvoiceNo();
  const isManualBank = paymentMethod.toLowerCase().includes('bsi') || paymentMethod.toLowerCase().includes('manual');
  const isLynk = paymentMethod.toLowerCase().includes('lynk');
  const payStatus = dto.mode === 'pending' || isManualBank ? 'pending' : 'paid';
  const now = new Date();

  const lynkSession = isLynk
    ? await createLynkPaymentSession({
        invoiceNo,
        amount: finalAmount,
        programId: prog.id,
        programSlug: prog.slug,
        programTitle: prog.title,
        customerName: name,
        customerEmail: userRow.email,
        customerWhatsapp: whatsapp,
      })
    : null;

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ name, whatsapp, updatedAt: now })
      .where(eq(users.id, userId));

    await tx.insert(orders).values({
      id: orderId,
      invoiceNo,
      userId,
      programId: prog.id,
      programTitle: prog.title,
      baseAmount,
      addonPrint,
      addonAmount,
      discountCode: validPromoCode,
      discountAmount,
      amount: finalAmount,
      paymentMethod,
      paymentStatus: payStatus,
      externalPaymentId: lynkSession?.externalPaymentId ?? null,
      utmSource,
      paidAt: payStatus === 'paid' ? now : null,
    });

    if (validPromoCode) {
      await tx
        .update(promoCodes)
        .set({ usedCount: sql`${promoCodes.usedCount} + 1` })
        .where(eq(promoCodes.code, validPromoCode));
    }

    if (payStatus === 'paid') {
      await grantProgramEnrollment(tx, userId, prog.id, orderId, now);
    }
  });

  const whatsappConfirmUrl = buildAdminWhatsappConfirmUrl({
    invoiceNo,
    programTitle: prog.title,
    customerName: name,
    customerEmail: userRow.email,
    customerWhatsapp: whatsapp,
    amount: finalAmount,
    paymentMethod: isManualBank
      ? `Transfer Bank BSI (${MANUAL_BSI_ACCOUNT.accountNumber} a.n. ${MANUAL_BSI_ACCOUNT.accountName})`
      : paymentMethod,
    addonPrint,
  });

  const state = await getUserStateBundle(userId);
  return {
    ok: true,
    order: {
      id: orderId,
      orderId,
      invoice_no: invoiceNo,
      invoiceNo,
      program_id: prog.id,
      programId: prog.id,
      title: prog.title,
      baseAmount,
      addonPrint,
      addonAmount,
      discountCode: validPromoCode || '',
      discountAmount,
      amount: finalAmount,
      method: paymentMethod,
      paymentStatus: payStatus,
      payment_status: payStatus,
      paymentUrl: lynkSession?.paymentUrl ?? null,
      bankTransferInfo: isManualBank ? MANUAL_BSI_ACCOUNT : null,
      whatsappConfirmUrl,
      zoomUrl: prog.zoomLink,
      waGroupUrl: prog.waGroupLink,
      studyUrl: `/belajar?lesson=${prog.lessonId}`,
    },
    state,
  };
}

export async function processPaymentWebhook(
  payload: {
    invoice_no?: string;
    order_id?: string;
    status: string;
    external_payment_id?: string;
  },
  rawBody: Buffer | undefined,
  signatureHeader: string | undefined
) {
  if (env.PAYMENT_WEBHOOK_SECRET) {
    const raw = rawBody ? rawBody.toString('utf8') : JSON.stringify(payload);
    const expected = crypto
      .createHmac('sha256', env.PAYMENT_WEBHOOK_SECRET)
      .update(raw)
      .digest('hex');

    const sig = signatureHeader || '';
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedError('Signature webhook tidak valid.');
    }
  }

  const key = (payload.invoice_no || payload.order_id || '').trim();
  if (!key) throw new BadRequestError('invoice_no atau order_id wajib disertakan.');

  const [ord] = await db
    .select()
    .from(orders)
    .where(or(eq(orders.invoiceNo, key), eq(orders.id, key)))
    .limit(1);

  if (!ord) throw new NotFoundError('Order tidak ditemukan.');

  const status = payload.status.toLowerCase();
  const now = new Date();

  if (status === 'paid' || status === 'settlement' || status === 'capture') {
    await db.transaction(async (tx) => {
      await tx
        .update(orders)
        .set({
          paymentStatus: 'paid',
          paidAt: ord.paidAt ?? now,
          externalPaymentId: payload.external_payment_id ?? ord.externalPaymentId,
        })
        .where(eq(orders.id, ord.id));

      await grantProgramEnrollment(tx, ord.userId, ord.programId, ord.id, now);
    });
  } else if (status === 'expired' || status === 'cancel' || status === 'deny') {
    await db
      .update(orders)
      .set({ paymentStatus: 'expired' })
      .where(eq(orders.id, ord.id));
  } else if (status === 'refund' || status === 'refunded') {
    await db
      .update(orders)
      .set({ paymentStatus: 'refunded' })
      .where(eq(orders.id, ord.id));
  }

  return { ok: true, invoice_no: ord.invoiceNo, processed_status: status };
}

export async function listAdminOrders(limit = 50) {
  const rows = await db
    .select({
      id: orders.id,
      invoice_no: orders.invoiceNo,
      name: users.name,
      email: users.email,
      whatsapp: users.whatsapp,
      program_title: orders.programTitle,
      amount: orders.amount,
      addon_print: orders.addonPrint,
      payment_method: orders.paymentMethod,
      payment_status: orders.paymentStatus,
      utm_source: orders.utmSource,
      created_at: orders.createdAt,
    })
    .from(orders)
    .innerJoin(users, eq(users.id, orders.userId))
    .orderBy(desc(orders.createdAt))
    .limit(limit);

  const formatted = rows.map((r) => ({
    ...r,
    // Dual keys so both AdminPage.jsx (`user_name`, `buyer_email`) and legacy tests (`name`, `email`) work seamlessly
    user_name: r.name,
    buyer_name: r.name,
    buyer_email: r.email,
    created_at: r.created_at.toISOString(),
  }));

  return {
    total: formatted.length,
    orders: formatted,
    rows: formatted,
  };
}

export async function updateOrderStatus(
  orderKey: string,
  nextStatus: 'paid' | 'pending' | 'expired' | 'refunded'
) {
  const [ord] = await db
    .select()
    .from(orders)
    .where(or(eq(orders.id, orderKey), eq(orders.invoiceNo, orderKey)))
    .limit(1);

  if (!ord) throw new NotFoundError('Transaksi tidak ditemukan.');

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({
        paymentStatus: nextStatus,
        paidAt: nextStatus === 'paid' ? (ord.paidAt ?? now) : ord.paidAt,
      })
      .where(eq(orders.id, ord.id));

    if (nextStatus === 'paid') {
      await grantProgramEnrollment(tx, ord.userId, ord.programId, ord.id, now);
    }
  });

  return {
    ok: true,
    id: ord.id,
    invoice_no: ord.invoiceNo,
    payment_status: nextStatus,
  };
}

export async function exportParticipantsCsv(): Promise<string> {
  const rows = await db
    .select({
      invoice_no: orders.invoiceNo,
      name: users.name,
      email: users.email,
      whatsapp: users.whatsapp,
      program_title: orders.programTitle,
      amount: orders.amount,
      payment_method: orders.paymentMethod,
      payment_status: orders.paymentStatus,
      utm_source: orders.utmSource,
      created_at: orders.createdAt,
    })
    .from(orders)
    .innerJoin(users, eq(users.id, orders.userId))
    .orderBy(desc(orders.createdAt));

  const escCsv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = [
    'Invoice',
    'Nama Santri',
    'Email',
    'WhatsApp',
    'Kelas',
    'Nominal (Rp)',
    'Metode',
    'Status',
    'Kanal UTM',
    'Tanggal',
  ].join(',');

  const body = rows
    .map((r) =>
      [
        r.invoice_no,
        r.name,
        r.email,
        r.whatsapp,
        r.program_title,
        r.amount,
        r.payment_method,
        r.payment_status,
        r.utm_source,
        r.created_at.toISOString(),
      ]
        .map(escCsv)
        .join(',')
    )
    .join('\r\n');

  return '\uFEFF' + header + '\r\n' + body;
}

export async function listPromos() {
  return db.select().from(promoCodes).orderBy(desc(promoCodes.createdAt));
}

export async function createPromo(dto: {
  code: string;
  discountPct: number;
  description: string;
  active: boolean;
  maxUses?: number | null;
  expiresAt?: string | null;
}) {
  const [created] = await db
    .insert(promoCodes)
    .values({
      code: dto.code.toUpperCase(),
      discountPct: dto.discountPct,
      description: dto.description,
      active: dto.active,
      maxUses: dto.maxUses ?? null,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
    })
    .returning();
  return created;
}

export async function deletePromo(code: string) {
  const [deleted] = await db
    .delete(promoCodes)
    .where(eq(promoCodes.code, code.toUpperCase()))
    .returning({ code: promoCodes.code });
  if (!deleted) throw new NotFoundError('Kode promo tidak ditemukan.');
  return { deleted: deleted.code };
}
