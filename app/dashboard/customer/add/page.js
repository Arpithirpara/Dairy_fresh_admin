"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import API_URL from "../../../../config";
import styles from "./add_cust.module.css";

export default function AddCustomerPage() {
  const router = useRouter();

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    dob: "",
    gender: "Other",
    status: "Active",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

 const handleSubmit = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API_URL}/api/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        mobile: form.mobile,
        dob: form.dob,
        gender: form.gender,
        status: form.status,
        street: form.street,
        city: form.city,
        state: form.state,
        zip: form.zip,
        country: form.country,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert("Customer Created Successfully");
      router.push("/dashboard/customer");
    } else {
      alert(data.message);
    }
  } catch (err) {
    console.log(err);
  }
};
  return (
    <div className={styles.page}>

      {/* HEADER */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          &larr; Back
        </button>
        <h1>Add Customer</h1>
      </div>

      {/* PROFILE PHOTO */}
      <div className={styles.card}>
        <p className={styles.cardTitle}>Profile Photo</p>
        <div className={styles.divider} />

        <label htmlFor="photoUpload" className={styles.photoUpload}>
          {photoPreview ? (
            <img src={photoPreview} alt="preview" className={styles.previewImg} />
          ) : (
            <span>+ Add Profile Photo</span>
          )}
        </label>
        <input
          id="photoUpload"
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className={styles.hiddenInput}
        />
      </div>

      {/* PERSONAL INFORMATION */}
      <div className={styles.card}>
        <p className={styles.cardTitle}>Personal Information</p>
        <div className={styles.divider} />

        <div className={styles.row2}>
          <div className={styles.field}>
            <label>FIRST NAME *</label>
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="John"
            />
          </div>
          <div className={styles.field}>
            <label>LAST NAME *</label>
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Doe"
            />
          </div>
        </div>

        <div className={styles.field}>
          <label>EMAIL *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="john@example.com"
          />
        </div>

        <div className={styles.field}>
          <label>MOBILE *</label>
          <input
            type="tel"
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            placeholder="+1234567890"
          />
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <label>DATE OF BIRTH</label>
            <input
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
            />
          </div>
          <div className={styles.field}>
            <label>GENDER</label>
            <select name="gender" value={form.gender} onChange={handleChange}>
              <option>Other</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>
        </div>

        <div className={styles.field}>
          <label>STATUS</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
      </div>

      {/* ADDRESS */}
      <div className={styles.card}>
        <p className={styles.cardTitle}>Address</p>
        <div className={styles.divider} />

        <div className={styles.field}>
          <label>STREET</label>
          <input
            name="street"
            value={form.street}
            onChange={handleChange}
            placeholder="123 Main Street"
          />
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <label>CITY</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="New York"
            />
          </div>
          <div className={styles.field}>
            <label>STATE</label>
            <input
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="NY"
            />
          </div>
        </div>

        <div className={styles.row2}>
          <div className={styles.field}>
            <label>ZIP CODE</label>
            <input
              name="zip"
              value={form.zip}
              onChange={handleChange}
              placeholder="10001"
            />
          </div>
          <div className={styles.field}>
            <label>COUNTRY</label>
            <input
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="United States"
            />
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className={styles.footer}>
        <button className={styles.cancelBtn} onClick={() => router.back()}>
          Cancel
        </button>
        <button className={styles.createBtn} onClick={handleSubmit}>
          Create Customer
        </button>
      </div>
    </div>
  );
}