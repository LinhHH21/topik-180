const CACHE_NAME = "topik180-pwa-v7";
const PRECACHE_URLS = [
  "/manifest.json",
  "/icons/icon-64.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("topik180-pwa-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .catch(() => undefined)
      .then(() => self.clients.claim())
  );
});

// Keep the existing cache name so updating the worker does not evict saved assets.
async function cached(request, cacheName) {
  try {
    return await caches.match(request, cacheName ? { cacheName } : undefined);
  } catch {
    // Cache Storage can be unavailable even when the network works.
    return undefined;
  }
}

async function offlinePage() {
  let lessons = "";
  try {
    const keys = await (await caches.open("topik180-lessons")).keys();
    lessons = keys.map(key => new URL(key.url).pathname)
      .filter(path => /^\/day\/\d+$/.test(path))
      .sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)))
      .map(path => '<a href="' + path + '">Ngày ' + path.slice(5) + '</a>').join(" ");
  } catch {
    // The recovery page must work without any storage or network access.
  }
  return new Response(`<!doctype html><html lang="vi"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>TOPIK 180 · Chưa thể tải trang</title>
    <style>
      body{background:#020617;color:#f8fafc;font:16px/1.55 system-ui;margin:12vh auto;padding:24px;max-width:32rem}
      h1{font-size:1.45rem}p{color:#cbd5e1}strong{color:#7dd3fc}
      a,button{display:inline-block;background:#1e293b;color:white;border:0;border-radius:12px;
        font:inherit;padding:12px 16px;margin:4px 4px 4px 0;text-decoration:none}button{background:#4f46e5}
    </style>
    <strong>TOPIK 180</strong><h1>Chưa thể tải trang</h1>
    <p>Hãy kiểm tra kết nối mạng rồi thử lại. Bạn không cần xóa dữ liệu học trên máy.</p>
    <button onclick="location.reload()">Thử lại</button> <a href="/">Trang chủ</a>
    ${lessons ? "<h2>Bài đã lưu ngoại tuyến</h2>" + lessons : ""}
    </html>`, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function savedAudio(req) {
  const saved = await cached(req.url, "topik180-lessons");
  if (!saved) return fetch(req);
  const range = req.headers.get("range");
  if (!range) return saved;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match) return saved;
  const blob = await saved.blob();
  const start = match[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), blob.size-1) : blob.size-1;
  if (start > end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+blob.size}});
  return new Response(blob.slice(start, end+1), { status:206, headers:{
    "Content-Type":"audio/mpeg", "Accept-Ranges":"bytes",
    "Content-Length":String(end-start+1), "Content-Range":"bytes "+start+"-"+end+"/"+blob.size,
  }});
}

async function serve(event, url, navigation) {
  const req = event.request;
  const lesson = navigation && /^\/day\/\d+$/.test(url.pathname);
  if (!navigation) {
    if (url.pathname.startsWith("/audio/seoul-1a/")) return savedAudio(req);
    const hit = await cached(req);
    if (hit) return hit;
  }

  const response = await fetch(req);
  if (navigation && response.status >= 500) throw Error("Unavailable");
  if (response.status === 200 && !lesson && !response.redirected) {
    const copy = response.clone();
    event.waitUntil(caches.open(CACHE_NAME)
      .then(cache => cache.put(req, copy))
      .catch(() => undefined));
  }
  return response;
}

async function recover(req, url, navigation) {
  if (!navigation) return new Response(null, { status: 503 });
  const saved = /^\/day\/\d+$/.test(url.pathname)
    ? await cached(url.pathname, "topik180-lessons")
    : await cached(req, CACHE_NAME);
  if (saved?.ok && saved.headers.get("content-type")?.includes("text/html")) return saved;
  // A cache miss resolves to undefined. Safari requires a real Response in every branch.
  return offlinePage();
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const navigation = req.mode === "navigate" && !url.pathname.startsWith("/api/");
  const asset = url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") || url.pathname.startsWith("/audio/seoul-1a/") ||
    (url.pathname === "/api/tts" && !req.headers.has("range"));
  // Leave Next.js flight requests and unrelated APIs to the browser.
  if (!navigation && !asset) return;
  event.respondWith(serve(event, url, navigation).catch(() => recover(req, url, navigation)));
});

// Background Web Push Notification handler (works even when PWA is closed)
self.addEventListener("push", (event) => {
  let payload = {
    title: "TOPIK 180 — Đến giờ học tiếng Hàn!",
    body: "Hoàn thành bài học hôm nay để giữ Streak chinh phục TOPIK 2–3 nhé!",
    url: "/",
    tag: "topik180-daily-reminder",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url || "/" },
    })
  );
});

// Focus or open the PWA directly to the study page when notification is tapped
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.navigate(targetUrl).catch(() => undefined);
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});
