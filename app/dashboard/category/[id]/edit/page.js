"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import API_URL from "../../../../../config";
import styles from "./edit.module.css";
import ImageCropModal from "../../../components/imgcrop";
import { readFileAsDataUrl } from "../../../components/imageCropUtils";

export default function EditCategory() {
  const { id } = useParams();
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [cropImage, setCropImage] = useState(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    subCategory: "",
    description: "",
    isActive: "active",
    image: "",
  });

  // FETCH CATEGORY BY ID
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/category/${id}`);
        const data = await res.json();
        const cat = data.data;

        setForm({
          name: cat.name || "",
          slug: cat.slug || "",
          subCategory: cat.subCategories?.[0]?.name || "",
          description: cat.description || "",
          isActive: cat.isActive ? "active" : "inactive",
          image: cat.image || "",
        });
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  // AUTO SLUG
  const generateSlug = (value) =>
    value.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "name" && { slug: generateSlug(value) }),
    }));
  };

  // IMAGE
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    readFileAsDataUrl(file).then(setCropImage);
    e.target.value = "";
  };

  const handleUseCroppedImage = (image) => {
    setForm((prev) => ({ ...prev, image }));
    setCropImage(null);
  };

  const removeImage = () => {
    setForm((prev) => ({ ...prev, image: "" }));
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const handleCancel = () => router.push("/dashboard/category");

  // UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/category/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          subCategories: form.subCategory.trim()
            ? [{ name: form.subCategory.trim() }]
            : [],
          description: form.description,
          image: form.image,
          isActive: form.isActive === "active",
        }),
      });
      if (res.ok) router.push("/dashboard/category");
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageHeader}>
        <button className={styles.backBtn} onClick={handleCancel}>← Back</button>
        <h2>Edit Category</h2>
      </div>

      <form onSubmit={handleSubmit}>
        {/* IMAGE CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Category Image</h3>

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
          <h3 className={styles.cardTitle}>Category Information</h3>

          <div className={styles.formGroup}>
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} />
          </div>

          <div className={styles.formGroup}>
            <label>Sub Category</label>
            <input
              name="subCategory"
              value={form.subCategory}
              onChange={handleChange}
              placeholder="e.g Flavored Milk"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Slug</label>
            <input name="slug" value={form.slug} onChange={handleChange} />
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Status</label>
            <select name="isActive" value={form.isActive} onChange={handleChange}>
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
            Update Category
          </button>
        </div>
      </form>
      {cropImage && (
        <ImageCropModal
          imageSrc={cropImage}
          onCancel={() => setCropImage(null)}
          onUseImage={handleUseCroppedImage}
          aspect={1}
        />
      )}
    </div>
  );
}
