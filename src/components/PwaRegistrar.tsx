"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "topik180_pwa_banner_dismissed";

export function PwaRegistrar() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Register Service Worker for installability & offline caching
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);

    if (isStandalone) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

    if (isIos && isSafari) {
      setShowIosGuide(true);
      setDismissed(false);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(DISMISS_KEY, "1");
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  };

  if (dismissed || (!deferredPrompt && !showIosGuide)) return null;

  return (
    <div className="fixed bottom-16 md:bottom-5 right-4 left-4 md:left-auto md:w-96 z-40 rounded-2xl bg-slate-900/95 backdrop-blur-lg border border-indigo-500/40 shadow-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Image unoptimized
            src="/icons/icon-192.png?v=3d"
            alt="TOPIK 180 Logo"
            width={40}
            height={40}
            className="w-10 h-10 rounded-xl object-cover shrink-0 border border-sky-400/30 shadow-md shadow-sky-500/20"
          />
          <div className="space-y-1">
            <div className="text-sm font-bold text-white">
              Cài app TOPIK 180 lên điện thoại
            </div>
            {deferredPrompt ? (
              <p className="text-xs text-slate-300">
                Mở toàn màn hình như app thật và hỗ trợ học offline mượt hơn.
              </p>
            ) : (
              <p className="text-xs text-slate-300 leading-relaxed">
                Trên Safari iPhone: bấm nút{" "}
                <Share className="w-3.5 h-3.5 inline text-sky-400" />{" "}
                <strong>Chia sẻ</strong> → chọn{" "}
                <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
              </p>
            )}
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-white p-1"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {deferredPrompt && (
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={handleDismiss}
            className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
          >
            Để sau
          </button>
          <button
            onClick={handleInstall}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Cài đặt ngay
          </button>
        </div>
      )}
    </div>
  );
}
