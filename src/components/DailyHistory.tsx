import { addDays, parseISO } from "date-fns";

import styles from "../app/page.module.css";
import type { DailyUptime } from "@/db/query";
import {
  formatDayKey,
  formatMonthDay,
  formatShortDay,
  percent,
} from "@/lib/tahoeTime";

// Label the axis once a week, counting back from today so today's week lines up
const AXIS_LABEL_EVERY_DAYS = 7;

interface Slot {
  key: string;
  date: Date;
  daysAgo: number;
  pct: number | null;
  row: DailyUptime | undefined;
}

function barTip(slot: Slot) {
  const day = formatShortDay(slot.date);
  if (slot.pct === null) return `${day}: no planned-hours data`;
  return `${day}: ${slot.pct}% open`;
}

function axisLabel(slot: Slot) {
  if (slot.daysAgo === 0) return "Today";
  if (slot.daysAgo % AXIS_LABEL_EVERY_DAYS === 0)
    return formatMonthDay(slot.date);
  return "";
}

export default function DailyHistory({
  days,
  todayKey,
  span = 30,
}: {
  days: DailyUptime[];
  todayKey: string;
  span?: number;
}) {
  const byDay = new Map(days.map((d) => [d.day, d]));
  const today = parseISO(todayKey);

  // One slot per calendar day, oldest first, including days without data
  const slots: Slot[] = Array.from({ length: span }, (_, i) => {
    const daysAgo = span - 1 - i;
    const date = addDays(today, -daysAgo);
    const key = formatDayKey(date);
    const row = byDay.get(key);
    const pct = row ? percent(row.openCount, row.withinHoursCount) : null;
    return { key, date, daysAgo, pct, row };
  });

  const withData = slots.filter((s) => s.pct !== null);
  if (withData.length === 0) {
    return (
      <p className={styles.emptyState}>
        No history yet. Daily uptime will show up here once checks start.
      </p>
    );
  }

  return (
    <div>
      <div
        className={styles.chart}
        role="img"
        aria-label="Daily uptime for the last 30 days, see table below"
      >
        <div className={styles.chartGrid} aria-hidden="true">
          {[100, 50, 0].map((g) => (
            <div
              key={g}
              className={styles.chartGridLine}
              style={{ bottom: `${g}%` }}
            >
              <span>{g}%</span>
            </div>
          ))}
        </div>
        <div className={styles.chartBars}>
          {slots.map((s) => (
            <div
              key={s.key}
              className={styles.chartSlot}
              tabIndex={0}
              data-tip={barTip(s)}
            >
              {s.pct === null ? (
                <div className={styles.chartNoData} />
              ) : (
                <div
                  className={`${styles.chartBar} ${s.key === todayKey ? styles.chartBarToday : ""}`}
                  style={{ height: `max(${s.pct}%, 3px)` }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.chartAxis} aria-hidden="true">
        {slots.map((s) => (
          <span key={s.key}>{axisLabel(s)}</span>
        ))}
      </div>

      <details className={styles.tableToggle}>
        <summary>Show as table</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Uptime</th>
              <th scope="col">Checks open / in planned hours</th>
            </tr>
          </thead>
          <tbody>
            {withData
              .slice()
              .reverse()
              .map((s) => (
                <tr key={s.key}>
                  <td>{formatShortDay(s.date)}</td>
                  <td>{s.pct}%</td>
                  <td>
                    {s.row!.openCount} / {s.row!.withinHoursCount}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
