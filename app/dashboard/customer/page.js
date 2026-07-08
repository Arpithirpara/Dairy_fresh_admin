"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./customer.module.css";
import API_URL from "../../../config";

export default function CustomersPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setCustomers(data.data || []);
    } catch (error) {
      console.log(error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/api/users/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setCustomers((prev) => prev.filter((c) => c._id !== id));
      }
    } catch (error) {
      console.log(error);
    }
  };

  // 🔎 SEARCH + FILTER
  const filteredCustomers = customers.filter((customer) => {
    const matchSearch =
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.mobile?.includes(searchTerm);

    const matchFilter =
      filter === "all"
        ? true
        : customer.status === filter;

    return matchSearch && matchFilter;
  });

  if (loading) return <p>Loading customers...</p>;

  return (
    <div className={styles.container}>
      {/* TOP */}
      <div className={styles.topBar}>
        <div>
          <h1>Customers</h1>
          <p>
            <b>{customers.length}</b> total customers
          </p>
        </div>

        <button
          className={styles.addBtn}
          onClick={() => router.push("/dashboard/customer/add")}
        >
          + Add Customer
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className={styles.searchRow}>
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />

        <div className={styles.filterGroup}>
          {["all", "active", "inactive", "blocked"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`${styles.filterBtn} ${
                filter === item ? styles.activeFilter : ""
              }`}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className={styles.tableContainer}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="5">
                  <div className={styles.noData}>
                    <div className={styles.noDataIcon}>👥</div>
                    <h3>No Customers Found</h3>
                    <p>No data matches your search/filter</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredCustomers.map((customer, index) => (
                <tr key={customer._id}>
                  <td>{index + 1}</td>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.mobile || "N/A"}</td>

                  <td>
                    <button
                      className={styles.editBtn}
                      onClick={() =>
                        router.push(
                          `/dashboard/customer/${customer._id}/edit`
                        )
                      }
                    >
                      Edit
                    </button>

                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(customer._id)}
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
    </div>
  );
}