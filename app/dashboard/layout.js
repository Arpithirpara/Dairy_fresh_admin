"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toaster } from "react-hot-toast";
import Sidebar from "../../components/sidebar";
import Header from "../../components/navbar";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
    } else {
      setIsAuth(true);
    }

    setLoading(false);
  }, [router]);

  if (loading) return null;
  if (!isAuth) return null;

  return (
    <>
      <Toaster position="top-right" />

      <Sidebar />

      <div
        style={{
          marginLeft: "260px", // Sidebar width
          minHeight: "100vh",
          background: "#f6f7fb",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Header />

        <main
          style={{
            flex: 1,
            padding: "20px",
            overflowY: "auto",
          }}
        >
          {children}
        </main>
      </div>
    </>
  );
}