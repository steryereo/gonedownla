import styles from "../app/page.module.css";
import { formatTahoeFullDate } from "@/lib/tahoeTime";

function Pct({ value }: { value: number | null }) {
  return value === null ? (
    <span className={styles.tileEmpty}>—</span>
  ) : (
    <>{value}%</>
  );
}

export default function StatTiles({
  today,
  season,
  seasonLabel,
  allTime,
  count,
  since,
}: {
  today: number | null;
  season: number | null;
  seasonLabel: string;
  allTime: number | null;
  count: number;
  since: string;
}) {
  return (
    <section className={styles.tiles} aria-label="Uptime during planned hours">
      <div className={styles.tile}>
        <p className={styles.tileLabel}>Today</p>
        <p className={styles.tileValue}>
          <Pct value={today} />
        </p>
        <p className={styles.tileNote}>Uptime during planned hours</p>
      </div>
      <div className={styles.tile}>
        <p className={styles.tileLabel}>Season</p>
        <p className={styles.tileValue}>
          <Pct value={season} />
        </p>
        <p className={styles.tileNote}>{seasonLabel}</p>
      </div>
      <div className={styles.tile}>
        <p className={styles.tileLabel}>All time</p>
        <p className={styles.tileValue}>
          <Pct value={allTime} />
        </p>
        <p className={styles.tileNote}>
          {since
            ? `Since ${formatTahoeFullDate(since)} · ${count.toLocaleString("en-US")} checks`
            : "No checks yet"}
        </p>
      </div>
    </section>
  );
}
