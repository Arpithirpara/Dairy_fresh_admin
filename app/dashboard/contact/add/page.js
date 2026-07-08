"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./add.module.css";
import API_URL from "../../../../config";

export default function AddContactPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    status: "pending",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.fullName ||
      !form.email ||
      !form.phone ||
      !form.subject ||
      !form.message
    ) {
      alert("All fields are required");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/contact/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.success) {
        router.push("/dashboard/contact");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className={styles.pageWrapper}>

      {/* HEADER */}
      <div className={styles.pageHeader}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => router.push("/dashboard/contact")}
        >
          ← Back
        </button>

        <h2>Add Contact</h2>
      </div>

      <form onSubmit={handleSubmit}>

        {/* CONTACT INFO CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Contact Information</h3>

          <div className={styles.formGroup}>
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email address"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
            />
          </div>
        </div>

        {/* MESSAGE CARD */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Message Details</h3>

          <div className={styles.formGroup}>
            <label>Subject</label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="Enter subject"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Message</label>
            <textarea
  rows="4"
  name="message"
  value={form.message}
  onChange={handleChange}
  placeholder="Enter message"
  style={{
    width: "95%",
    padding: "10px 10px",
    border: "1px solid #8daff4",
    borderRadius: "10px",
    outline: "none",
    resize: "none"
  }}
/>
          </div>

          <div className={styles.formGroup}>
            <label>Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="pending">Pending</option>
              <option value="inprocess">InProcess</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* BUTTONS */}
        <div className={styles.modalActions}>

          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => router.push("/dashboard/contact")}
          >
            Cancel
          </button>

          <button type="submit" className={styles.createBtn}>
            Save Contact
          </button>

        </div>

      </form>

    </div>
  );
}