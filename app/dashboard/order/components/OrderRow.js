"use client";

import styles from "../order.module.css";
import { useRouter } from "next/navigation";

const statusIcons = {
  Pending: "⏳",
  Processing: "⚙️",
  Shipped: "🚚",
  Delivered: "✅",
  Cancelled: "❌",
};

export default function OrderRow({
  order,
  paymentInfo,
  onDelete
}) {

  const router = useRouter();

  return (

    <tr
      onClick={() =>
        router.push(
          `/dashboard/order/${order._id}`
        )
      }
      style={{ cursor: "pointer" }}
    >

      {/* Order ID */}

      <td>
        <span className={styles.orderId}>
          {order._id
            ?.slice(-6)
            .toUpperCase() || "-"}
        </span>
      </td>

      {/* Customer */}

      <td>

        <div className={styles.customerCell}>

          <div className={styles.avatar}>
            {order.customer
              ?.charAt(0)
              .toUpperCase() || "-"}
          </div>

          <div>

            <div
              className={styles.customerName}
            >
              {order.customer || "-"}
            </div>

            <div
              className={styles.customerEmail}
            >
              {order.user?.email || "-"}
            </div>

          </div>

        </div>

      </td>

      {/* Date */}

      <td className={styles.tableText}>

        {order.createdAt
          ? new Date(
              order.createdAt
            ).toLocaleDateString(
              "en-IN"
            )
          : "-"}

      </td>

      {/* Status */}

      <td>

        <span
          className={`${styles.statusBadge}
          ${styles[
            order.status?.toLowerCase()
          ]}`}
        >

          <span
            className={styles.statusDot}
          />

          {statusIcons[
            order.status
          ] || ""}

          {" "}

          {order.status || "-"}

        </span>

      </td>

      {/* Payment */}

      <td>

        <span
          style={{
            fontWeight: 500,
            fontSize: "13px",

            color:
              paymentInfo?.pstatus ===
              "Success"
              ? "green"
              : paymentInfo?.pstatus ===
                "Failed"
              ? "red"
              : "orange",
          }}
        >

          {paymentInfo?.pstatus ===
          "Success"
            ? "✅ Success"
            : paymentInfo?.pstatus ===
              "Failed"
            ? "❌ Failed"
            : "⏳ Pending"}

        </span>

      </td>

      {/* Items */}

      <td className={styles.tableText}>

        {order.items?.length || 0}

        {" "}item

        {order.items?.length > 1
          ? "s"
          : ""}

      </td>

      {/* Amount */}

      <td>

        <span
          className={styles.amount}
        >
          ₹
          {(order.total || 0)
            .toLocaleString(
              "en-IN"
            )}
        </span>

      </td>

      {/* City */}

      <td className={styles.tableText}>
        {order.city || "-"}
      </td>


      {/* Actions */}

      <td
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <div
          className={styles.actionGroup}
        >

          {/* View */}

          <button
            className={styles.iconBtn}

            onClick={() =>
              router.push(
                `/dashboard/order/${order._id}`
              )
            }
          >
            View
          </button>


          {/* Edit */}

          <button
            className={`${styles.iconBtn}
            ${styles.edit}`}

            onClick={() =>
              router.push(
                `/dashboard/order/${order._id}/edit`
              )
            }
          >
            Edit
          </button>


          {/* Delete */}

          <button
            className={`${styles.iconBtn}
            ${styles.danger}`}

            onClick={(e) => {

              e.stopPropagation();

              onDelete(order);

            }}
          >
            Delete
          </button>

        </div>

      </td>

    </tr>

  );

}