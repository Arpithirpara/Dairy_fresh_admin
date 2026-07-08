"use client";

import { useEffect, useState } from "react";
import API_URL from "../../../config";
import styles from "./brand.module.css";
import { useRouter } from "next/navigation";
import Pagination from "../pagination/components/pagination";

export default function BrandPage() {
  const router = useRouter();

  const [brands, setBrands] = useState([]);
  const [filteredBrands, setFilteredBrands] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 2;

  // Get Brands
  const getBrands = async () => {
    try {
      const res = await fetch(`${API_URL}/api/brand/getall`);
      const data = await res.json();

      if (data.success) {
        setBrands(data.data);
        setFilteredBrands(data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getBrands();
  }, []);

  // Search + Filter
  useEffect(() => {
    let result = [...brands];

    if (search) {
      result = result.filter((item) =>
        item.name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (filter !== "all") {
      result = result.filter((item) =>
        filter === "active" ? item.isActive : !item.isActive
      );
    }

    setFilteredBrands(result);
    setCurrentPage(1);
  }, [search, filter, brands]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredBrands.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentBrands = filteredBrands.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  // Edit
  const handleEdit = (id) => {
    router.push(`/dashboard/brand/${id}/edit`);
  };

  // Delete
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this brand?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${API_URL}/api/brand/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        setBrands((prev) => prev.filter((b) => b._id !== id));
        setFilteredBrands((prev) => prev.filter((b) => b._id !== id));

        const newTotalPages = Math.ceil(
          (filteredBrands.length - 1) / itemsPerPage
        );

        if (currentPage > newTotalPages) {
          setCurrentPage(newTotalPages || 1);
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.header}>
        <div>
          <h1>Brands</h1>
          <p>{filteredBrands.length} Total Brands</p>
        </div>

        <button
          className={styles.addBtn}
          onClick={() => router.push("/dashboard/brand/add")}
        >
          + Add Brand
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className={styles.actions}>
        <input
          type="text"
          placeholder="Search Brand..."
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className={styles.filterButtons}>
          <button
            className={`${styles.filterBtn} ${
              filter === "all" ? styles.activeFilter : ""
            }`}
            onClick={() => setFilter("all")}
          >
            All
          </button>

          <button
            className={`${styles.filterBtn} ${
              filter === "active" ? styles.activeFilter : ""
            }`}
            onClick={() => setFilter("active")}
          >
            Active
          </button>

          <button
            className={`${styles.filterBtn} ${
              filter === "inactive" ? styles.activeFilter : ""
            }`}
            onClick={() => setFilter("inactive")}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {currentBrands.length > 0 ? (
              currentBrands.map((brand) => (
                <tr key={brand._id}>
                  <td>{brand.name}</td>
                  <td>{brand.slug}</td>

                  <td>
                    <span
                      className={
                        brand.isActive
                          ? styles.active
                          : styles.inactive
                      }
                    >
                      {brand.isActive ? "✅ Active" : "❌ Inactive"}
                    </span>
                  </td>

                  <td>
                    {new Date(brand.createdAt).toLocaleDateString()}
                  </td>

                  <td>
                    <div className={styles.actionGroup}>
                      <button
                        className={styles.editBtn}
                        onClick={() => handleEdit(brand._id)}
                      >
                        Edit
                      </button>

                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(brand._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className={styles.noDataCell}>
  <div className={styles.noData}>
    <div className={styles.noDataIcon}>🏷️</div>
    <h3>No Brands Found</h3>
    <p>Try adding a new brand or change filters.</p>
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