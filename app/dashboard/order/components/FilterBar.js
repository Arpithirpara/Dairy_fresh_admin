import styles from "../order.module.css";

// अब FILTERS को local रख दिया है (mockData हट गया)
const FILTERS = ["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function FilterBar({ search, onSearch, activeFilter, onFilterChange }) {
  const filterChipClass = (f) => {
    if (activeFilter !== f) return styles.chip;

    const map = {
      All: styles.activeAll,
      Pending: styles.activePending,
      Processing: styles.activeProcessing,
      Delivered: styles.activeDelivered,
      Cancelled: styles.activeCancelled,
    };

    return `${styles.chip} ${map[f] || styles.active}`;
  };

  return (
    <div className={styles.filterBar}>
      <div className={styles.searchBox}>
        <span className={styles.searchIcon}>🔍</span>
        <input
          placeholder="Search by Order ID, customer, city..."
          value={search}
          onChange={onSearch}
        />
      </div>

      <div className={styles.filterChips}>
        {FILTERS.map((f) => (
          <button
            key={f}
            className={filterChipClass(f)}
            onClick={() => onFilterChange(f)}
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}