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
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/audio/seoul-1a/")) {
    event.respondWith((async () => {
      const cache = await caches.open("topik180-lessons");
      const saved = await cache.match(req.url);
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
    })());
    return;
  }

  if (req.mode === "navigate" && /^\/day\/\d+$/.test(url.pathname)) {
    event.respondWith(fetch(req).catch(async () =>
      (await caches.open("topik180-lessons")).match(url.pathname).then(async response =>
        response || await caches.match(req) || Response.error()
      )
    ));
    return;
  }

  // Cache-first for /api/tts MP3 audio (full non-Range GETs only so Safari/Chrome media Range 206 never stalls)
  if (url.pathname === "/api/tts") {
    if (req.headers.has("range")) {
      return;
    }
    event.respondWith(
      caches.match(req.url).then(
        (cached) =>
          cached ||
          fetch(req).then((resp) => {
            if (resp.status === 200) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req.url, copy).catch(() => undefined));
            }
            return resp;
          })
      )
    );
    return;
  }

  if (url.pathname.startsWith("/api/")) return;

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((resp) => {
            if (resp.ok) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return resp;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return resp;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("/")))
  );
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
