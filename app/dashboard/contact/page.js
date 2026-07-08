"use client";

import { useEffect, useState } from "react";
import styles from "./contact.module.css";
import { useRouter } from "next/navigation";
import API_URL from "../../../config";
import Pagination from "../pagination/components/pagination";

export default function ContactListPage() {
  const router = useRouter();

  const [contacts, setContacts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 1;

  const getContacts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/contact/getall`);
      const data = await res.json();

      if (data.success) {
        setContacts(data.data);
        setFiltered(data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getContacts();
  }, []);

  // RESET PAGE on filter/search
  useEffect(() => {
    setCurrentPage(1);
  }, [search, status, contacts]);

  // FILTER
  useEffect(() => {
    let result = [...contacts];

    if (search) {
      result = result.filter((item) =>
        item.fullName?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== "all") {
      result = result.filter(
        (item) => (item.status || "pending") === status
      );
    }

    setFiltered(result);
  }, [search, status, contacts]);

  // DELETE (safe pagination fix)
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;

    try {
      const res = await fetch(`${API_URL}/api/contact/delete/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        setContacts((prev) => {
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

  // PAGINATION
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentContacts = filtered.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.header}>
        <h1>Contact Messages</h1>

        {/* <button
          className={styles.addBtn}
          onClick={() => router.push("/dashboard/contact/add")}
        >
          + Add New
        </button> */}
      </div>

      {/* SEARCH + FILTER */}
      <div className={styles.searchRow}>
        <input
          type="text"
          placeholder="Search name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.search}
        />

        <div className={styles.filterGroup}>
          {["all", "pending", "inprocess", "completed"].map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={status === s ? styles.active : ""}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>

         <tbody>
  {currentContacts.length === 0 ? (
    <tr>
      <td colSpan="7" className={styles.noDataCell}>
        <div className={styles.noData}>
          <div className={styles.noDataIcon}>📭</div>
          <h3>No Contacts Found</h3>
          <p>No contact messages available right now.</p>
        </div>
      </td>
    </tr>
  ) : (
    currentContacts.map((item) => (
      <tr key={item._id}>
        <td>{item.fullName}</td>
        <td>{item.email}</td>
        <td>{item.phone}</td>
        <td>{item.subject}</td>

        <td>
          <span
            className={`${styles.badge} ${
              styles[item.status || "pending"]
            }`}
          >
            {item.status || "pending"}
          </span>
        </td>

        <td>{new Date(item.createdAt).toLocaleDateString()}</td>

        <td>
          <div className={styles.actionBtns}>
            <button
              className={styles.editBtn}
              onClick={() =>
                router.push(`/dashboard/contact/${item._id}/edit`)
              }
            >
              Edit
            </button>

            <button
              className={styles.deleteBtn}
              onClick={() => handleDelete(item._id)}
            >
              Delete
            </button>
          </div>
        </td>
      </tr>
    ))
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