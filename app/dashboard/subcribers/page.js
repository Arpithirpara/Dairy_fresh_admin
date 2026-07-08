"use client";

import { useEffect, useState } from "react";
import styles from "./subscribers.module.css";
import toast from "react-hot-toast";
import API_URL from "../../../config";

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 1;

  // GET API
  const getSubscribers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/sub/getall`);
      const data = await res.json();

      if (data.success && Array.isArray(data.data)) {
        setSubscribers(data.data);
      } else {
        setSubscribers([]);
      }
    } catch (error) {
      console.log(error);
      setSubscribers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getSubscribers();
  }, []);

  // Reset page if data changes (important fix)
  useEffect(() => {
    setCurrentPage(1);
  }, [subscribers.length]);

  // Pagination logic
  const totalPages = Math.ceil(subscribers.length / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentSubscribers = subscribers.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  // DELETE API
  const handleDelete = async (id) => {
    const loadingToast = toast.loading("Deleting subscriber...");

    try {
      const res = await fetch(
        `${API_URL}/api/sub/delete/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await res.json();

      if (data.success) {
        toast.success("Subscriber deleted successfully", {
          id: loadingToast,
        });

        // update UI instantly
        setSubscribers((prev) =>
          prev.filter((item) => item._id !== id)
        );

        // page fix if last item deleted
        if (currentSubscribers.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        }
      } else {
        toast.error(data.message || "Delete failed", {
          id: loadingToast,
        });
      }
    } catch (error) {
      toast.error("Something went wrong", {
        id: loadingToast,
      });
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Subscribers</h1>

      <p className={styles.count}>
        {subscribers.length} total subscribers
      </p>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>EMAIL</th>
              <th>SUBSCRIBED</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {currentSubscribers.length > 0 ? (
              currentSubscribers.map((item) => (
                <tr key={item._id}>
                  <td>{item.email}</td>

                  <td>
                    {item.subscribedAt
                      ? new Date(item.subscribedAt).toLocaleDateString()
                      : "-"}
                  </td>

                  <td>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  No Subscribers Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Prev
          </button>

          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentPage(index + 1)}
              className={
                currentPage === index + 1 ? styles.activePage : ""
              }
            >
              {index + 1}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}