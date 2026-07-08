"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "../edit/edit.module.css";
import API_URL from "../../../../../config";

const STATUS_STEPS = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const statusIcons = {
  Pending: "⏳",
  Processing: "⚙️",
  Shipped: "🚚",
  Delivered: "✅",
  Cancelled: "❌",
};

export default function EditOrderPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("Pending");
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [note, setNote] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const orderRes = await fetch(`${API_URL}/api/order/${id}`, { headers });
        const orderData = await orderRes.json();
        const fetchedOrder = orderData?.data || null;
        setOrder(fetchedOrder);
        setStatus(fetchedOrder?.status || "Pending");
        setNote(fetchedOrder?.note || "");

        const paymentRes = await fetch(`${API_URL}/api/getpayment`, { headers });
        const paymentData = await paymentRes.json();
        const payments = paymentData?.data || [];
        const foundPayment = payments.find(
          (p) => String(p.order_id?._id || p.order_id) === String(fetchedOrder?._id)
        );
        setPayment(foundPayment || null);
        setPaymentStatus(foundPayment?.pstatus || "Pending");
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  const handleUpdate = async () => {
    if (!order?._id) return;
    setSaving(true);

    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const res = await fetch(`${API_URL}/api/order/${order._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ status, note }),
      });

      const data = await res.json();

      if (data.success && payment?._id) {
        await fetch(`${API_URL}/api/update/${payment._id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ pstatus: paymentStatus }),
        });
      }

      if (data.success) router.push("/dashboard/order");
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 30, textAlign: "center" }}>Loading...</div>;
  }

  if (!order) {
    return <div style={{ padding: 30, textAlign: "center" }}>Order not found.</div>;
  }

  return (
    <div className={styles.modalCard} style={{ maxWidth: 750, margin: "30px auto" }}>
      <div className={styles.modalHeader}>
        <div>
          <div className={styles.modalTitle}>
            Update Order #{order._id?.slice(-6)?.toUpperCase() || "-"}
          </div>
          <div className={styles.modalMeta}>{order.customer || "Customer"}</div>
        </div>

        <button className={styles.closeBtn} onClick={() => router.push("/dashboard/order")}>
          ✕
        </button>
      </div>

      <div className={styles.modalSection}>
        <div className={styles.modalSectionTitle}>Order Status</div>
        <div className={styles.filterChips}>
          {STATUS_STEPS.map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setStatus(step)}
              className={`${styles.chip} ${status === step ? styles.active : ""}`}
            >
              {statusIcons[step]} {step}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.modalSection}>
        <div className={styles.modalSectionTitle}>Payment Status</div>
        <div className={styles.filterChips}>
          {["Pending", "Success", "Failed"].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setPaymentStatus(value)}
              className={`${styles.chip} ${paymentStatus === value ? styles.active : ""}`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.modalSection}>
        <div className={styles.modalSectionTitle}>Note</div>
        <textarea
          className={styles.noteArea}
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add internal note..."
        />
      </div>

      <div className={styles.actionGroup}>
        <button className={styles.exportBtn} onClick={() => router.push("/dashboard/order")} type="button">
          Cancel
        </button>
        <button className={styles.primaryBtn} onClick={handleUpdate} disabled={saving} type="button">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
