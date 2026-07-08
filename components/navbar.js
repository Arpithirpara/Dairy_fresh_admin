"use client";

import { useState } from "react";
import styles from "./header.module.css";
import { FiBell, FiUser, FiLogOut } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function Header() {

  const router=useRouter();
  const [open, setOpen] = useState(false);

  const toggleDropdown = () => {
    setOpen(!open);
  };


  const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  setOpen(false); // dropdown close

  router.push("/login"); // redirect to login page
};

  return (
    <header className={styles.header}>

      {/* Left */}
      <div className={styles.left}>
        <h2 className={styles.title}>🥛 Dairy Management</h2>
        
      </div>

     
      {/* Right */}
      <div className={styles.right}>

        {/* Notification */}
        <button className={styles.notification}>
          <FiBell />
          <span className={styles.badge}>3</span>
        </button>

        {/* Profile */}
        <div className={styles.profileWrapper}>

          {/* Clickable profile */}
          <div className={styles.profile} onClick={toggleDropdown}>
            <div className={styles.avatarFallback}>D</div>

            <div>
              <p className={styles.name}>DairyFresh</p>
              <span className={styles.role}></span>
            </div>
          </div>

          {/* Dropdown */}
          {open && (
            <div className={styles.dropdown}>

              <div className={styles.dropdownHeader}>
                <p className={styles.dropdownName}>Dairyfrsh</p>
                <span className={styles.dropdownEmail}>
                  admin@dairyfresm.shop
                </span>
              </div>

              <div className={styles.divider}></div>

              <button
               className={styles.menuItem} onClick={()=>router.push("/dashboard/setting")}>
                <FiUser /> My Profile
              </button>
              <button
  className={`${styles.menuItem} ${styles.logout}`}
  onClick={handleLogout}
>
  <FiLogOut /> Sign Out
</button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}