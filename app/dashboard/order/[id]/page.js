"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./orders.module.css";
import API_URL from "../../../../config";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const orderRes = await fetch(`${API_URL}/api/order/${id}`, { headers });
        const orderData = await orderRes.json();
        const fetchedOrder = orderData?.data || null;
        setOrder(fetchedOrder);

        const paymentRes = await fetch(`${API_URL}/api/getpayment`, { headers });
        const paymentData = await paymentRes.json();
        const foundPayment = (paymentData?.data || []).find(
          (payment) =>
            String(payment.order_id?._id || payment.order_id) === String(fetchedOrder?._id)
        );
        setPaymentInfo(foundPayment || null);
      } catch (error) {
        console.error("Order detail fetch failed:", error);
        setOrder(null);
        setPaymentInfo(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  const paymentBadge = useMemo(() => {
    const status = paymentInfo?.pstatus || "Pending";
    if (status === "Success") return { label: "✅ Success", color: "#1A7F4E" };
    if (status === "Failed") return { label: "❌ Failed", color: "#C23B3B" };
    return { label: "⏳ Pending", color: "#B5740B" };
  }, [paymentInfo]);

  if (loading) {
    return <div style={{ padding: 30, textAlign: "center" }}>Loading...</div>;
  }

  if (!order) {
    return <div style={{ padding: 30, textAlign: "center" }}>Order not found.</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageCard}>
        <div className={styles.modalHeader}>
          <div>
            <div className={styles.modalTitle}>Order #{order._id?.slice(-6)?.toUpperCase() || "-"}</div>
            <div className={styles.modalMeta}>
              Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : "-"}
            </div>
          </div>
          <button className={styles.closeBtn} onClick={() => router.back()}>
            ← Back
          </button>
        </div>

        <div className={styles.modalSection}>
          <div className={styles.modalSectionTitle}>Customer Details</div>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <label>Name</label>
              <span>{order.customer || "-"}</span>
            </div>
            <div className={styles.infoItem}>
              <label>Email</label>
              <span>{order.user?.email || "-"}</span>
            </div>
            <div className={styles.infoItem}>
              <label>Payment Method</label>
              <span>{paymentInfo?.p_method === "Razorpay" ? "💳 Razorpay" : "💵 COD"}</span>
            </div>
            <div className={styles.infoItem}>
              <label>Payment Status</label>
              <span style={{ color: paymentBadge.color, fontWeight: 600 }}>{paymentBadge.label}</span>
            </div>
            {paymentInfo?.transaction_id && (
              <div className={styles.infoItem}>
                <label>Transaction ID</label>
                <span className={styles.mono}>{paymentInfo.transaction_id}</span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.modalSection}>
          <div className={styles.modalSectionTitle}>Delivery Address</div>
          {order.address ? (
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <label>Name</label>
                <span>{order.address.name || order.customer || "-"}</span>
              </div>
              <div className={styles.infoItem}>
                <label>Phone</label>
                <span>{order.address.phone || "-"}</span>
              </div>
              <div className={styles.infoItem}>
                <label>Address</label>
                <span>{order.address.line1 || order.address.addressLine1 || "-"}</span>
              </div>
              <div className={styles.infoItem}>
                <label>City / State / PIN</label>
                <span>{[order.address.city, order.address.state, order.address.pincode].filter(Boolean).join(", ") || "-"}</span>
              </div>
            </div>
          ) : (
            <div className={styles.infoItem}>
              <span>No address available.</span>
            </div>
          )}
        </div>

        <div className={styles.modalSection}>
          <div className={styles.modalSectionTitle}>Items</div>
          <div>
            {(order.items || []).map((item, index) => (
              <div key={item._id || index} className={styles.productRow}>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name || item.pname || "Item"}
                    className={styles.productImg}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <div className={styles.productName}>{item.name || item.pname || "Item"}</div>
                  <div className={styles.productQty}>Qty: {item.qty || item.quantity || 1}</div>
                </div>
                <div className={styles.productPrice}>
                  ₹{((item.price || item.p_price || 0) * (item.qty || item.quantity || 1)).toLocaleString("en-IN")}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>Total</span>
          <strong className={styles.totalAmount}>₹{(order.total || 0).toLocaleString("en-IN")}</strong>
        </div>
      </div>
    </div>
  );
}
