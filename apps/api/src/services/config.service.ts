import { count, eq, sql } from 'drizzle-orm';
import { ACADEMY_META } from '@akademi/shared/data';
import { db } from '../db/index.js';
import {
  academySettings,
  lessons,
  orders,
  programs,
  users,
} from '../db/schema/index.js';

export async function getSettingsMap(): Promise<Record<string, unknown>> {
  const rows = await db.select().from(academySettings);
  const map: Record<string, unknown> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export async function getHealthStatus() {
  await db.execute(sql`SELECT 1`);
  const [[progCount], [lessonCount], [userCount], [orderCount]] = await Promise.all([
    db.select({ value: count() }).from(programs),
    db.select({ value: count() }).from(lessons),
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(orders),
  ]);

  return {
    ok: true,
    service: 'Akademi Taufiqul Mubtadiin API',
    database: 'postgresql-drizzle',
    uptimeSec: Math.floor(process.uptime()),
    counts: {
      programs: progCount?.value ?? 0,
      lessons: lessonCount?.value ?? 0,
      users: userCount?.value ?? 0,
      orders: orderCount?.value ?? 0,
    },
  };
}

export async function getPublicConfig() {
  const [settings, [risalah]] = await Promise.all([
    getSettingsMap(),
    db
      .select({
        quotaFilled: programs.quotaFilled,
        quotaTotal: programs.quotaTotal,
        price: programs.price,
        zoomLink: programs.zoomLink,
      })
      .from(programs)
      .where(eq(programs.id, 'prg_risalah_jamiah'))
      .limit(1),
  ]);

  return {
    academy: {
      ...ACADEMY_META,
      community:
        (settings.community_links as typeof ACADEMY_META.community) || ACADEMY_META.community,
      featuredEvent: {
        ...ACADEMY_META.featuredEvent,
        seatsFilled: risalah?.quotaFilled ?? ACADEMY_META.featuredEvent.seatsFilled,
        seatsTotal: risalah?.quotaTotal ?? ACADEMY_META.featuredEvent.seatsTotal,
        price: risalah?.price ?? ACADEMY_META.featuredEvent.price,
        zoomUrl: risalah?.zoomLink || ACADEMY_META.featuredEvent.zoomUrl,
      },
    },
    externalCheckoutLinks: (settings.external_checkout_links as Record<string, string>) || {},
    announcement: settings.announcement || null,
  };
}

export async function updateSettings(payload: {
  externalCheckoutLinks?: Record<string, unknown>;
  communityLinks?: Record<string, unknown>;
  announcement?: Record<string, unknown>;
}) {
  const entries: Array<[string, Record<string, unknown>]> = [];
  if (payload.externalCheckoutLinks) {
    entries.push(['external_checkout_links', payload.externalCheckoutLinks]);
  }
  if (payload.communityLinks) {
    entries.push(['community_links', payload.communityLinks]);
  }
  if (payload.announcement) {
    entries.push(['announcement', payload.announcement]);
  }

  for (const [key, value] of entries) {
    await db
      .insert(academySettings)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: academySettings.key,
        set: { value, updatedAt: new Date() },
      });
  }

  return getSettingsMap();
}
