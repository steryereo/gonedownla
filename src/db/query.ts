import {
  count,
  desc,
  eq,
  and,
  gte,
  inArray,
  min,
  notIlike,
  sql,
} from "drizzle-orm";
import { db } from "./index";
import { statuses, type SelectStatus } from "./schema";
import { OPEN_STATUSES } from "@/lib/statusKinds";

// Inlined (not a bind param) so GROUP BY sees identical expressions
const TAHOE_TZ = sql.raw(`'America/Los_Angeles'`);

export async function getRecentStatuses(): Promise<SelectStatus[]> {
  return await db
    .select()
    .from(statuses)
    .orderBy(desc(statuses.created_at))
    .limit(10);
}

export interface UptimeStats {
  count: number;
  withinHoursCount: number;
  openCount: number;
  firstStatusDate: string;
}

// "scheduled" means the lift hasn't reached its opening time yet (e.g. the
// 8:45 poll most mornings, and Friday's later start), so it isn't downtime.
const withinHours = and(
  eq(statuses.within_hours, true),
  notIlike(statuses.status, "scheduled"),
);
const isOpen = and(withinHours, inArray(statuses.status, OPEN_STATUSES));

// Pass `since` to only count polls from that moment on
export async function getUptimeStats(since?: Date): Promise<UptimeStats> {
  const [result] = await db
    .select({
      count: count(),
      withinHoursCount:
        sql<number>`count(*) filter (where ${withinHours})`.mapWith(Number),
      openCount: sql<number>`count(*) filter (where ${isOpen})`.mapWith(Number),
      firstStatusDate: min(statuses.created_at),
    })
    .from(statuses)
    .where(since ? gte(statuses.created_at, since) : undefined);

  return {
    count: result?.count ?? 0,
    withinHoursCount: result?.withinHoursCount ?? 0,
    openCount: result?.openCount ?? 0,
    firstStatusDate: result?.firstStatusDate?.toISOString() ?? "",
  };
}

export async function insertStatus(
  status: string,
  within_hours: boolean,
): Promise<SelectStatus> {
  const result = await db
    .insert(statuses)
    .values({
      status,
      within_hours,
    })
    .returning();

  return result[0];
}

export interface DailyUptime {
  /** Tahoe calendar date, YYYY-MM-DD */
  day: string;
  withinHoursCount: number;
  openCount: number;
}

// Per-day uptime for the last `days` Tahoe calendar days (only days with polls)
export async function getDailyUptime(days = 30): Promise<DailyUptime[]> {
  const localDay = sql<string>`to_char(${statuses.created_at} at time zone ${TAHOE_TZ}, 'YYYY-MM-DD')`;

  const rows = await db
    .select({
      day: localDay,
      withinHoursCount:
        sql<number>`count(*) filter (where ${withinHours})`.mapWith(Number),
      openCount: sql<number>`count(*) filter (where ${isOpen})`.mapWith(Number),
    })
    .from(statuses)
    .where(
      gte(
        statuses.created_at,
        sql`(date_trunc('day', now() at time zone ${TAHOE_TZ}) - make_interval(days => ${days - 1})) at time zone ${TAHOE_TZ}`,
      ),
    )
    .groupBy(localDay)
    .orderBy(localDay);

  return rows;
}

// Every poll since midnight Tahoe time, oldest first
export async function getTodayStatuses(): Promise<SelectStatus[]> {
  return await db
    .select()
    .from(statuses)
    .where(
      gte(
        statuses.created_at,
        sql`date_trunc('day', now() at time zone ${TAHOE_TZ}) at time zone ${TAHOE_TZ}`,
      ),
    )
    .orderBy(statuses.created_at);
}
