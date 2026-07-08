"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import API_URL from "../../../../../config";
import styles from "../../add/add.module.css";
import ImageCropModal from "../../../components/imgcrop";
import { readFileAsDataUrl } from "../../../components/imageCropUtils";

export default function EditBrand() {
  const router = useRouter();
  const { id } = useParams();

  const [imagePreview, setImagePreview] = useState(null);
  const [cropImage, setCropImage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    isActive: "active",
    image: "",
  });

  // Load brand data
  useEffect(() => {
    getBrand();
  }, []);

  const getBrand = async () => {
    try {
      const res = await fetch(
        `${API_URL}/api/brand/getall`
      );

      const data = await res.json();

      const brand = data.data.find(
        (item) => item._id === id
      );

      if (brand) {
        setForm({
          name: brand.name || "",
          slug: brand.slug || "",
          description:
            brand.description || "",
          isActive: brand.isActive
            ? "active"
            : "inactive",
          image: brand.image || "",
        });

        setImagePreview(
          brand.image
        );
      }

    } catch (error) {
      console.log(error);
    }
  };

  // input
  const handleChange = (e) => {
    const { name, value } =
      e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // image
  const handleImageChange = (
    e
  ) => {
    const file =
      e.target.files[0];

    if (!file) return;

    readFileAsDataUrl(file).then(setCropImage);
    e.target.value = "";
  };

  const handleUseCroppedImage = (image) => {
    setImagePreview(image);
    setForm((prev) => ({
      ...prev,
      image,
    }));
    setCropImage(null);
  };

  const removeImage = () => {
    setImagePreview(null);

    setForm((prev) => ({
      ...prev,
      image: "",
    }));
  };

  // Update
  const handleSubmit = async (
    e
  ) => {

    e.preventDefault();

    try {

      const res =
        await fetch(
          `${API_URL}/api/brand/${id}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                ...form,

                isActive:
                  form.isActive ===
                  "active",
              }),
          }
        );

      const data =
        await res.json();

      if (
        data.success
      ) {
        router.push(
          "/dashboard/brand"
        );
      }

    } catch (
      error
    ) {
      console.log(
        error
      );
    }

  };

  return (
    <div className={styles.pageWrapper}>

      <div className={styles.pageHeader}>

        <button
          className={styles.backBtn}
          onClick={() =>
            router.push(
              "/dashboard/brand"
            )
          }
        >
          ← Back
        </button>

        <h2>Edit Brand</h2>

      </div>

      <form onSubmit={handleSubmit}>

        {/* IMAGE */}

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>
            Brand Image
          </h3>

          {!imagePreview ? (

            <label className={styles.uploadZone}>
              <span>
                Upload Image
              </span>

              <input
                type="file"
                className={styles.hiddenInput}
                accept="image/*"
                onChange={
                  handleImageChange
                }
              />
            </label>

          ) : (

            <div className={styles.previewWrapper}>
              <img
                src={
                  imagePreview
                }
                className={styles.previewImage}
              />

              <button
                type="button"
                onClick={
                  removeImage
                }
                className={styles.removeBtn}
              >
                Remove Image
              </button>

            </div>

          )}
        </div>

        {/* INFO */}

        <div className={styles.card}>

          <h3 className={styles.cardTitle}>
            Brand Information
          </h3>

          <div className={styles.formGroup}>
            <label>Name</label>

            <input
              name="name"
              value={
                form.name
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className={styles.formGroup}>
            <label>Slug</label>

            <input
              name="slug"
              value={
                form.slug
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>

            <textarea
              rows="4"
              name="description"
              value={
                form.description
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className={styles.formGroup}>
            <label>Status</label>

            <select
              name="isActive"
              value={
                form.isActive
              }
              onChange={
                handleChange
              }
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

        <div className={styles.modalActions}>

          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() =>
              router.push(
                "/dashboard/brand"
              )
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.createBtn}
          >
            Update Brand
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
