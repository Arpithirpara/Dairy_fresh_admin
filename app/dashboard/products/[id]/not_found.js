import Link from "next/link";
import styles from "./nofoundt.module.css";

export default function ProductNotFound() {
  return (
    <div className={styles.wrapper}>
      <h1 className={styles.title}>Product not found</h1>
      <p className={styles.subtitle}>
        This product doesn&apos;t exist or may have been deleted.
      </p>
      <Link href="/dashboard/products" className={styles.link}>
        ← Back to products
      </Link>
    </div>
  );
}