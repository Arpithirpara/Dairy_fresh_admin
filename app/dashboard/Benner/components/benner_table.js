"use client";

import styles from "../benner.module.css";

export default function BannerTable({
  banners = [],
  onEdit,
  onDelete,
  toggleActive,
}) {
  if (!Array.isArray(banners)) {
    return <h2>No Banner Data Found</h2>;
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Image</th>
            <th>Title</th>
            <th>Subtitle</th>
            <th>Orientation</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {banners.length > 0 ? (
            banners.map((banner) => (
              <tr key={banner._id}>

                {/* IMAGE */}
                <td>
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className={styles.tableImage}
                  />
                </td>

                {/* TITLE */}
                <td>{banner.title}</td>

                {/* SUBTITLE */}
                <td>{banner.subtitle}</td>

                {/* ORIENTATION */}
                <td>
                  <span className={styles.orientation}>
                    {banner.orientation || "N/A"}
                  </span>
                </td>

                {/* STATUS */}
                <td>
                  <label className={styles.switch}>
                    <input
                      type="checkbox"
                      checked={banner.status}
                      onChange={() => toggleActive(banner._id)}
                    />
                    <span className={styles.slider}></span>
                  </label>
                </td>

                {/* ACTIONS */}
                <td className={styles.actions}>
                  <button
                    className={styles.editBtn}
                    onClick={() => onEdit(banner)}
                  >
                    Edit
                  </button>

                  <button
                    className={styles.deleteBtn}
                    onClick={() => onDelete(banner._id)}
                  >
                    Delete
                  </button>
                </td>

              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className={styles.noData}>
                No Banners Found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}