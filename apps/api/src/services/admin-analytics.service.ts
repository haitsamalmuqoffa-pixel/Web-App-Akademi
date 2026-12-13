import { count, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { orders, userDownloadedMaps, users } from '../db/schema/index.js';

type CohortRow = {
  cohort_month: string;
  total_tasis_students: number;
  upgraded_to_tatwir: number;
  upgrade_rate_pct: number;
};

type FrictionRow = {
  segment_id: string;
  chapter: string;
  chapter_title: string;
  start_sec: number;
  pdf_page: number;
  rewind_cnt: number;
  translate_cnt: number;
  turath_cnt: number;
  friction_score: number;
};

type ChannelRow = {
  channel: string;
  orders: number;
  revenue: number;
};

type TopIbaratRow = {
  query_text: string;
  hits: number;
};

export async function getAdminAnalytics() {
  const [
    revRes,
    [userCount],
    [bundleCount],
    [mindmapExportsCount],
    channelRes,
    cohortsRes,
    frictionRes,
    topIbaratRes,
  ] = await Promise.all([
    db.execute<{ revenue: string; paid_orders: string }>(sql`
      SELECT COALESCE(SUM(amount), 0)::bigint AS revenue, COUNT(*)::int AS paid_orders
      FROM orders
      WHERE payment_status = 'paid'
    `),
    db.select({ value: count() }).from(users),
    db
      .select({ value: count() })
      .from(orders)
      .where(sql`${orders.programId} = 'prg_bundle_tasis' AND ${orders.paymentStatus} = 'paid'`),
    db.select({ value: count() }).from(userDownloadedMaps),

    db.execute<ChannelRow>(sql`
      SELECT utm_source AS channel, COUNT(*)::int AS orders, COALESCE(SUM(amount), 0)::int AS revenue
      FROM orders
      WHERE payment_status = 'paid'
      GROUP BY utm_source
      ORDER BY revenue DESC
    `),

    // Exact PostgreSQL CTE Cohort Query: Ta'sis -> Tatwir Upgrade Rate by Month (PRD 7.3)
    db.execute<CohortRow>(sql`
      WITH tasis_alumni AS (
        SELECT e.user_id, TO_CHAR(DATE_TRUNC('month', MIN(e.paid_at)), 'YYYY-MM') AS cohort_month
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
        t.cohort_month,
        COUNT(t.user_id)::int AS total_tasis_students,
        COUNT(u.user_id)::int AS upgraded_to_tatwir,
        ROUND(COUNT(u.user_id)::numeric / NULLIF(COUNT(t.user_id), 0) * 100, 1)::float AS upgrade_rate_pct
      FROM tasis_alumni t
      LEFT JOIN tatwir_upgraders u ON u.user_id = t.user_id
      GROUP BY t.cohort_month
      ORDER BY t.cohort_month DESC
    `),

    // Exact PostgreSQL Friction Score Heatmap: (0.4*Rewind) + (0.35*Translate) + (0.25*Turath) (PRD 7.3)
    db.execute<FrictionRow>(sql`
      SELECT
        s.segment_id,
        s.chapter_title AS chapter,
        s.chapter_title,
        s.start_sec,
        s.pdf_page,
        SUM(CASE WHEN e.event_type = 'rewind' THEN 1 ELSE 0 END)::int AS rewind_cnt,
        SUM(CASE WHEN e.event_type = 'translate' THEN 1 ELSE 0 END)::int AS translate_cnt,
        SUM(CASE WHEN e.event_type = 'turath' THEN 1 ELSE 0 END)::int AS turath_cnt,
        ROUND(
          (0.40 * SUM(CASE WHEN e.event_type = 'rewind' THEN 1 ELSE 0 END)) +
          (0.35 * SUM(CASE WHEN e.event_type = 'translate' THEN 1 ELSE 0 END)) +
          (0.25 * SUM(CASE WHEN e.event_type = 'turath' THEN 1 ELSE 0 END)),
          1
        )::float AS friction_score
      FROM lesson_pdf_syncs s
      LEFT JOIN user_learning_events e
        ON e.lesson_id = s.lesson_id
        AND e.video_timestamp BETWEEN s.start_sec AND s.end_sec
      WHERE s.lesson_id = 'lsn_risalah_jamiah_01'
      GROUP BY s.id
      ORDER BY friction_score DESC
    `),

    db.execute<TopIbaratRow>(sql`
      SELECT MIN(query_text) AS query_text, COUNT(*)::int AS hits
      FROM ibarat_search_logs
      GROUP BY LOWER(query_text)
      ORDER BY hits DESC
      LIMIT 6
    `),
  ]);

  const totalRevenue = Number(revRes.rows[0]?.revenue ?? 0);
  const paidOrders = Number(revRes.rows[0]?.paid_orders ?? 0);
  const totalStudents = userCount?.value ?? 0;
  const bundleOrders = bundleCount?.value ?? 0;
  const mindmapExports = mindmapExportsCount?.value ?? 0;

  const cohorts = cohortsRes.rows.map((r) => ({
    cohort_month: r.cohort_month,
    total_tasis_students: Number(r.total_tasis_students),
    upgraded_to_tatwir: Number(r.upgraded_to_tatwir),
    upgrade_rate_pct: Number(r.upgrade_rate_pct ?? 0),
  }));

  const totalTasis = cohorts.reduce((acc, c) => acc + c.total_tasis_students, 0);
  const totalUpgraded = cohorts.reduce((acc, c) => acc + c.upgraded_to_tatwir, 0);
  const overallConversionPct = totalTasis ? Math.round((totalUpgraded / totalTasis) * 1000) / 10 : 0;

  const friction = frictionRes.rows.map((f) => ({
    ...f,
    rewind_cnt: Number(f.rewind_cnt),
    translate_cnt: Number(f.translate_cnt),
    turath_cnt: Number(f.turath_cnt),
    friction_score: Number(f.friction_score ?? 0),
  }));

  return {
    summary: {
      totalRevenue,
      paidOrders,
      totalStudents,
      totalUsers: totalStudents, // Alias expected by AdminPage.jsx
      bundleAttachmentPct: paidOrders ? Math.round((bundleOrders / paidOrders) * 100) : 0,
      mindmapExports,
    },
    cohort: {
      totalTasis,
      totalUpgraded,
      conversionPct: overallConversionPct,
    },
    channelBreakdown: channelRes.rows.map((c) => ({
      channel: c.channel,
      orders: Number(c.orders),
      revenue: Number(c.revenue),
    })),
    cohorts,
    friction,
    frictionHeatmap: friction, // Alias expected by AdminPage.jsx
    topIbarat: topIbaratRes.rows.map((t) => ({
      query_text: t.query_text,
      hits: Number(t.hits),
    })),
  };
}
