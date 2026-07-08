"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./edit.module.css";
import API_URL from "../../../../../config";

export default function EditBannerPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    type: "hero",
    link: "",
    isActive: "active",
    image: "",
  });

  const [loading, setLoading] = useState(true);

  // ── FETCH BANNER BY ID ──────────────────────────────
  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const res = await fetch(`${API_URL}/api/benner/${id}`);
        const data = await res.json();
        const banner = data.data || data;

        setForm({
          ...banner,
          isActive: banner.isActive ? "active" : "inactive",
        });
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchBanner();
  }, [id]);

  // ── IMAGE HANDLE ──────────────────────────────
  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, image: reader.result }));
    };
    if (file) reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setForm((prev) => ({ ...prev, image: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  // ── SUBMIT (PUT) ──────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/benner/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          isActive: form.isActive === "active",
        }),
      });

      if (res.ok) {
        router.push("/dashboard/Benner");
      } else {
        console.log("Error:", await res.text());
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleCancel = () => router.push("/dashboard/Benner");

  if (loading) return <p>Loading...</p>;

  return (
  <div className={styles.pageWrapper}>
    <div className={styles.pageHeader}>
      <button className={styles.backBtn} onClick={handleCancel}>← Back</button>
      <h2>Edit Banner</h2>
    </div>

    <form onSubmit={handleSubmit}>
      {/* IMAGE CARD */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Banner Image</h3>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImage}
          className={styles.hiddenInput}
        />

        {!form.image && (
          <div className={styles.uploadZone} onClick={() => fileInputRef.current.click()}>
            <span className={styles.uploadIcon}>✦</span>
            <span className={styles.uploadText}>Upload Image</span>
            <span className={styles.uploadHint}>Click to browse</span>
          </div>
        )}

        {form.image && (
          <div className={styles.previewWrapper}>
            <img
              src={form.image}
              alt="preview"
              className={styles.previewImage}
              onClick={() => fileInputRef.current.click()}
              title="Click to change image"
            />
            <div style={{ display: "flex", gap: "10px" }}>
              <button type="button" className={styles.changeImageBtn} onClick={() => fileInputRef.current.click()}>
                Change Image
              </button>
              <button type="button" className={styles.removeBtn} onClick={removeImage}>
                Remove
              </button>
            </div>
          </div>
        )}
      </div>

      {/* INFO CARD */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Banner Information</h3>

        <div className={styles.formGroup}>
          <label>Banner Name</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label>Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="hero">Hero</option>
            <option value="hero_second">Hero Second</option>
            <option value="popup">Popup</option>
            <option value="sidebar">Sidebar</option>
            <option value="banner">Banner</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Subtitle</label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />
        </div>

        <div className={styles.formGroup}>
          <label>Link URL</label>
          <input
            type="text"
            placeholder="https://example.com"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
        </div>

        <div className={styles.formGroup}>
          <label>Status</label>
          <select
            value={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* BUTTONS */}
      <div className={styles.modalActions}>
        <button type="button" onClick={handleCancel} className={styles.cancelBtn}>
          Cancel
        </button>
        <button type="submit" className={styles.createBtn}>
          Update Banner
        </button>
      </div>
    </form>
  </div>
);
}