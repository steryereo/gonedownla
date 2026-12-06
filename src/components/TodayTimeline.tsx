import styles from "../app/page.module.css";
import type { SelectStatus } from "@/db/schema";
import { prettyStatus, statusKind, type StatusKind } from "@/lib/statusKinds";
import { clockToMinutes, tahoeMinutes } from "@/lib/tahoeTime";

const POLL_MINUTES = 5;

const KIND_LABEL: Record<StatusKind, string> = {
  open: "Open",
  hold: "On hold",
  closed: "Closed",
  scheduled: "Not open yet",
};

function fmt(min: number) {
  const h24 = Math.floor(min / 60) % 24;
  const m = Math.round(min % 60);
  const h = h24 % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
}

function fmtDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

interface Run {
  kind: StatusKind;
  label: string;
  start: number;
  end: number;
}

export default function TodayTimeline({
  polls,
  plannedOpen,
  plannedClose,
  now,
}: {
  polls: SelectStatus[];
  plannedOpen: string | null;
  plannedClose: string | null;
  now: string;
}) {
  const open = plannedOpen ? clockToMinutes(plannedOpen) : null;
  const close = plannedClose ? clockToMinutes(plannedClose) : null;
  const nowMin = tahoeMinutes(now);

  // Window: 7 AM–6 PM, widened to fit the planned hours if needed
  const start = Math.min(7 * 60, open ?? Infinity);
  const end = Math.max(18 * 60, close ?? -Infinity);
  const span = end - start;
  const pos = (min: number) =>
    `${((Math.min(Math.max(min, start), end) - start) / span) * 100}%`;
  const width = (a: number, b: number) =>
    `${((Math.min(b, end) - Math.max(a, start)) / span) * 100}%`;

  // Collapse consecutive polls with the same status into runs
  const runs: Run[] = [];
  polls.forEach((poll, i) => {
    if (!poll.created_at) return;
    const t = tahoeMinutes(poll.created_at);
    const next = polls[i + 1]?.created_at;
    const tEnd = next
      ? Math.min(tahoeMinutes(next), t + POLL_MINUTES * 3)
      : Math.min(t + POLL_MINUTES, nowMin);
    if (tEnd <= start || t >= end) return;
    const kind = statusKind(poll.status);
    const last = runs[runs.length - 1];
    if (last && last.kind === kind && Math.abs(last.end - t) < 1)
      last.end = tEnd;
    else
      runs.push({
        kind,
        label: prettyStatus(poll.status),
        start: t,
        end: tEnd,
      });
  });

  // Summary: how much of the planned window so far was actually open
  let plannedSoFar = 0;
  let openInPlanned = 0;
  if (open !== null && close !== null) {
    plannedSoFar = Math.max(0, Math.min(nowMin, close) - open);
    for (const r of runs) {
      if (r.kind !== "open") continue;
      openInPlanned += Math.max(
        0,
        Math.min(r.end, close, nowMin) - Math.max(r.start, open),
      );
    }
  }

  const ticks: number[] = [];
  for (let m = Math.ceil(start / 120) * 120; m <= end; m += 120) ticks.push(m);

  const kindsShown = Array.from(new Set(runs.map((r) => r.kind)));

  return (
    <div>
      <p className={styles.timelineSummary}>
        {open === null || close === null
          ? "No planned hours today."
          : plannedSoFar === 0
            ? `Planned to open at ${plannedOpen}.`
            : runs.length === 0
              ? "No checks recorded today."
              : `Open ${fmtDuration(openInPlanned)} of ${fmtDuration(plannedSoFar)} planned${close !== null && nowMin < close ? " so far" : ""}.`}
      </p>

      <div className={styles.timeline}>
        <div className={styles.timelineRow}>
          <span className={styles.timelineRowLabel}>Planned</span>
          <div className={styles.timelineTrack}>
            {open !== null && close !== null && (
              <div
                className={styles.plannedBand}
                style={{ left: pos(open), width: width(open, close) }}
                tabIndex={0}
                data-tip={`Planned: ${plannedOpen} – ${plannedClose}`}
              >
                <span>
                  {plannedOpen} – {plannedClose}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.timelineRow}>
          <span className={styles.timelineRowLabel}>Actual</span>
          <div className={styles.timelineTrack}>
            {runs.map((r) => (
              <div
                key={r.start}
                className={`${styles.actualRun} ${styles[`bg_${r.kind}`]}`}
                style={{ left: pos(r.start), width: width(r.start, r.end) }}
                tabIndex={0}
                data-tip={`${r.label} · ${fmt(r.start)} – ${fmt(r.end)}`}
              />
            ))}
            {runs.length > 0 && open !== null && close !== null && (
              <>
                {/* Fade the parts of the day outside planned hours */}
                <div
                  className={styles.offHours}
                  style={{ left: 0, width: pos(open) }}
                />
                <div
                  className={styles.offHours}
                  style={{ left: pos(close), right: 0 }}
                />
              </>
            )}
            {runs.length === 0 && (
              <span className={styles.timelineEmpty}>No checks yet today</span>
            )}
          </div>
        </div>

        <div className={styles.timelineAxis}>
          {ticks.map((m) => (
            <span key={m} style={{ left: pos(m) }}>
              {fmt(m).replace(":00", "")}
            </span>
          ))}
        </div>

        {nowMin > start && nowMin < end && (
          <div
            className={styles.nowLine}
            style={{
              left: `calc(var(--label-w) + (100% - var(--label-w)) * ${(nowMin - start) / span})`,
            }}
          >
            <span>Now</span>
          </div>
        )}
      </div>

      {kindsShown.length > 0 && (
        <ul className={styles.legend} aria-label="Legend">
          {(["open", "hold", "closed", "scheduled"] as StatusKind[])
            .filter((k) => kindsShown.includes(k))
            .map((k) => (
              <li key={k}>
                <span
                  className={`${styles.legendSwatch} ${styles[`bg_${k}`]}`}
                  aria-hidden="true"
                />
                {KIND_LABEL[k]}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
