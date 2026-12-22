// Уведомление «Вышла новая версия» с кнопкой «Обновить».
// Как это работает: приложение время от времени спрашивает сервер, не изменился ли sw.js.
// Если вышла новая версия, новый service worker скачивает файлы и включается сам (skipWaiting),
// а мы показываем плашку. Кнопка «Обновить» просто перезагружает страницу — уже с новыми файлами.
// Если приложение свёрнуто и напоминания разрешены — ещё и системное уведомление.
// На большом экране в холле (киоск) нажать некому — там перезагружаемся сами.
(function () {
  "use strict";
  const sw = navigator.serviceWorker;
  if (!sw || location.protocol === "file:") return;

  const T = {
    ru: { title: "Вышла новая версия", sub: "Нажми, чтобы получить обновление", btn: "Обновить", later: "Позже", push: "Расписание ОшТУ обновилось — открой, чтобы увидеть новое" },
    ky: { title: "Жаңы версия чыкты", sub: "Жаңыртуу үчүн бас", btn: "Жаңыртуу", later: "Кийин", push: "ОшТУ жадыбалы жаңырды — жаңылыктарды көрүү үчүн ач" },
    en: { title: "A new version is out", sub: "Tap to get the update", btn: "Update", later: "Later", push: "OshTU Schedule has been updated — open it to see what's new" },
    tr: { title: "Yeni sürüm çıktı", sub: "Güncellemek için dokun", btn: "Güncelle", later: "Sonra", push: "OşTÜ Ders Programı güncellendi — yenilikleri görmek için aç" },
    zh: { title: "有新版本了", sub: "点击即可更新", btn: "更新", later: "稍后", push: "奥什工大课表已更新，打开看看新内容" },
    ko: { title: "새 버전이 나왔어요", sub: "눌러서 업데이트하세요", btn: "업데이트", later: "나중에", push: "오시공대 시간표가 업데이트됐어요 — 열어서 확인하세요" },
  };
  const tr = () => {
    const l = (window.I18N && window.I18N.lang) || "ru";
    return T[l] || T.ru;
  };

  // была ли страница уже под управлением старого service worker (при первой установке плашка не нужна)
  let hadController = !!sw.controller;
  let shown = false;

  const css = document.createElement("style");
  css.textContent = `
.upd-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--sab, 0px));z-index:9999;
  width:min(520px,calc(100% - 24px));box-sizing:border-box;display:flex;align-items:center;gap:10px;
  padding:12px 12px 12px 16px;border-radius:18px;background:var(--surface,#fff);color:var(--text,#111);
  box-shadow:0 10px 30px rgba(0,0,0,.22);animation:updIn .3s ease-out}
@keyframes updIn{from{transform:translate(-50%,30px);opacity:0}}
.upd-bar .upd-ico{font-size:24px;line-height:1}
.upd-bar .upd-txt{flex:1;min-width:0}
.upd-bar b{display:block;font-size:15px}
.upd-bar span{display:block;font-size:13px;color:var(--muted,#667)}
.upd-bar .upd-later{border:0;background:none;color:var(--muted,#667);font:inherit;font-size:13px;cursor:pointer;padding:6px}
`;
  document.head.appendChild(css);

  function showBar() {
    if (shown) return;
    shown = true;
    const kiosk = window.Kiosk && window.Kiosk.on;
    if (kiosk) { setTimeout(() => location.reload(), 3000); return; }
    const t = tr();
    const bar = document.createElement("div");
    bar.className = "upd-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML = '<div class="upd-ico" aria-hidden="true">🎁</div><div class="upd-txt"><b></b><span></span></div>' +
      '<button type="button" class="upd-later"></button><button type="button" class="btn btn-primary btn-sm upd-go"></button>';
    bar.querySelector("b").textContent = t.title;
    bar.querySelector("span").textContent = t.sub;
    bar.querySelector(".upd-later").textContent = t.later;
    bar.querySelector(".upd-go").textContent = t.btn;
    bar.querySelector(".upd-go").onclick = () => location.reload();
    bar.querySelector(".upd-later").onclick = () => bar.remove();
    document.body.appendChild(bar);
    // приложение свёрнуто — системное уведомление (только если пользователь уже разрешил уведомления)
    if (document.hidden && window.Notification && Notification.permission === "granted") {
      sw.ready.then((reg) => reg.showNotification(t.title, { body: t.push, icon: "icon-192.png", badge: "icon-192.png", tag: "oshtu-update" })).catch(() => {});
    }
  }

  // новый service worker взял управление — значит, файлы новой версии уже скачаны
  sw.addEventListener("controllerchange", () => {
    if (hadController) showBar();
    hadController = true;
  });

  // спрашиваем сервер о новой версии: при открытии, раз в 30 минут и когда приложение снова на экране
  let lastCheck = 0;
  function check() {
    if (Date.now() - lastCheck < 60_000 || !navigator.onLine) return;
    lastCheck = Date.now();
    sw.getRegistration().then((reg) => reg && reg.update()).catch(() => {});
  }
  window.addEventListener("load", () => setTimeout(check, 4000));
  setInterval(check, 30 * 60_000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });

  window.OshtuUpdate = { check, show: showBar };
})();
