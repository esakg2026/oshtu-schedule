// Service worker: приложение открывается мгновенно и работает без интернета.
// При изменении файлов увеличь VERSION.
const VERSION = "v27";
const CACHE = `oshtu-shell-${VERSION}`;
const SHELL = [
  "./",
  "index.html",
  "style.css",
  "config.js",
  "i18n.js",
  "core.js",
  "app.js",
  "kiosk.js",
  "support.js",
  "buddy.js",
  "buddy.css",
  "study.js",
  "newyear.js",
  "snowfall.js",
  "notice.js",
  "update.js",
  "newyear.css",
  "widget.html",
  "iphone.html",
  "privacy.html",
  "oshtu_chime.wav",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  // cache: "reload" — берём файлы новой версии с сервера, а не из кэша браузера
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("oshtu-shell-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Нажатие на напоминание — открыть приложение
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) return c.focus();
      return self.clients.openWindow("./");
    }),
  );
});

// Свои файлы: сразу из кэша, в фоне — обновление (stale-while-revalidate).
// Запросы к Supabase не трогаем — данные кэширует само приложение.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith(".apk") || url.pathname.startsWith("/sb/")) return;
  // файлы для поисковиков — всегда свежие из сети
  if (/\.(txt|xml)$/.test(url.pathname)) return;
  // админ-панель — всегда из сети, без кэша
  if (/\/admin(esa)?(\.html|\.js)?$/.test(url.pathname)) return;

  const isNav = req.mode === "navigate";
  const page = url.pathname.split("/").pop();
  // каждая страница *.html — сама собой; корень и неизвестные пути — приложение (index.html)
  const navKey = /\.html$/.test(page) && page !== "index.html" ? page : "index.html";
  const cacheKey = isNav ? navKey : req;

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(cacheKey, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") cache.put(cacheKey, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) {
        e.waitUntil(network);
        return cached;
      }
      const res = await network;
      return res || new Response("Офлайн", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }),
  );
});
