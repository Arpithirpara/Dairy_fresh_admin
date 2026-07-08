"use client";

import { useEffect, useState } from "react";
import styles from "../../add/addAdmin.module.css";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import API_URL from "../../../../../config";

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

// ✅ NAYA — normalize any casing/spacing variant to the exact dropdown option text
function normalizeRole(role) {
  if (!role) return "Sub Admin";
  const cleaned = role.trim().toLowerCase();
  if (cleaned === "super admin") return "Super Admin";
  if (cleaned === "sub admin") return "Sub Admin";
  return role; // fallback: leave as-is if it's something unexpected
}

function buildDefaultPermissions() {
  const perms = {};
  MODULES.forEach((mod) => {
    perms[mod] = { view: false, create: false, edit: false, delete: false };
  });
  perms["Products"].view = true; // fallback default
  return perms;
}

export default function EditAdmin() {
  const { id } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Sub Admin",
    status: "active",
  });
  const [permissions, setPermissions] = useState(buildDefaultPermissions());

  // ── FETCH ADMIN BY ID ──────────────────────────────
  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await fetch(`${API_URL}/api/addadmin/${id}`);
        const data = await res.json();
        const admin = data.data || data;

        setForm({
          name: admin.name || "",
          email: admin.email || "",
          password: "",
          role: normalizeRole(admin.role), // ✅ FIX — case-mismatch handle kiya
          status: admin.isActive === false ? "inactive" : "active",
        });

        if (admin.permissions) {
          // merge fetched permissions with defaults so missing modules don't break the table
          setPermissions((prev) => {
            const merged = { ...prev };
            MODULES.forEach((mod) => {
              if (admin.permissions[mod]) {
                merged[mod] = { ...merged[mod], ...admin.permissions[mod] };
              }
            });
            return merged;
          });
        }
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchAdmin();
  }, [id]);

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

  // ── SUBMIT (PUT) ──────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        isActive: form.status === "active",
        permissions,
      };

      // only send password if admin actually typed a new one
      if (form.password.trim()) {
        payload.password = form.password;
      }

      const res = await fetch(`${API_URL}/api/addadmin/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/dashboard/admin");
      } else {
        console.log("Error:", await res.text());
      }
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageHeader}>
        <Link href="/dashboard/admin" className={styles.backBtn}>
          ← Back
        </Link>
        <h2>Edit Admin</h2>
      </div>

      <form className={styles.card} onSubmit={handleSubmit}>
        <h3 className={styles.cardTitle}>Admin Details</h3>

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
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Leave blank to keep current password"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Role</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option>Sub Admin</option>
              <option>Super Admin</option>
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

          <button type="submit" className={styles.createBtn}>
            Update Admin
          </button>
        </div>
      </form>
    </div>
  );
}