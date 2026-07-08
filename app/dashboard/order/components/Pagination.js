import { useMemo } from "react";
import styles from "../order.module.css";

const ROWS_PER_PAGE = 8; // moved locally or ideally from constants file

export default function Pagination({ currentPage, totalCount, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / ROWS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

    if (safePage <= 4)
      return [1, 2, 3, 4, 5, "...", totalPages];

    if (safePage >= totalPages - 3)
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];

    return [1, "...", safePage - 1, safePage, safePage + 1, "...", totalPages];
  }, [totalPages, safePage]);

  const from = Math.min((safePage - 1) * ROWS_PER_PAGE + 1, totalCount);
  const to = Math.min(safePage * ROWS_PER_PAGE, totalCount);

  return (
    <div className={styles.paginationBar}>
      <div className={styles.paginationInfo}>
        Showing <strong>{from}</strong>–<strong>{to}</strong> of{" "}
        <strong>{totalCount}</strong> orders
      </div>

      <div className={styles.paginationControls}>
        <button
          className={styles.pageBtn}
          disabled={safePage === 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          ‹ Prev
        </button>

        {pageNumbers.map((p, idx) =>
          p === "..." ? (
            <span key={`dots-${idx}`} className={styles.pageDots}>…</span>
          ) : (
            <button
              key={p}
              className={`${styles.pageBtn} ${safePage === p ? styles.activePage : ""}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          )
        )}

        <button
          className={styles.pageBtn}
          disabled={safePage === totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next ›
        </button>
      </div>
    </div>
  );
}