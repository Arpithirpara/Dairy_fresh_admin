"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./edit.module.css";
import API_URL from "../../../../../config";

export default function EditCustomerPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
  });

  // ── FETCH EXISTING CUSTOMER ──────────────────────────────
  useEffect(() => {
    if (!id) return;

    const fetchCustomer = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API_URL}/api/users/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        console.log("GET customer response:", data);

        const c = data.data || data.user || data;

        if (c && (c._id || c.name)) {
          setForm({
            name: c.name || "",
            email: c.email || "",
            mobile: c.mobile || "",
          });
        } else {
          console.log("Unexpected response shape, no customer data found.");
        }
      } catch (error) {
        console.log("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/api/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          mobile: form.mobile,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Customer Updated Successfully");
        router.push("/dashboard/customer");
      } else {
        alert(data.message || "Update failed");
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.pageWrapper}>
        <p style={{ padding: "30px", color: "#000" }}>Loading customer…</p>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>

      {/* HEADER */}
      <div className={styles.pageHeader}>
        <button onClick={() => router.back()} className={styles.backBtn}>
          ← Back
        </button>
        <h2>Edit Customer</h2>
      </div>

      <form onSubmit={handleUpdate}>

        {/* INFO CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Customer Information</h3>

          <div className={styles.formGroup}>
            <label>Name <span className={styles.required}>*</span></label>
            <input
              type="text"
              name="name"
              placeholder="Customer full name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Email <span className={styles.required}>*</span></label>
            <input
              type="email"
              name="email"
              placeholder="email@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Mobile</label>
            <input
              type="text"
              name="mobile"
              placeholder="98765 43210"
              value={form.mobile}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* BUTTONS */}
        <div className={styles.modalActions}>
          <button
            type="button"
            onClick={() => router.back()}
            className={styles.cancelBtn}
          >
            Cancel
          </button>
          <button type="submit" className={styles.createBtn} disabled={saving}>
            {saving ? "Updating…" : "Update Customer"}
          </button>
        </div>

      </form>
    </div>
  );
}