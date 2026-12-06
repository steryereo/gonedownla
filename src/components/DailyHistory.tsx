import { addDays, format, parseISO } from "date-fns";

import styles from "../app/page.module.css";
import type { DailyUptime } from "@/db/query";
import { percent } from "@/lib/tahoeTime";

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
  const slots = Array.from({ length: span }, (_, i) => {
    const date = addDays(today, i - (span - 1));
    const key = format(date, "yyyy-MM-dd");
    const row = byDay.get(key);
    const pct = row ? percent(row.openCount, row.withinHoursCount) : null;
    return { key, date, pct, row };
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
              data-tip={
                s.pct === null
                  ? `${format(s.date, "EEE, MMM d")}: no planned-hours data`
                  : `${format(s.date, "EEE, MMM d")}: ${s.pct}% open`
              }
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
        {slots.map((s, i) => (
          <span key={s.key}>
            {i === slots.length - 1
              ? "Today"
              : (span - 1 - i) % 7 === 0
                ? format(s.date, "MMM d")
                : ""}
          </span>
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
                  <td>{format(s.date, "EEE, MMM d")}</td>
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
