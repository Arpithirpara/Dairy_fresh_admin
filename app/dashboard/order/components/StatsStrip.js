import styles from "../order.module.css";

export default function StatsStrip({ stats = {} }) {
  return (
    <div className={styles.statsStrip}>
      <div className={styles.statCard}>
        <div className={styles.statLabel}>Total Orders</div>
        <div className={styles.statValue}>{stats.total ?? 0}</div>
        <div className={`${styles.statBadge} ${styles.up}`}>
          ↑ 12.4% this month
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.statLabel}>Pending</div>
        <div className={styles.statValue}>{stats.pending ?? 0}</div>
        <div className={`${styles.statBadge} ${styles.down}`}>
          ↓ Needs action
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.statLabel}>Delivered</div>
        <div className={styles.statValue}>{stats.delivered ?? 0}</div>
        <div className={`${styles.statBadge} ${styles.up}`}>
          ↑ 8.1% this month
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.statLabel}>Total Revenue</div>
        <div className={styles.statValue}>
          ₹{((stats.revenue ?? 0) / 100000).toFixed(1)}L
        </div>
        <div className={`${styles.statBadge} ${styles.up}`}>
          ↑ Paid orders only
        </div>
      </div>
    </div>
  );
}