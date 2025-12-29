import type { Metadata } from "next";
import "./globals.css";
import ClientInit from "./components/ClientInit";

export const metadata: Metadata = {
  title: "Nano Banana Pro - Image Gallery",
  description: "A beautiful image gallery built with Next.js and SQLite",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <ClientInit />
        {children}
      </body>
    </html>
  );
}
