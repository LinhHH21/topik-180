"use client";

import { AppIcon } from "./AppIcon";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarDays,
  FileCheck2,
  Flame,
  Home,
  Loader2,
  LogIn,
  PenTool,
  RotateCcw,
  Search,
  Settings,
  AlertTriangle,
  X,
} from "lucide-react";
import { subscribeAudioState } from "@/lib/audio";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

// The guide is only shown in the dialog, so keep it out of every page's first load.
const HangulGuidePanel = dynamic(
  () => import("@/components/HangulGuidePanel").then((m) => m.HangulGuidePanel),
  { ssr: false, loading: () => <p className="text-sm text-slate-400">Đang tải cẩm nang...</p> },
);

const NAV_ITEMS = [
  { href: "/", label: "Hôm nay", icon: Home },
  { href: "/roadmap", label: "Lộ trình 180 ngày", icon: CalendarDays },
  { href: "/library", label: "Thư viện Seoul", icon: BookOpen },
  { href: "/hangul", label: "Cẩm nang & Số đếm", icon: BookMarked },
  { href: "/review", label: "Ôn tập SRS", icon: RotateCcw },
  { href: "/dictionary", label: "Từ điển & Sổ từ", icon: Search },
  { href: "/writing", label: "Viết TOPIK II", icon: PenTool },
  { href: "/mock-exams", label: "Thi thử TOPIK", icon: FileCheck2 },
  { href: "/mistakes", label: "Sổ lỗi sai", icon: AlertTriangle },
  { href: "/analytics", label: "Thống kê", icon: BarChart3 },
  { href: "/settings", label: "Cài đặt", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [showAudioLoading, setShowAudioLoading] = useState(false);
  const [guideDrawerOpen, setGuideDrawerOpen] = useState(false);

  useEffect(() => {
    let delayTimer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = subscribeAudioState((audioState) => {
      if (delayTimer) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (audioState === "loading") {
        // Only display indicator if audio fetch takes > 250ms (cached audio plays in <10ms)
        delayTimer = setTimeout(() => setShowAudioLoading(true), 250);
      } else {
        setShowAudioLoading(false);
      }
    });
    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      unsubscribe();
    };
  }, []);
  // The quick guide is a native modal <dialog>: it traps focus, closes on Escape, and we
  // lock background scroll and return focus to the button that opened it.
  const guideDialogRef = useRef<HTMLDialogElement>(null);
  const guideOpenerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = guideDialogRef.current;
    if (!guideDrawerOpen || !dialog) return;
    guideOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog.open) dialog.close();
      guideOpenerRef.current?.focus();
    };
  }, [guideDrawerOpen]);

  const {
    state,
    dueSrsIds,
    unresolvedMistakesCount,
    completedDaysCount,
    currentStreak,
    syncStatus,
    userEmail,
    supabaseEnabled,
  } = useStore();

  if (pathname === "/seoul/1a/read" || pathname === "/seoul-workbook/1a/read") {
    return <main id="main-content"><Suspense fallback={<p role="status">Đang mở phòng đọc…</p>}>{children}</Suspense></main>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-xl focus:bg-indigo-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Bỏ qua, đến nội dung chính
      </a>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-800/80 bg-slate-900/70 backdrop-blur-xl">
        <div className="p-5 border-b border-slate-800/80">
          <Link href="/" className="flex items-center gap-3 group">
            <AppIcon size={40}
              className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-sky-500/20 border border-sky-400/30 shrink-0"
            />
            <div className="font-extrabold text-lg tracking-tight text-white group-hover:text-indigo-300 transition">
              TOPIK 180
            </div>
          </Link>
        </div>

        {/* Streak & Quick Stats */}
        <div className="px-4 py-3 grid grid-cols-2 gap-2 border-b border-slate-800/70">
          <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-medium">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" /> Chuỗi ngày học
            </div>
            <div className="text-lg font-bold text-white mt-0.5">
              {currentStreak} ngày
            </div>
          </div>
          <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
              <BookOpen className="w-3.5 h-3.5" /> Tiến độ
            </div>
            <div className="text-lg font-bold text-white mt-0.5">
              {completedDaysCount}/180
            </div>
          </div>
        </div>

        <nav aria-label="Điều hướng chính" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/day/")
                : pathname.startsWith(item.href);

            const badge =
              item.href === "/review" && dueSrsIds.length > 0
                ? dueSrsIds.length
                : item.href === "/mistakes" && unresolvedMistakesCount > 0
                  ? unresolvedMistakesCount
                  : null;
            const badgeLabel = item.href === "/review" ? " thẻ đến hạn" : " lỗi chưa xử lý";

            return (
              <Link
                key={item.href}
                prefetch={false}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition",
                  active
                    ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {item.label}
                </span>
                {badge !== null && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {badge}
                    <span className="sr-only">{badgeLabel}</span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 text-xs text-slate-400 space-y-2">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setGuideDrawerOpen(true)}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-200 text-xs font-bold transition"
          >
            <BookMarked className="w-3.5 h-3.5" /> Tra nhanh: Quy tắc &amp; Số đếm
          </button>
          <div>
            Ngày hiện tại:{" "}
            <span className="text-indigo-300 font-semibold">
              Ngày {state.settings.currentDay} / 180
            </span>
          </div>
          <Link href="/settings" className="block text-[11px] hover:text-slate-300 transition">
            {userEmail ? (
              <span className="text-emerald-400">
                ● Đồng bộ Cloud ({syncStatus === "syncing" ? "đang lưu..." : "đã bật"})
              </span>
            ) : (
              <span className="text-slate-400">○ Đăng nhập để đồng bộ Cloud →</span>
            )}
          </Link>
        </div>
      </aside>

      {/* Mobile Top Header (with iOS PWA safe-area-inset-top padding) */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-2 min-[420px]:px-4 pb-3 pwa-safe-top bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <AppIcon size={32}
            className="w-8 h-8 rounded-lg object-cover shadow shadow-sky-500/20 border border-sky-400/30 shrink-0"
          />
          <span className="hidden min-[480px]:inline font-bold text-white">TOPIK 180</span>
        </Link>
        <div className="flex items-center gap-1 min-[375px]:gap-1.5 text-xs">
          <span className="flex items-center gap-1 text-amber-400 font-semibold">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" /> {currentStreak}
            <span className="sr-only"> ngày học liên tiếp</span>
          </span>
          {supabaseEnabled && !userEmail && (
            <Link
              href="/settings#cloud-sync"
              aria-label="Đăng nhập"
              className="px-1.5 min-[375px]:px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
            >
              <LogIn className="w-4 h-4 min-[360px]:hidden" />
              <span className="hidden min-[360px]:inline">Đăng nhập</span>
            </Link>
          )}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setGuideDrawerOpen(true)}
            className="p-1.5 rounded-lg bg-sky-500/20 border border-sky-500/35 text-sky-200 hover:bg-sky-500/30"
            aria-label="Tra nhanh Hangul & 7 quy tắc phát âm"
            title="Cẩm nang ghép âm & quy tắc"
          >
            <BookMarked className="w-4 h-4" />
          </button>
          <Link
            prefetch={false}
            href="/dictionary"
            className="p-1.5 rounded-lg bg-slate-800 text-sky-300 hover:bg-slate-700"
            aria-label="Từ điển & Sổ từ SRS"
            title="Từ điển & Sổ từ"
          >
            <Search className="w-4 h-4" />
          </Link>
          <Link
            href="/writing"
            className="p-1.5 rounded-lg bg-slate-800 text-purple-300 hover:bg-slate-700"
            aria-label="Luyện Viết TOPIK II"
            title="Viết TOPIK II"
          >
            <PenTool className="w-4 h-4" />
          </Link>
          <Link
            href="/mistakes"
            className="relative p-1.5 rounded-lg bg-slate-800 text-rose-300 hover:bg-slate-700"
            aria-label={
              unresolvedMistakesCount > 0
                ? `Sổ lỗi sai, ${unresolvedMistakesCount} lỗi chưa xử lý`
                : "Sổ lỗi sai"
            }
            aria-current={pathname.startsWith("/mistakes") ? "page" : undefined}
            title="Sổ lỗi sai"
          >
            <AlertTriangle className="w-4 h-4" />
            {unresolvedMistakesCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-700 text-[10px] font-bold text-white flex items-center justify-center"
              >
                {unresolvedMistakesCount}
              </span>
            )}
          </Link>
          <Link
            href="/settings"
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
            aria-label="Cài đặt"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 md:pl-64 pb-24 md:pb-8 focus:outline-none">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Suspense fallback={<p role="status">Đang tải bài học…</p>}>{children}</Suspense>
        </div>
      </main>

      {/* Subtle floating audio loading badge (only shown if uncached fetch > 250ms) */}
      {showAudioLoading && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/95 border border-sky-500/40 text-xs font-medium text-sky-200 shadow-lg backdrop-blur">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
            Đang tải phát âm...
          </div>
        </div>
      )}

      {/* Quick-Open Hangul & 7 Pronunciation Rules Drawer (iOS PWA safe-area aware, accessible without losing progress) */}
      {guideDrawerOpen && (
        <dialog
          ref={guideDialogRef}
          aria-labelledby="guide-dialog-title"
          onClose={() => setGuideDrawerOpen(false)}
          onClick={(e) => {
            // A click on the dialog element itself lands on the backdrop beside the panel.
            if (e.target === e.currentTarget) setGuideDrawerOpen(false);
          }}
          className="m-0 ml-auto h-[100dvh] max-h-none w-full max-w-2xl border-0 border-l border-slate-800 bg-slate-950 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
        >
          <div className="h-full flex flex-col overflow-hidden">
            {/* Dedicated Safe-Area Header (never overlaps iPhone Dynamic Island / status bar) */}
            <div className="shrink-0 bg-slate-900 border-b border-slate-800 px-4 sm:px-6 pb-3.5 pwa-safe-top flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 id="guide-dialog-title" className="text-sm sm:text-lg font-extrabold text-white flex items-center gap-2 truncate">
                  <BookMarked className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">Cẩm nang Hangul, Số đếm &amp; Quy tắc</span>
                </h2>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  Đóng lại để quay về đúng thẻ/câu hỏi đang học.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGuideDrawerOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white shrink-0 transition"
                aria-label="Đóng cẩm nang"
              >
                <X className="w-4 h-4" /> Đóng
              </button>
            </div>

            {/* Independent Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 pb-10 pwa-safe-bottom">
              <HangulGuidePanel compact />
            </div>
          </div>
        </dialog>
      )}

      {/* Mobile Bottom Nav (with iOS safe-area-inset-bottom padding) */}
      <nav aria-label="Điều hướng nhanh" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 pt-1.5 pwa-safe-bottom">
        {[
          { href: "/", label: "Hôm nay", icon: Home },
          { href: "/roadmap", label: "180 ngày", icon: CalendarDays },
          { href: "/review", label: "SRS", icon: RotateCcw },
          { href: "/mock-exams", label: "Thi thử", icon: FileCheck2 },
          { href: "/analytics", label: "Thống kê", icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/day/")
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              prefetch={false}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium border-t-2",
                active ? "text-indigo-300 border-indigo-400 font-bold" : "text-slate-400 border-transparent"
              )}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
