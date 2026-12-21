import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { PwaRegistrar } from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "TOPIK 180 — Lộ trình 6 tháng chinh phục TOPIK 2–3",
  description:
    "Ứng dụng web cá nhân luyện 4 kỹ năng tiếng Hàn, SRS Flashcard, AI chấm Viết TOPIK II câu 51–54 và kiểm tra mỗi ngày trong 180 ngày.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TOPIK 180",
  },
  icons: {
    icon: [
      { url: "/icons/icon-64.png?v=3d", sizes: "64x64", type: "image/png" },
      { url: "/icons/icon-192.png?v=3d", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png?v=3d", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/icon-64.png?v=3d",
    apple: [{ url: "/icons/apple-touch-icon.png?v=3d", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Noto+Sans+KR:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans">
        <StoreProvider>
          <AppShell>{children}</AppShell>
          <PwaRegistrar />
        </StoreProvider>
      </body>
    </html>
  );
}
