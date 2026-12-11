import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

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
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
  width: "device-width",
  initialScale: 1,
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
        </StoreProvider>
      </body>
    </html>
  );
}
