"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./sidebar.module.css";

import { MdDashboard } from "react-icons/md";
import { FaUsers, FaBox, FaShoppingCart, FaFileAlt, FaEnvelope, FaCog, FaUserShield, FaTags } from "react-icons/fa";
import { BsMegaphone } from "react-icons/bs";
import { RiPriceTag3Line } from "react-icons/ri";

export default function Sidebar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.topSection}>
        <div className={styles.logoSection}>
          <h2 className={styles.logo}>🥛 Dairy Admin</h2>
        </div>

        <div className={styles.menuContainer}>
          <nav>
            <ul className={styles.menu}>

              <li>
                <Link href="/dashboard">
                  <MdDashboard /> Dashboard
                </Link>
              </li>

              <li>
                <Link href="/dashboard/customer">
                  <FaUsers /> Customers
                </Link>
              </li>


              <li>
                <Link href="/dashboard/order">
                  <FaShoppingCart /> Orders
                </Link>
              </li>

                      <li>
                <Link href="/dashboard/category">
                  <FaTags /> Category
                </Link>
              </li>

              <li>
                <Link href="/dashboard/products">
                  <FaBox /> Products
                </Link>
              </li>
            
              <li>
                <Link href="/dashboard/Benner">
                  <BsMegaphone /> Banner
                </Link>
              </li>

              <li>
                <Link href="/dashboard/brand">
                  <RiPriceTag3Line /> Brand
                </Link>
              </li>

             

              

              <li>
                <Link href="/dashboard/pages">
                  <FaFileAlt /> Pages
                </Link>
              </li>

              <li>
                <Link href="/dashboard/subcribers">
                  <FaEnvelope /> Subscribers
                </Link>
              </li>

              <li>
                <Link href="/dashboard/contact">
                  <FaEnvelope /> Contact
                </Link>
              </li>

              <li>
                <Link href="/dashboard/setting">
                  <FaCog /> Settings
                </Link>
              </li>

              <li>
                <Link href="/dashboard/admin">
                  <FaUserShield /> Admin Users
                </Link>
              </li>

            </ul>
          </nav>
        </div>
      </div>

      <div className={styles.bottomSection}>
        <button className={styles.logout} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}