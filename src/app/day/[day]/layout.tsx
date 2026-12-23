import type { Metadata } from "next";
import { getLessonByDay } from "@/data/curriculum";

export async function generateMetadata({ params }: { params: Promise<{ day: string }> }): Promise<Metadata> {
  const { day } = await params;
  const n = Number(day);
  if (!/^[1-9]\d{0,2}$/.test(day) || n > 180) return { title: "Bài học" };
  return { title: `Ngày ${n}: ${getLessonByDay(n).topicVi}` };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
