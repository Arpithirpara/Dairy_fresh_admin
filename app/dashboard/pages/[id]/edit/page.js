"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import styles from "../../add/add.module.css";
import API_URL from "../../../../../config";

const CKEditor = dynamic(
  () => import("@ckeditor/ckeditor5-react").then((mod) => mod.CKEditor),
  { ssr: false }
);

import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

export default function EditCmsPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [form, setForm] = useState({
    name: "",
    slug: "",
    title: "",
    content: "",
    seoTitle: "",
    seoDescription: "",
    isActive: "active",
    image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ── FETCH EXISTING PAGE ──────────────────────────────
  useEffect(() => {
    if (!id) return;

    const fetchPage = async () => {
      try {
        const res = await fetch(`${API_URL}/api/footer/${id}`);
        const data = await res.json();
        console.log("GET page response:", data); // 👈 inspect this in browser console

        // backend response shape can vary — handle data.data OR data directly
        const p = data.data || data.page || data;

        if (p && (p._id || p.name)) {
          setForm({
            name: p.name || "",
            slug: p.slug || "",
            title: p.title || "",
            content: p.content || "",
            seoTitle: p.seoTitle || "",
            seoDescription: p.seoDescription || "",
            isActive:
              p.isActive === false || p.isActive === "inactive"
                ? "inactive"
                : "active",
            image: null,
          });
          if (p.image) setImagePreview(p.image);
        } else {
          console.log("Unexpected response shape, no page data found.");
        }
      } catch (error) {
        console.log("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "name" && {
        slug: value
          .toLowerCase()
          .trim()
          .replace(/\s+/g, "-")
          .replace(/[^\w-]/g, ""),
      }),
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch(`${API_URL}/api/footer/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          title: form.title,
          content: form.content,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          isActive: form.isActive === "active",
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Page Updated Successfully");
        router.push("/dashboard/pages");
      } else {
        alert(data.message);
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
        <p style={{ padding: "30px", color: "#000" }}>Loading…</p>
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
        <h2>Edit CMS Page</h2>
      </div>

      <form onSubmit={handleSubmit}>

        {/* IMAGE CARD — small, same layout as before */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Page Image</h3>

          {!imagePreview ? (
            <label className={`${styles.uploadZone} ${styles.uploadZoneSmall}`}>
              <span className={styles.uploadIcon}>🖼️</span>
              <span className={styles.uploadText}>Click to upload image</span>
              <span className={styles.uploadHint}>PNG, JPG, WEBP supported</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className={styles.hiddenInput}
              />
            </label>
          ) : (
            <div className={styles.previewWrapper}>
              <img
                src={imagePreview}
                alt="preview"
                className={`${styles.previewImage} ${styles.previewImageSmall}`}
              />
              <label className={styles.changeImageBtn}>
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className={styles.hiddenInput}
                />
              </label>
            </div>
          )}
        </div>

        {/* INFO CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Page Information</h3>

          <div className={styles.grid}>
            <div className={styles.formGroup}>
              <label>Page Name <span className={styles.required}>*</span></label>
              <input
                type="text"
                name="name"
                placeholder="Privacy Policy"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Slug</label>
              <input
                type="text"
                name="slug"
                placeholder="Auto-generated from name"
                value={form.slug}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Page Title</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Privacy Policy"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>SEO Title</label>
            <input
              type="text"
              name="seoTitle"
              placeholder="Meta title for search engines"
              value={form.seoTitle}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>SEO Description</label>
            <input
              type="text"
              name="seoDescription"
              placeholder="Meta description for search engines"
              value={form.seoDescription}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Status</label>
            <select
              name="isActive"
              value={form.isActive}
              onChange={handleChange}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* CONTENT CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Page Content</h3>
          <div className={styles.editorWrapper}>
            {!loading && (
              <CKEditor
                key={id}
                editor={ClassicEditor}
                data={form.content}
                onChange={(event, editor) => {
                  const data = editor.getData();
                  setForm((prev) => ({ ...prev, content: data }));
                }}
              />
            )}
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
            {saving ? "Saving…" : "Update Page"}
          </button>
        </div>

      </form>
    </div>
  );
}