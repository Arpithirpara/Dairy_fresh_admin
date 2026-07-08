"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import styles from "./add.module.css";

const CKEditor = dynamic(
  () => import("@ckeditor/ckeditor5-react").then((mod) => mod.CKEditor),
  { ssr: false }
);

import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

export default function AddCmsPage() {
  const router = useRouter();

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

    try {
      const res = await fetch("http://localhost:3002/api/footer/add", {
        method: "POST",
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
        alert("Page Added Successfully");
        router.push("/dashboard/pages");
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
        <button onClick={() => router.back()} className={styles.backBtn}>
          ← Back
        </button>
        <h2>Add CMS Page</h2>
      </div>

      <form onSubmit={handleSubmit}>

        {/* IMAGE CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Page Image</h3>

          {!imagePreview ? (
            <label className={styles.uploadZone}>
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
                className={styles.previewImage}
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
            <CKEditor
              editor={ClassicEditor}
              data={form.content}
              onChange={(event, editor) => {
                const data = editor.getData();
                setForm((prev) => ({ ...prev, content: data }));
              }}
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
          <button type="submit" className={styles.createBtn}>
            Save Page
          </button>
        </div>

      </form>
    </div>
  );
}