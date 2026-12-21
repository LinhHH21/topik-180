"use client";
import { lessonModules } from "@/lib/lesson-modules";
import { useEffect, useState } from "react";

export function OfflineLesson({ day, src }: { day: number; src: string }) {
  const [status, setStatus] = useState<"ready" | "idle" | "busy" | "error">("idle");
  const path = "/day/" + day;
  useEffect(() => {
    let active = true;
    if ("caches" in window)
      void caches
        .open("topik180-lessons")
        .then(async (cache) => {
          const present = (await cache.match(src)) && (await cache.match(path));
          if (active && present) setStatus("ready");
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [path, src]);

  async function download() {
    setStatus("busy");
    try {
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(reject, 10000)),
      ]);
      const cache = await caches.open("topik180-lessons");
      const response = await fetch(path, { cache: "no-store", headers: { Accept: "text/html" } });
      if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) throw Error();
      const doc = new DOMParser().parseFromString(await response.clone().text(), "text/html");
      const assets = [...doc.querySelectorAll("script[src],link[rel=stylesheet]")]
        .map((el) => el.getAttribute("src") || el.getAttribute("href") || "")
        .filter((url) => url.startsWith("/_next/static/"));
      if (!assets.length) throw Error();
      // Include chunks for tabs the learner has not opened yet.
      await Promise.all(Object.values(lessonModules).map(load => load()));
      const chunks = performance.getEntriesByType("resource")
        .map(entry => new URL(entry.name))
        .filter(url => url.origin === location.origin && url.pathname.startsWith("/_next/static/chunks/"))
        .map(url => url.pathname + url.search);
      await cache.addAll([...new Set([...assets, ...chunks, src])]);
      await cache.put(path, response);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  return (
    <div className="text-xs text-slate-300">
      <button className="text-sky-300 hover:underline" onClick={download} disabled={status === "busy"}>
        {status === "busy"
          ? "Đang tải…"
          : status === "ready"
            ? "Đã lưu ngoại tuyến · Tải lại"
            : "Tải bài và audio đang chọn"}
      </button>
      {status === "ready" && (
        <p className="mt-2">
          Khi mất mạng, mở lại{" "}
          <a className="underline" href={path + "?tab=listening"}>
            bài {day} trên thiết bị này
          </a>
          . AI và giọng đọc trực tuyến cần mạng.
        </p>
      )}
      {status === "error" && (
        <p role="alert">Chưa lưu được bài. Kiểm tra kết nối và dung lượng trình duyệt rồi thử lại.</p>
      )}
    </div>
  );
}
