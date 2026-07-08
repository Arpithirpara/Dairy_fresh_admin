"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API_URL from "../../../config";
import styles from "./category.module.css";
import Pagination from "../pagination/components/pagination";

export default function CategoryPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // GET ALL
  const getCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/api/category/getall`);
      const data = await res.json();
      setCategories(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  // RESET PAGE
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  // DELETE
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/category/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setCategories((prev) => {
          const updated = prev.filter((c) => c._id !== id);

          const newTotalPages = Math.ceil(
            updated.length / itemsPerPage
          );

          if (currentPage > newTotalPages) {
            setCurrentPage(newTotalPages || 1);
          }

          return updated;
        });
      }
    } catch (err) {
      console.log(err);
    }
  };

  // FILTER
  const filtered = categories
    .filter((c) =>
      c.name?.toLowerCase().includes(search.toLowerCase())
    )
    .filter((c) => {
      if (statusFilter === "active") return c.isActive;
      if (statusFilter === "inactive") return !c.isActive;
      return true;
    });

  // PAGINATION
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentCategories = filtered.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  return (
    <div className={styles.page}>
      {/* TOP BAR */}
      <div className={styles.topBar}>
        <div>
          <h1>Category</h1>
          <p>{categories.length} total categories</p>
        </div>

        <button
          className={styles.addBtn}
          onClick={() => router.push("/dashboard/category/add")}
        >
          + Add Category
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className={styles.searchRow}>
        <input
          type="text"
          placeholder="Search category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />

        <div className={styles.statusBar}>
          <button
            className={`${styles.statusBtn} ${
              statusFilter === "all" ? styles.statusBtnActive : ""
            }`}
            onClick={() => setStatusFilter("all")}
          >
            All
          </button>

          <button
            className={`${styles.statusBtn} ${
              statusFilter === "active" ? styles.statusBtnActive : ""
            }`}
            onClick={() => setStatusFilter("active")}
          >
            Active
          </button>

          <button
            className={`${styles.statusBtn} ${
              statusFilter === "inactive" ? styles.statusBtnActive : ""
            }`}
            onClick={() => setStatusFilter("inactive")}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* TABLE */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Description</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {currentCategories.length > 0 ? (
            currentCategories.map((cat) => (
              <tr key={cat._id}>
                <td>
                  <div className={styles.nameCell}>
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className={styles.categoryImage}
                    />
                    <span>{cat.name}</span>
                  </div>
                </td>

                <td>{cat.slug}</td>

                <td>
                  {cat.description
                    ? cat.description.slice(0, 40) + "..."
                    : "-"}
                </td>

                <td>
                  <span
                    className={
                      cat.isActive
                        ? styles.activeStatus
                        : styles.inactiveStatus
                    }
                  >
                    {cat.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td>
                  <button
                    className={styles.editBtn}
                    onClick={() =>
                      router.push(`/dashboard/category/${cat._id}/edit`)
                    }
                  >
                    Edit
                  </button>

                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(cat._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className={styles.noDataCell}>
  <div className={styles.noData}>
    <div className={styles.noDataIcon}>📂</div>
    <h3>No Categories Found</h3>
    <p>No categories available at the moment.</p>
  </div>
</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* REUSABLE PAGINATION */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}