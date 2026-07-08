"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./cmspage.module.css";
import API_URL from "../../../config";
import Pagination from "../pagination/components/pagination";

export default function CmsPage() {
  const router = useRouter();

  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 1;

  // GET ALL API
  useEffect(() => {
    const fetchPages = async () => {
      try {
        const res = await fetch(`${API_URL}/api/footer/getall`);
        const data = await res.json();

        if (data.success) {
          setPages(data.data);
        } else {
          alert(data.message);
        }
      } catch (error) {
        console.log(error);
        alert("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchPages();
  }, []);

  // reset page on search/filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filter]);

  // DELETE
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this page?")) return;

    try {
      const res = await fetch(`${API_URL}/api/footer/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        setPages((prev) => prev.filter((p) => p._id !== id));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong");
    }
  };

  // SEARCH + FILTER
  const filteredPages = pages.filter((item) => {
    const matchSearch =
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.slug?.toLowerCase().includes(search.toLowerCase()) ||
      item.title?.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === "all" ||
      (filter === "active" && item.isActive === true) ||
      (filter === "inactive" && item.isActive === false);

    return matchSearch && matchFilter;
  });

  // PAGINATION LOGIC
  const totalPages = Math.ceil(filteredPages.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentPages = filteredPages.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  if (loading) {
    return (
      <div className={styles.page}>
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Top Bar */}
      <div className={styles.topBar}>
        <div>
          <h1>CMS Pages</h1>
          <p>{filteredPages.length} total pages</p>
        </div>

        <button
          className={styles.addBtn}
          onClick={() => router.push("/dashboard/pages/add")}
        >
          + Add Page
        </button>
      </div>

      {/* Search & Filter */}
      <div className={styles.filterBox}>
        <input
          type="text"
          placeholder="Search name, title, slug..."
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className={styles.filterBtns}>
          <button
            className={filter === "all" ? styles.activeFilter : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={filter === "active" ? styles.activeFilter : ""}
            onClick={() => setFilter("active")}
          >
            Active
          </button>
          <button
            className={filter === "inactive" ? styles.activeFilter : ""}
            onClick={() => setFilter("inactive")}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>NAME</th>
              <th>SLUG</th>
              <th>TITLE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

   <tbody>
  {currentPages.length === 0 ? (
    <tr>
      <td colSpan={5} className={styles.noDataCell}>
        <div className={styles.noData}>
          <div className={styles.noDataIcon}>📄</div>
          <h3>No Pages Found</h3>
          <p>No pages available at the moment.</p>
        </div>
      </td>
    </tr>
  ) : (
    currentPages.map((item) => (
      <tr key={item._id}>
        <td>{item.name}</td>
        <td>{item.slug}</td>
        <td>{item.title}</td>

        <td>
          <span
            className={
              item.isActive
                ? styles.activeBadge
                : styles.inactiveBadge
            }
          >
            {item.isActive ? "Active" : "Inactive"}
          </span>
        </td>

        <td className={styles.actionBtns}>
          <Link
            href={`/dashboard/pages/${item._id}/edit`}
            className={styles.editBtn}
          >
            Edit
          </Link>

          <button
            className={styles.deleteBtn}
            onClick={() => handleDelete(item._id)}
          >
            Delete
          </button>
        </td>
      </tr>
    ))
  )}
</tbody>
        </table>
      </div>

      {/* PAGINATION COMPONENT */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}