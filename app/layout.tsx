import type { Metadata } from "next";
import "./globals.css";

import Header from "../components/navbar";

export const metadata: Metadata = {
  title: "Dairy Admin Panel",
  description: "Admin panel for dairy e-commerce",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100 text-gray-900">
        
        {children}
      </body>
    </html>
  );
}