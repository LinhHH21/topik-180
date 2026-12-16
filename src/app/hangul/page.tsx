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
            Cẩm nang Hangul, Bảng số Hàn &amp; 7 Quy tắc phát âm
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tra nhanh trong 3 giây: 7 quy tắc biến âm, 2 bảng số Hán-Hàn &amp; Thuần Hàn (kèm máy đọc số), 7 âm đáy Patchim và 40 chữ cái Hangul có loa phát âm chuẩn.
          </p>
        </div>
      </div>

      <HangulGuidePanel />
    </div>
  );
}
