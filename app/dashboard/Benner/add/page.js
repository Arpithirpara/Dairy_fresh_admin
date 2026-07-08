"use client";

import { useState } from "react";
import ImageCropModal from "../../components/imgcrop";
import styles from "./add.module.css";
import API_URL from "../../../../config";
import { useRouter } from "next/navigation";
import { couldStartTrivia } from "typescript";

export default function AddBanner({ onClose, onSave }) {
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    type: "hero",
    link: "",
    isActive: "active",
    image: "",
  });


  const router=useRouter();

const handleImage = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => {
    setForm((prev) => ({ ...prev, image: reader.result }));
  };
  reader.readAsDataURL(file);
};

  


  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API_URL}/api/benner/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: form.title,
        subtitle: form.subtitle,
        type: form.type,
        link: form.link,
        image: form.image,
        isActive: form.isActive === "active",
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert("Banner Created Successfully");

      router.push("/dashboard/Banner");
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.log(error);
    alert("Something went wrong");
  }
};

  return (
    <div className={styles.pageWrapper}>

      {/* HEADER */}
      <div className={styles.pageHeader}>
        <button
  type="button"
  onClick={() => router.push("/dashboard/Benner")}
  className={styles.backBtn}
>
  ← Back
</button>
        <h2>Add Banner</h2>
      </div>

      <form onSubmit={handleSubmit}>

        {/* IMAGE CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Banner Image</h3>

          {!form.image ? (
            <label className={styles.uploadZone}>
              <span className={styles.uploadIcon}>🖼️</span>
              <span className={styles.uploadText}>Click to upload image</span>
              <span className={styles.uploadHint}>PNG, JPG, WEBP supported</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                className={styles.hiddenInput}
              />
            </label>
          ) : (
            <div className={styles.previewWrapper}>
              <img
                src={form.image}
                alt="preview"
                className={styles.previewImage}
              />
              <label className={styles.changeImageBtn}>
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  className={styles.hiddenInput}
                />
              </label>
            </div>
          )}
        </div>

        {/* INFO CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Banner Information</h3>

          <div className={styles.formGroup}>
            <label>Banner Name <span className={styles.required}>*</span></label>
            <input
              type="text"
              value={form.title}
              placeholder="e.g. Summer Sale"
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
              placeholder="e.g. Shop now and save big"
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
              <button
                 type="button"
                 onClick={() => router.push("/dashboard/Benner")}
                 className={styles.cancelBtn}>Cancel
               </button>
               
          <button type="submit" className={styles.createBtn}>
            Create Banner
          </button>
        </div>

      </form>

      

    </div>
  );
}