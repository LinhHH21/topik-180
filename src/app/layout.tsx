import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { PwaRegistrar } from "@/components/PwaRegistrar";

const fontVn = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-vn",
});

const fontKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-kr",
});

export const metadata: Metadata = {
  title: "TOPIK 180 — Lộ trình 6 tháng chinh phục TOPIK 2–3",
  description:
    "Ứng dụng web cá nhân luyện 4 kỹ năng tiếng Hàn, SRS Flashcard, AI chấm Viết TOPIK II câu 51–53 và kiểm tra mỗi ngày trong 180 ngày.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TOPIK 180",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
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
    <html lang="vi" className={`${fontVn.variable} ${fontKr.variable} dark`}>
      <body className="min-h-screen font-sans">
        <StoreProvider>
          <AppShell>{children}</AppShell>
          <PwaRegistrar />
        </StoreProvider>
      </body>
    </html>
  );
}
