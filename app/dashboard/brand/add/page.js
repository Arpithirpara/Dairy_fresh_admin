"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import API_URL from "../../../../config";
import styles from "./add.module.css";
import ImageCropModal from "../../components/imgcrop";
import { readFileAsDataUrl } from "../../components/imageCropUtils";

export default function AddBrand() {
  const router = useRouter();

  const [imagePreview, setImagePreview] = useState(null);
  const [cropImage, setCropImage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    isActive: "active",
    image: "",
  });

  // slug generator
  const generateSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "name" && { slug: generateSlug(value) }),
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    readFileAsDataUrl(file).then(setCropImage);
    e.target.value = "";
  };

  const handleUseCroppedImage = (image) => {
    setImagePreview(image);
    setForm((prev) => ({ ...prev, image }));
    setCropImage(null);
  };

  const removeImage = () => {
    setImagePreview(null);
    setForm((prev) => ({ ...prev, image: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_URL}/api/brand/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          isActive: form.isActive === "active",
        }),
      });

      const data = await res.json();

      if (data.success) {
        router.push("/dashboard/brand");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className={styles.pageWrapper}>

      {/* HEADER */}
      <div className={styles.pageHeader}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => router.push("/dashboard/brand")}
        >
          ← Back
        </button>

        <h2>Add Brand</h2>
      </div>

      <form onSubmit={handleSubmit}>

        {/* IMAGE CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Brand Image</h3>

          {!imagePreview ? (
            <label className={styles.uploadZone}>
              <span className={styles.uploadIcon}>🖼️</span>
              <span className={styles.uploadText}>Click to upload image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className={styles.hiddenInput}
              />
            </label>
          ) : (
            <div className={styles.previewWrapper}>
              <img src={imagePreview} className={styles.previewImage} />

              <button
                type="button"
                className={styles.removeBtn}
                onClick={removeImage}
              >
                Remove Image
              </button>
            </div>
          )}
        </div>

        {/* INFO CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Brand Information</h3>

          <div className={styles.formGroup}>
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Slug</label>
            <input
              type="text"
              name="slug"
              value={form.slug}
              onChange={handleChange}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea
              rows="4"
              name="description"
              value={form.description}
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

        {/* BUTTONS */}
        <div className={styles.modalActions}>

          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => router.push("/dashboard/brand")}
          >
            Cancel
          </button>

          <button type="submit" className={styles.createBtn}>
            Create Brand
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
