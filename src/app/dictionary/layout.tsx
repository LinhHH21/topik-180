import type { Metadata } from "next";

export const metadata: Metadata = { title: "Từ điển & Sổ từ" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
