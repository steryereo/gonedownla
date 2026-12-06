import styles from "../app/page.module.css";
import { formatTahoe } from "@/lib/tahoeTime";

function Pct({ value }: { value: number | null }) {
  return value === null ? <span className={styles.tileEmpty}>—</span> : <>{value}%</>;
}

export default function StatTiles({
  allTime,
  last7,
  today,
  count,
  since,
}: {
  allTime: number | null;
  last7: number | null;
  today: number | null;
  count: number;
  since: string;
}) {
  return (
    <section className={styles.tiles} aria-label="Uptime summary">
      <div className={`${styles.tile} ${styles.tileHero}`}>
        <p className={styles.tileLabel}>All-time uptime</p>
        <p className={styles.tileValue}>
          <Pct value={allTime} />
        </p>
        <p className={styles.tileNote}>
          {allTime === null ? "No polls during planned hours yet" : "Of polls during planned hours"}
        </p>
      </div>
      <div className={styles.tile}>
        <p className={styles.tileLabel}>Last 7 days</p>
        <p className={styles.tileValue}>
          <Pct value={last7} />
        </p>
      </div>
      <div className={styles.tile}>
        <p className={styles.tileLabel}>Today</p>
        <p className={styles.tileValue}>
          <Pct value={today} />
        </p>
      </div>
      <div className={styles.tile}>
        <p className={styles.tileLabel}>Tracking since</p>
        <p className={styles.tileValueSm}>{since ? formatTahoe(since, "MMM d, yyyy") : "—"}</p>
        <p className={styles.tileNote}>{count.toLocaleString("en-US")} checks</p>
      </div>
    </section>
  );
}
