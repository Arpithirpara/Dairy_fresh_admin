import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";

const API_BASE = "http://localhost:3002/api/product";

async function getProduct(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) return null;

    const json = await res.json();
    // Backend shape: { success: true, data: {...} }
    return json?.data ?? null;
  } catch (err) {
    console.error("Failed to fetch product:", err);
    return null;
  }
}

function formatCurrency(value) {
  if (value === undefined || value === null) return "—";
  return `₹${value.toLocaleString("en-IN")}`;
}

function formatDate(value) {
  try {
    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return value;
  }
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const discountedPrice =
    product.pdiscount > 0
      ? product.p_price - (product.p_price * product.pdiscount) / 100
      : null;

  const allImages = [product.p_img, ...(product.p_images || [])].filter(
    Boolean
  );

  return (
    <div className={styles.page}>
      {/* Top bar */}
      <header className={styles.topbar}>
        <span className={styles.topbarTitle}>{product.pname}</span>
        <div className={styles.topbarIcons}>
          <span className={styles.iconBtn} aria-hidden>
            🔔
          </span>
          <span className={styles.avatar}>P</span>
        </div>
      </header>

      <div className={styles.content}>
        {/* Heading */}
        <div className={styles.headingRow}>
          <Link href="/dashboard/products" className={styles.backLink}>
            ← Back
          </Link>
        </div>
        <div className={styles.headingMain}>
          <h1>{product.pname}</h1>
          <div className={styles.badges}>
            <span className={`${styles.badge} ${styles.badgeActive}`}>
              {product.pstock > 0 ? "active" : "out of stock"}
            </span>
            {product.pdiscount > 0 && (
              <span className={`${styles.badge} ${styles.badgeFeatured}`}>
                {product.pdiscount}% off
              </span>
            )}
          </div>
        </div>

        <div className={styles.grid}>
          {/* Left column */}
          <div className={styles.leftCol}>
            {/* Product Images */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>🖼️ Product Images</h2>
              <div className={styles.imageGrid}>
                {allImages.length > 0 ? (
                  allImages.map((img, i) => (
                    <div className={styles.imageBox} key={i}>
                      {i === 0 && (
                        <span className={styles.imageTag}>Primary</span>
                      )}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`${product.pname} ${i + 1}`}
                        className={styles.productImg}
                      />
                    </div>
                  ))
                ) : (
                  <div className={`${styles.imageBox} ${styles.imageBoxEmpty}`}>
                    No images uploaded
                  </div>
                )}
              </div>
            </section>

            {/* Description */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>📝 Description</h2>
              <div className={styles.descBlock}>
                <span className={styles.label}>Short Description</span>
                <p className={styles.value}>{product.pdescription || "—"}</p>
              </div>
              <div className={styles.descBlock}>
                <span className={styles.label}>Full Description</span>
                <p className={styles.value}>
                  {product.pdescription
                    ? product.pdescription
                    : "No description provided."}
                </p>
              </div>
            </section>

            {/* Variants */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>🏷️ Product Variants</h2>
              {product.variations && product.variations.length > 0 ? (
                <div className={styles.variants}>
                  {product.variations.map((v, i) => (
                    <div className={styles.variantRow} key={i}>
                      <span className={styles.variantLabel}>
                        {v.label || "Variant"}
                      </span>
                      <span>
                        SKU: <strong>{v.sku || "—"}</strong>
                      </span>
                      <span>
                        Price: <strong>{formatCurrency(v.price)}</strong>
                      </span>
                      <span>
                        Stock: <strong>{v.stock ?? "—"}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.variantRow}>
                  <span className={styles.variantLabel}>
                    {product.pweight} {product.pweightUnit}
                  </span>
                  <span>
                    SKU: <strong>{product._id ? product._id.slice(-6) : "—"}</strong>
                  </span>
                  <span>
                    Price: <strong>{formatCurrency(product.p_price)}</strong>
                  </span>
                  <span>
                    Stock: <strong>{product.pstock}</strong>
                  </span>
                </div>
              )}
            </section>
          </div>

          {/* Right column */}
          <div className={styles.rightCol}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>💰 Pricing &amp; Inventory</h2>
              <dl className={styles.kvList}>
                <div className={styles.kvRow}>
                  <dt>Price</dt>
                  <dd className={styles.strong}>
                    {formatCurrency(discountedPrice ?? product.p_price)}
                  </dd>
                </div>
                {discountedPrice !== null && (
                  <div className={styles.kvRow}>
                    <dt>Compare Price</dt>
                    <dd className={styles.strike}>
                      {formatCurrency(product.p_price)}
                    </dd>
                  </div>
                )}
                <div className={styles.kvRow}>
                  <dt>Discount</dt>
                  <dd>{product.pdiscount}%</dd>
                </div>
                <div className={styles.kvRow}>
                  <dt>Stock</dt>
                  <dd>{product.pstock} units</dd>
                </div>
                <div className={styles.kvRow}>
                  <dt>Weight</dt>
                  <dd>
                    {product.pweight} {product.pweightUnit}
                  </dd>
                </div>
                <div className={styles.kvRow}>
                  <dt>SKU</dt>
                  <dd className={styles.mono}>{product._id}</dd>
                </div>
              </dl>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>📂 Organization</h2>
              <dl className={styles.kvList}>
                <div className={styles.kvRow}>
                  <dt>Category</dt>
                  <dd className={styles.capitalize}>{product.pcategory?.name || product.pcategory}</dd>
                </div>
                <div className={styles.kvRow}>
                  <dt>Created</dt>
                  <dd>{formatDate(product.createdAt)}</dd>
                </div>
                <div className={styles.kvRow}>
                  <dt>Updated</dt>
                  <dd>{formatDate(product.updatedAt)}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
