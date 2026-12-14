"use client";

import Link from "next/link";
import { ArrowLeft, BookMarked } from "lucide-react";
import { HangulGuidePanel } from "@/components/HangulGuidePanel";

export default function HangulGuidePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-indigo-300 hover:underline font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại bài học hôm nay
          </Link>
          <h1 className="text-2xl font-extrabold text-white mt-1 flex items-center gap-2">
            <BookMarked className="w-6 h-6 text-sky-400" />
            Cẩm nang Hangul, Ghép âm & 7 Quy tắc phát âm
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Dành riêng cho người mới hay quên nguyên âm ghép, 7 âm đáy Patchim hoặc quy tắc nối âm / biến âm — tra lại trong 3 giây kèm loa đọc chuẩn.
          </p>
        </div>
      </div>

      <HangulGuidePanel />
    </div>
  );
}
