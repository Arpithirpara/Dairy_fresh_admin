"use client"

import { useState } from "react";
import styles from "./addAdmin.module.css";
import { useRouter } from "next/navigation";
import Link from "next/link";
import API_URL from "../../../../config";

const MODULES = [
  "Products",
  "Banners",
  "Customers",
  "Countries",
  "Contacts",
  "Blogs",
  "Settings",
  "Admins",
];

// modules where Create/Delete don't apply
const NO_CREATE_DELETE = ["Settings"];

const PERMISSION_KEYS = ["view", "create", "edit", "delete"];

function buildDefaultPermissions() {
  const perms = {};
  MODULES.forEach((mod) => {
    perms[mod] = { view: false, create: false, edit: false, delete: false };
  });
  perms["Products"].view = true; // matches screenshot default
  return perms;
}

export default function AddAdmin() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "sub admin",
    status: "active",
  });
  const [permissions, setPermissions] = useState(buildDefaultPermissions());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const togglePermission = (mod, key) => {
    if (NO_CREATE_DELETE.includes(mod) && (key === "create" || key === "delete")) return;
    setPermissions((prev) => ({
      ...prev,
      [mod]: { ...prev[mod], [key]: !prev[mod][key] },
    }));
  };

  // ── SUBMIT (POST) ──────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/addadmin/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          isActive: form.status === "active",
          permissions,
        }),
      });

      if (res.ok) {
        router.push("/dashboard/admin");
      } else {
        const text = await res.text();
        console.log("Error:", text);
        setError("Failed to create admin. Please try again.");
      }
    } catch (err) {
      console.log(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageHeader}>
        <Link href="/dashboard/admin" className={styles.backBtn}>
          ← Back
        </Link>
        <h2>Add Admin</h2>
      </div>

      <form className={styles.card} onSubmit={handleSubmit}>
        <h3 className={styles.cardTitle}>Admin Details</h3>

        {error && <p className={styles.errorText}>{error}</p>}

        <div className={styles.row}>
          <div className={styles.formGroup}>
            <label>
              Name <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>
              Email <span className={styles.required}>*</span>
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
            />
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.formGroup}>
            <label>
              Password <span className={styles.required}>*</span>
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Role</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="sub admin">Sub Admin</option>
              <option value="super admin">Super Admin</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>Status</label>
          <div className={styles.statusGroup}>
            <label className={styles.checkOption}>
              <input
                type="checkbox"
                checked={form.status === "active"}
                onChange={() => setForm((prev) => ({ ...prev, status: "active" }))}
              />
              <span>Active</span>
            </label>
            <label className={styles.checkOption}>
              <input
                type="checkbox"
                checked={form.status === "inactive"}
                onChange={() => setForm((prev) => ({ ...prev, status: "inactive" }))}
              />
              <span>Inactive</span>
            </label>
          </div>
        </div>

        <h3 className={styles.permissionsTitle}>Permissions</h3>

        <div className={styles.tableWrapper}>
          <table className={styles.permissionsTable}>
            <thead>
              <tr>
                <th className={styles.moduleCol}>Module</th>
                {PERMISSION_KEYS.map((key) => (
                  <th key={key}>{key.charAt(0).toUpperCase() + key.slice(1)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((mod) => (
                <tr key={mod}>
                  <td className={styles.moduleCol}>{mod}</td>
                  {PERMISSION_KEYS.map((key) => {
                    const disabled =
                      NO_CREATE_DELETE.includes(mod) && (key === "create" || key === "delete");
                    return (
                      <td key={key}>
                        {disabled ? (
                          <span className={styles.dash}>—</span>
                        ) : (
                          <input
                            type="checkbox"
                            checked={permissions[mod][key]}
                            onChange={() => togglePermission(mod, key)}
                            className={styles.permCheckbox}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.modalActions}>
          <Link href="/dashboard/admin" className={styles.cancelBtn}>
            Cancel
          </Link>

          <button type="submit" className={styles.createBtn} disabled={submitting}>
            {submitting ? "Creating..." : "Create Admin"}
          </button>
        </div>
      </form>
    </div>
  );
}