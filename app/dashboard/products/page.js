"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import styles from "./product.module.css";
import ProductCard from "./components/ProductCard";
import API_URL from "../../../config";
import Pagination from "../pagination/components/pagination";

const ITEMS_PER_PAGE = 6;

export default function AdminProducts() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // FETCH
  const fetchProducts = useCallback(() => {
    fetch(`${API_URL}/api/product/getall`)
      .then((r) => r.json())
      .then((res) => setProducts(res.data || []))
      .catch((err) => console.log(err));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // RESET PAGE
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  // DELETE
  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/api/product/${id}`, {
        method: "DELETE",
      });

      setProducts((prev) => {
        const updated = prev.filter((p) => p._id !== id);

        const newTotalPages = Math.ceil(
          updated.length / ITEMS_PER_PAGE
        );

        if (currentPage > newTotalPages) {
          setCurrentPage(newTotalPages || 1);
        }

        return updated;
      });
    } catch (err) {
      console.log(err);
    }
  };

  // FILTER + SEARCH
  const filtered = products
    .filter((p) => {
      if (statusFilter === "active") return p.status === "active";
      if (statusFilter === "inactive") return p.status === "inactive";
      if (statusFilter === "draft") return p.status === "draft";
      return true;
    })
    .filter((p) => {
      const q = search.toLowerCase();
      return (
        p.pname.toLowerCase().includes(q) ||
        p.pcategory?.name?.toLowerCase().includes(q) ||
        p.pcategory?.toLowerCase?.().includes(q) ||
        p.categoryId?.name?.toLowerCase().includes(q) ||
        String(p.p_price).includes(q)
      );
    });

  // COUNTS
  const allCount = products.length;
  const activeCount = products.filter((p) => p.status === "active").length;
  const inactiveCount = products.filter((p) => p.status === "inactive").length;
  const draftCount = products.filter((p) => p.status === "draft").length;

  // PAGINATION
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <div className={styles.header}>
        <h1 className={styles.title}>📦 Admin Product Panel</h1>

        <button
          onClick={() => router.push("/dashboard/products/add")}
          className={styles.addBtn}
        >
          + Add Product
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className={styles.searchRow}>
        <input
          className={styles.search}
          placeholder="Search product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className={styles.statusBar}>
          {[
            ["all", allCount],
            ["active", activeCount],
            ["inactive", inactiveCount],
            ["draft", draftCount],
          ].map(([key, count]) => (
            <button
              key={key}
              className={`${styles.statusBtn} ${
                statusFilter === key ? styles.statusBtnActive : ""
              }`}
              onClick={() => setStatusFilter(key)}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)} ({count})
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Weight</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
  {paginated.length > 0 ? (
    paginated.map((p) => (
      <ProductCard
        key={p._id}
        product={p}
        onDelete={handleDelete}
        onUpdate={fetchProducts}
      />
    ))
  ) : (
  <tr>
  <td colSpan="7" className={styles.noDataCell}>
    <div className={styles.noData}>
      <div className={styles.noDataIcon}>📦</div>
      <h3>No Products Found</h3>
      <p>Try changing filters or add a new product.</p>
    </div>
  </td>
</tr>
  )}
</tbody>
        </table>

       
      </div>

      {/* REUSABLE PAGINATION */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
