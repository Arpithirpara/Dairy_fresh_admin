import styles from "../order.module.css";
import Pagination from "./Pagination";
import OrderRow from "./OrderRow";

export default function OrdersTable({
  pageData = [],
  payments = [],
  currentPage,
  totalCount,
  onView,
  onPageChange,
  onEdit,
  onDelete,
}) {
  return (
    <div className={styles.tableCard}>
      <div className={styles.tableWrapper}>
        <table className={styles.ordersTable}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Items</th>
              <th>Amount</th>
              <th>City</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!pageData || pageData.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <div className={styles.emptyState}>
                    <span className={styles.emptyIcon}>📦</span>
                    <div className={styles.emptyTitle}>No orders found</div>
                    <div className={styles.emptyText}>
                      Try changing your filter or search term
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              pageData.map((order) => {
                const paymentInfo = payments.find(
                  (p) =>
                    p.order_id?._id === order._id ||
                    p.order_id === order._id
                );
                return (
                  <OrderRow
                    key={order._id}
                    order={order}
                    paymentInfo={paymentInfo}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={currentPage}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />
    </div>
  );
}