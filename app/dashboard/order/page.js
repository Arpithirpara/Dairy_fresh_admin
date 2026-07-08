"use client";
import { useState, useEffect } from "react";
import styles from "./order.module.css";

import StatsStrip from "./components/StatsStrip";
import FilterBar from "./components/FilterBar";
import OrdersTable from "./components/OrdersTable";
import OrderDeleteModal from "./components/OrderDeleteModal";
import API_URL from "../../../config";

const ROWS_PER_PAGE = 8;

export default function OrdersPage() {

  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState({});
  const [payments, setPayments] = useState([]);
  const [deleteOrder, setDeleteOrder] = useState(null);

  const [loading, setLoading] = useState(false);

  // Fetch Orders
  const fetchOrders = async () => {

    setLoading(true);

    try {

      const res = await fetch(
        `${API_URL}/api/orders?page=${currentPage}&limit=${ROWS_PER_PAGE}&status=${activeFilter}&search=${search}`
      );

      const data = await res.json();

      setOrders(data.data || []);
      setTotalCount(data.data?.length || 0);

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);

    }

  };

  // Fetch Stats
  const fetchStats = async () => {

    try {

      const res = await fetch(
        `${API_URL}/api/orders?page=1&limit=10000&status=All&search=`
      );

      const data = await res.json();

      const allOrders = data.data || [];

      setStats({

        total:
          allOrders.length,

        pending:
          allOrders.filter(
            (o) => o.status === "Pending"
          ).length,

        delivered:
          allOrders.filter(
            (o) => o.status === "Delivered"
          ).length,

        cancelled:
          allOrders.filter(
            (o) => o.status === "Cancelled"
          ).length,

      });

    } catch (err) {

      console.log(err);

    }

  };

  // Fetch Payments

  const fetchPayments = async () => {

    try {

      const res = await fetch(
        `${API_URL}/api/getpayment`
      );

      const data = await res.json();

      setPayments(
        data.data || []
      );

    } catch (err) {

      console.log(err);

    }

  };

  useEffect(() => {

    fetchOrders();
    fetchStats();
    fetchPayments();

  }, [
    activeFilter,
    search,
    currentPage
  ]);

  const handleFilterChange = (f) => {

    setActiveFilter(f);
    setCurrentPage(1);

  };

  const handleSearch = (e) => {

    setSearch(
      e.target.value
    );

    setCurrentPage(1);

  };

  return (

    <div className={styles.pageWrapper}>

      <div className={styles.pageHeader}>

        <div>

          <div className={styles.pageTitle}>
            Order Management
          </div>

          <div className={styles.pageSubtitle}>
            Track, review, and manage all customer orders
          </div>

        </div>

      </div>


      <StatsStrip
        stats={stats}
      />


      <FilterBar
        search={search}
        onSearch={handleSearch}
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
      />


      <OrdersTable
        pageData={orders}
        payments={payments}
        currentPage={currentPage}
        totalCount={totalCount}
        onPageChange={setCurrentPage}
        onDelete={setDeleteOrder}
      />


      {/* DELETE ONLY */}

      <OrderDeleteModal
        order={deleteOrder}
        onClose={() =>
          setDeleteOrder(null)
        }
        onRefresh={() => {

          fetchOrders();
          fetchStats();
          fetchPayments();

        }}
      />

    </div>

  );

}