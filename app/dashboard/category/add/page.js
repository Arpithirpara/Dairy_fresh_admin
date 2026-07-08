"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import API_URL from "../../../../config";
import styles from "./add_form.module.css";
import ImageCropModal from "../../components/imgcrop";
import { readFileAsDataUrl } from "../../components/imageCropUtils";

export default function AddCategory() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    parentCategory: "",
    name: "",
    slug: "",
    subCategory: "",
    description: "",
    isActive: "active",
    image: "",
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [cropImage, setCropImage] = useState(null);

  // Fetch Categories
  useEffect(() => {
    const getCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/category/getall`);
        const data = await res.json();

        if (data.success && Array.isArray(data.data)) {
          setCategories(data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };

    getCategories();
  }, []);

  // Generate slug
  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  };

  // Input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "name" && {
        slug: generateSlug(value),
      }),
    }));
  };

  // Image change
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    readFileAsDataUrl(file).then(setCropImage);
    e.target.value = "";
  };

  const handleUseCroppedImage = (image) => {
    setForm((prev) => ({
      ...prev,
      image,
    }));
    setImagePreview(image);
    setCropImage(null);
  };

  // Remove image
  const handleRemoveImage = () => {
    setForm((prev) => ({
      ...prev,
      image: "",
    }));

    setImagePreview(null);
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_URL}/api/category/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          parentCategory: form.parentCategory || null,
          name: form.name,
          slug: form.slug,
          subCategories: form.subCategory.trim()
            ? [{ name: form.subCategory.trim() }]
            : [],
          description: form.description,
          isActive: form.isActive === "active",
          image: form.image,
        }),
      });

      const data = await res.json();

      if (data.success) {
        router.push("/dashboard/category");
      } else {
        console.log(data.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className={styles.page}>

      {/* Header */}
      <div className={styles.header}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => router.push("/dashboard/category")}
        >
          ← Back
        </button>

        <h1>Add Category</h1>
      </div>

      <form onSubmit={handleSubmit}>

        {/* Image Card */}
        <div className={styles.card}>
          <p className={styles.cardTitle}>
            Category Image
          </p>

          <input
            id="imageUpload"
            type="file"
            accept="image/*"
            className={styles.hiddenInput}
            onChange={handleImageChange}
          />

          {!imagePreview ? (
            <label
              htmlFor="imageUpload"
              className={styles.addImageBox}
            >
              <span className={styles.uploadIcon}>🖼️</span>
              <span className={styles.uploadText}>Click to upload image</span>
              <span className={styles.uploadHint}>PNG, JPG, WEBP supported</span>
            
            </label>
          ) : (
            <div className={styles.previewBox}>
              <img
                src={imagePreview}
                alt="Preview"
                className={styles.previewImage}
              />

              <button
                type="button"
                className={styles.removeBtn}
                onClick={handleRemoveImage}
              >
                ✕ Remove
              </button>
            </div>
          )}
        </div>

        {/* Category Info */}
        <div className={styles.card}>
          <p className={styles.cardTitle}>
            Category Information
          </p>

          {/* Parent Category */}
          <div className={styles.formGroup}>
            <label>Parent Category</label>

            <select
              name="parentCategory"
              value={form.parentCategory}
              onChange={handleChange}
            >
              <option value="">
                None (Main Category)
              </option>

              {categories.map((cat) => (
                <option
                  key={cat._id}
                  value={cat._id}
                >
                  {cat.name}
                </option>
              ))}
            </select>

            <span className={styles.hint}>
              Select parent category for subcategory
            </span>
          </div>

          {/* Name */}
          <div className={styles.formGroup}>
            <label>Name *</label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g Clothing"
              required
            />
          </div>

          {/* Sub Category */}
          <div className={styles.formGroup}>
            <label>Sub Category</label>

            <input
              type="text"
              name="subCategory"
              value={form.subCategory}
              onChange={handleChange}
              placeholder="e.g Flavored Milk"
            />
          </div>

          {/* Slug */}
          <div className={styles.formGroup}>
            <label>Slug</label>

            <input
              type="text"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              placeholder="Auto generated"
            />
          </div>

          {/* Description */}
          <div className={styles.formGroup}>
            <label>Description</label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
            />
          </div>

          {/* Status */}
          <div className={styles.formGroup}>
            <label>Status</label>

            <select
              name="isActive"
              value={form.isActive}
              onChange={handleChange}
            >
              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>
          </div>

        </div>

        {/* Buttons */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => router.push("/dashboard/category")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.createBtn}
          >
            Create Category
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
