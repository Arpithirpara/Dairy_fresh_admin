"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./dashboard.module.css";
import API_URL from "../../config";

export default function DashboardPage() {
  const [products, setProducts] = useState([]);
  const router = useRouter();

  useEffect(() => {
    fetch(`${API_URL}/api/product`,)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.data || []);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  const activeProducts = products.filter(
    (item) => item.status?.toLowerCase() === "active"
  ).length;

  const draftProducts = products.filter(
    (item) => item.status?.toLowerCase() === "draft"
  ).length;

  return (
    <div className={styles.container}>
      {/* TOP STATS */}
      <div className={styles.statsGrid}>
        <div className={styles.card}>
          <h3>Total Product</h3>
          <p>{products.length}</p>
        </div>

        <div className={styles.card}>
          <h3>Active</h3>
          <p>{activeProducts}</p>
        </div>

        <div className={styles.card}>
          <h3>Draft</h3>
          <p>{draftProducts}</p>
        </div>

        <div className={styles.card}>
          <h3>Admin</h3>
          <p>1 Admin</p>
        </div>
      </div>

      {/* Recent Products */}
      <div className={styles.box}>
        <div className={styles.header}>
          <h3>🧾 Recent Products</h3>

          <button
            className={styles.viewBtn}
            onClick={() => router.push("/dashboard/products")}
          >
            View All
          </button>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {products.length > 0 ? (
              products.slice(0, 5).map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>₹{item.price}</td>
                  <td>{item.stock}</td>
                  <td>
                    <span
                      className={
                        item.status?.toLowerCase() === "active"
                          ? styles.active
                          : styles.draft
                      }
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className={styles.noData}>
                  No Products Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}