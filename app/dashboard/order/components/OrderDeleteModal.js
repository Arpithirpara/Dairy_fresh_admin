"use client";

import { useState } from "react";
import styles from "../order.module.css";
import API_URL from "../../../../config";

export default function OrderDeleteModal({
  order,
  onClose,
  onRefresh
}) {

  const [loading, setLoading] =
    useState(false);

  if (!order) return null;

  const handleDelete = async () => {

    setLoading(true);

    try {

      const res = await fetch(
        `${API_URL}/api/order/${order._id}`,
        {
          method: "DELETE",
        }
      );

      const data =
        await res.json();

      if (data.success) {

        onRefresh();
        onClose();

      }

    } catch (err) {

      console.log(
        "Delete error:",
        err
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <div
      className={styles.modalOverlay}
      onClick={onClose}
    >

      <div
        className={styles.deleteCard}
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <div
          className={styles.deleteIcon}
        >
          🗑️
        </div>

        <h3>
          Delete Order?
        </h3>

        <p>
          Are you sure you want to
          delete order
          <strong>
            {" "}
            #
            {order._id
              ?.slice(-6)
              .toUpperCase()}
          </strong>
          ?
        </p>

        <div
          className={styles.actionGroup}
        >

          <button
            className={
              styles.exportBtn
            }
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className={`${styles.iconBtn}
            ${styles.danger}`}
            onClick={handleDelete}
            disabled={loading}
          >

            {loading
              ? "Deleting..."
              : "Delete"}

          </button>

        </div>

      </div>

    </div>

  );

}