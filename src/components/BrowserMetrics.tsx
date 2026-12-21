"use client";

import { useEffect, useState } from "react";
import { useReportWebVitals } from "next/web-vitals";

const preference = "topik180_performance_opt_in";
const fonts = "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Noto+Sans+KR:wght@400;500;700;900&display=swap";

export function PerformancePreference() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => setEnabled(localStorage.getItem(preference) === "1"), []);
  return (
    <label className="flex items-start gap-3 rounded-xl bg-slate-900 p-4 text-sm text-slate-300">
      <input type="checkbox" checked={enabled} onChange={event => {
        localStorage.setItem(preference, event.target.checked ? "1" : "0");
        setEnabled(event.target.checked);
      }} />
      Chia sẻ chỉ số tốc độ hiển thị, phản hồi và dịch chuyển bố cục với TOPIK 180 từ lần tải sau trên thiết bị này.
      Không gửi nội dung bài học hoặc câu trả lời.
    </label>
  );
}

function report({ name, value }: { name: string; value: number }) {
  if (!["LCP", "INP", "CLS"].includes(name)) return;
  try {
    if (localStorage.getItem(preference) !== "1") return;
  } catch { return; }
  void fetch("/api/performance", {
    method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, value: Number(value.toFixed(3)) }),
  }).catch(() => {});
}

export function BrowserMetrics() {
  useReportWebVitals(report);
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = fonts;
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
  return null;
}
