"use client";

import { useEffect, useState } from "react";
import API_URL from "../../../config";
import styles from "./admin.module.css";
import { useRouter } from "next/navigation";


export default function AdminUsers() {

  const router = useRouter();
  const [admins, setAdmins] = useState([]);
  const [filteredAdmins, setFilteredAdmins] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const getAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/addadmin/getall`);
      const data = await res.json();

      if (data.success) {
        setAdmins(data.data);
        setFilteredAdmins(data.data);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAdmins();
  }, []);

  useEffect(() => {
    let result = admins;

    // search
    if (search) {
      result = result.filter(
        (item) =>
          item.name
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          item.email
            .toLowerCase()
            .includes(search.toLowerCase())
      );
    }

    // role filter
    if (roleFilter !== "all") {
      result = result.filter(
        (item) =>
          item.role?.toLowerCase() === roleFilter
      );
    }

    setFilteredAdmins(result);

  }, [search, roleFilter, admins]);

  // ── DELETE ──────────────────────────────
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/addadmin/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (data.success) {
        setAdmins((prev) => prev.filter((a) => a._id !== id));
      } else {
        console.log("Delete failed:", data.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

 return (
  <div className={styles.container}>

    {/* Top Header */}
    <div className={styles.header}>
      <div>
        <h1>Admin Users</h1>
        <p>{filteredAdmins.length} Admin Users</p>
      </div>

       <button
      className={styles.addBtn}
      onClick={() => router.push("/dashboard/admin/add")}
    >
      + Add Admin
    </button>
    </div>

    {/* Search + Filter */}
    <div className={styles.filterSection}>

      <input
        type="text"
        placeholder="Search admin..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        className={styles.search}
      />

      <select
        className={styles.dropdown}
        value={roleFilter}
        onChange={(e) =>
          setRoleFilter(e.target.value)
        }
      >
        <option value="all">
          All Admin
        </option>

        <option value="super admin">
          Super Admin
        </option>

        <option value="sub admin">
          Sub Admin
        </option>

      </select>

    </div>

    {/* Table */}
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan={5}>Loading...</td>
            </tr>
          )}

                             {!loading && filteredAdmins.length === 0 && (
  <tr>
    <td colSpan={5} className={styles.emptyState}>
      <div className={styles.emptyContent}>
        <span className={styles.icon}>👤❌</span>
        <p>No admins found</p>
      </div>
    </td>
  </tr>
)}
          

          {!loading && filteredAdmins.map((admin) => (
            <tr key={admin._id}>
              <td>{admin.name}</td>
              <td>{admin.email}</td>
              <td>{admin.role}</td>
              <td>
                {admin.isActive
                  ? "Active"
                  : "Inactive"}
              </td>
              <td className={styles.actions}>
                <button
                  className={styles.editBtn}
                  onClick={() => router.push(`/dashboard/admin/${admin._id}/edit`)}
                >
                  Edit
                </button>
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDelete(admin._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>

  </div>
);
}