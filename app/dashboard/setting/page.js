"use client";

import { useState } from "react";
import styles from "./setting.module.css";
import API_URL from "../../../config"; // apne project ke hisab se path adjust kar lena

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    setMessage({ type: "", text: "" });

    const { oldPassword, newPassword, confirmPassword } = formData;

    if (!oldPassword || !newPassword || !confirmPassword) {
      setMessage({ type: "error", text: "Sabhi fields zaroori hain" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "New password aur Confirm password match nahi karte" });
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/api/setting/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // JWT token header mein bhejna zaroori hai
        },
        body: JSON.stringify({
          oldPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message || "Password update ho gaya" });
        setFormData({ oldPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setMessage({ type: "error", text: data.message || "Kuch galat ho gaya" });
      }
    } catch (error) {
      console.log(error);
      setMessage({ type: "error", text: "Server se connect nahi ho paya" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.header}>
        <h1>⚙️ Settings</h1>
        <p>Manage your system preferences</p>
      </div>

      {/* PASSWORD */}
      <div className={styles.card}>
        <h2>🔐 Change Password</h2>

        <input
          className={styles.input}
          type="password"
          name="oldPassword"
          placeholder="Old Password"
          value={formData.oldPassword}
          onChange={handleChange}
        />

        <input
          className={styles.input}
          type="password"
          name="newPassword"
          placeholder="New Password"
          value={formData.newPassword}
          onChange={handleChange}
        />

        <input
          className={styles.input}
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
        />

        {message.text && (
          <p
            style={{
              color: message.type === "error" ? "red" : "green",
              fontSize: "14px",
              margin: "8px 0",
            }}
          >
            {message.text}
          </p>
        )}

        <button
          className={styles.button}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </div>
    </div>
  );
}