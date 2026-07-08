"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API_URL from "../../../config";
import style from "../Benner/benner.module.css";
import Pagination from "../pagination/components/pagination";

export default function BannerPage() {
  const router = useRouter();

  const [banners, setBanners] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 2;

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : "";

  // GET ALL
  const getAllBanners = async () => {
    try {
      const res = await fetch(`${API_URL}/api/benner/getall`);
      const data = await res.json();
      setBanners(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getAllBanners();
  }, []);

  // reset page on search/filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filter]);

  // EDIT
  const handleEdit = (banner) => {
    router.push(`/dashboard/Benner/${banner._id}/edit`);
  };

  // DELETE
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/benner/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setBanners((prev) => {
          const updated = prev.filter((b) => b._id !== id);

          // page adjust
          const newTotalPages = Math.ceil(
            updated.length / itemsPerPage
          );

          if (currentPage > newTotalPages) {
            setCurrentPage(newTotalPages || 1);
          }

          return updated;
        });
      }
    } catch (err) {
      console.log(err);
    }
  };

  // TOGGLE ACTIVE
  const toggleActive = async (id, currentStatus) => {
    try {
      const res = await fetch(`${API_URL}/api/benner/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isActive: !currentStatus,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setBanners((prev) =>
          prev.map((b) =>
            b._id === id
              ? { ...b, isActive: !currentStatus }
              : b
          )
        );
      }
    } catch (err) {
      console.log(err);
    }
  };

  // FILTER + SEARCH
  const filteredBanners = banners.filter((b) => {
    const matchSearch = b.title
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchFilter =
      filter === "all"
        ? true
        : filter === "active"
        ? b.isActive
        : filter === "inactive"
        ? !b.isActive
        : filter === "hero"
        ? b.type === "hero"
        : filter === "hero_second"
        ? b.type === "hero_second"
        : true;

    return matchSearch && matchFilter;
  });

  // PAGINATION LOGIC
  const totalPages = Math.ceil(
    filteredBanners.length / itemsPerPage
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentBanners = filteredBanners.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  return (
    <div className={style.page}>
      {/* TOP BAR */}
      <div className={style.topBar}>
        <div>
          <h1>Banner</h1>
          <p>{banners.length} total Banners</p>
        </div>

        <button
          className={style.addBtn}
          onClick={() => router.push("/dashboard/Benner/add")}
        >
          + Add Banner
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className={style.searchRow}>
        <input
          type="text"
          placeholder="🔍 Search banner..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={style.searchInput}
        />

        <div className={style.filterButtons}>
          {[
            "all",
            "active",
            "inactive",
            "hero",
            "hero_second",
          ].map((f) => (
            <button
              key={f}
              className={`${style.filterBtn} ${
                filter === f ? style.activeFilter : ""
              }`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() +
                f.slice(1).replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <table className={style.table}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Subtitle</th>
            <th>Type</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {currentBanners.length > 0 ? (
            currentBanners.map((b) => (
              <tr key={b._id}>
                <td>
                  <div className={style.nameCell}>
                    <img
                      src={b.image}
                      alt={b.title}
                      className={style.bannerImage}
                    />
                    <span>{b.title}</span>
                  </div>
                </td>

                <td>{b.subtitle || "-"}</td>

                <td>{b.type}</td>

                <td>
                  <span
                    className={
                      b.isActive
                        ? style.activeStatus
                        : style.inactiveStatus
                    }
                    onClick={() =>
                      toggleActive(b._id, b.isActive)
                    }
                    style={{ cursor: "pointer" }}
                  >
                    {b.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td>
                  <button
                    className={style.editBtn}
                    onClick={() => handleEdit(b)}
                  >
                    Edit
                  </button>

                  <button
                    className={style.deleteBtn}
                    onClick={() => handleDelete(b._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">
  <div className={style.noData}>
    <div className={style.noDataIcon}>📭</div>
    <h3>No Banners Found</h3>
    <p>Try changing filters or add a new banner.</p>
  </div>
</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* REUSABLE PAGINATION */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}