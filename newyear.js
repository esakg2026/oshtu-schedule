// Новогодний стиль. Сам включается 15 декабря и сам выключается после 14 января.
// Подключается в <head>, чтобы цвета не «мигали» при загрузке. Отключить: ⚙ → «Новогодний стиль».
(function () {
  "use strict";
  const KEY = "oshtu.ny";
  const root = document.documentElement;
  const now = new Date();
  const m = now.getMonth(), d = now.getDate();
  const season = (m === 11 && d >= 15) || (m === 0 && d <= 14);
  if (!season) return;

  const T = {
    ru: { set: "🎄 Новогодний стиль", on: "Включён", off: "Выключен", today: "Сегодня Новый год!", tomorrow: "Новый год завтра!", happy: "С Новым {y} годом!",
      left: (n) => `До Нового года ${n} ${n % 10 === 1 && n % 100 !== 11 ? "день" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "дня" : "дней"}`,
      cd: (d, h, m) => `До Нового года: ${d ? d + " д " : ""}${h} ч ${m} мин` },
    ky: { set: "🎄 Жаңы жылдык стиль", on: "Күйүк", off: "Өчүк", tomorrow: "Эртең Жаңы жыл!", happy: "Жаңы {y}-жылыңыз менен!", left: (n) => `Жаңы жылга ${n} күн калды`, cd: (d, h, m) => `Жаңы жылга: ${d ? d + " к " : ""}${h} с ${m} мүн` },
    en: { set: "🎄 New Year style", on: "On", off: "Off", tomorrow: "New Year is tomorrow!", happy: "Happy New Year {y}!", left: (n) => `${n} days to New Year`, cd: (d, h, m) => `New Year in ${d ? d + "d " : ""}${h}h ${m}m` },
    tr: { set: "🎄 Yılbaşı görünümü", on: "Açık", off: "Kapalı", tomorrow: "Yarın yeni yıl!", happy: "Mutlu yıllar {y}!", left: (n) => `Yeni yıla ${n} gün`, cd: (d, h, m) => `Yeni yıla ${d ? d + " g " : ""}${h} sa ${m} dk` },
    zh: { set: "🎄 新年风格", on: "开启", off: "关闭", tomorrow: "明天就是新年！", happy: "{y} 新年快乐！", left: (n) => `距新年还有 ${n} 天`, cd: (d, h, m) => `距新年 ${d ? d + "天" : ""}${h}小时${m}分` },
    ko: { set: "🎄 새해 테마", on: "켜기", off: "끄기", tomorrow: "내일은 새해!", happy: "{y} 새해 복 많이 받으세요!", left: (n) => `새해까지 ${n}일`, cd: (d, h, m) => `새해까지 ${d ? d + "일 " : ""}${h}시간 ${m}분` },
  };
  const tr = () => T[root.lang] || T[(window.I18N && window.I18N.lang)] || T.ru;

  let on = true;
  try { on = localStorage.getItem(KEY) !== "0"; } catch {}
  root.classList.toggle("ny", on);

  const dark = () => root.dataset.theme === "dark" || (root.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);

  // ---------- снег ----------
  let snow = null, raf = 0, flakes = [], last = 0;
  function startSnow() {
    if (snow || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    snow = document.createElement("canvas");
    snow.className = "ny-snow";
    snow.setAttribute("aria-hidden", "true");
    document.body.prepend(snow);
    const fit = () => { if (snow) { snow.width = innerWidth; snow.height = innerHeight; } };
    fit();
    addEventListener("resize", fit);
    const n = Math.min(70, Math.round(innerWidth / 11));
    flakes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 14 + Math.random() * 26, p: Math.random() * 6.3 }));
    raf = requestAnimationFrame(tick);
  }
  function stopSnow() { cancelAnimationFrame(raf); if (snow) snow.remove(); snow = null; }
  function tick(ts) {
    if (!snow) return;
    raf = requestAnimationFrame(tick);
    if (ts - last < 40) return; // 25 кадров в секунду — бережём батарею
    const dt = Math.min(0.1, (ts - last) / 1000);
    last = ts;
    const c = snow.getContext("2d"), w = snow.width, h = snow.height;
    c.clearRect(0, 0, w, h);
    c.fillStyle = dark() ? "rgba(225,236,255,.75)" : "rgba(125,165,212,.6)";
    c.beginPath();
    for (const f of flakes) {
      f.y += (f.v * dt) / h;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      const x = f.x * w + Math.sin(ts / 1600 + f.p) * 12, y = f.y * h;
      c.moveTo(x + f.r, y);
      c.arc(x, y, f.r, 0, 6.3);
    }
    c.fill();
  }

  // ---------- украшения ----------
  function garland() {
    const colors = ["#e5383b", "#ffb703", "#2a9d5c", "#3a86ff", "#ff7ab6"];
    const seg = 60, count = 10;
    let wire = "M0 3", bulbs = "";
    for (let i = 0; i < count; i++) {
      wire += `Q${i * seg + seg / 2} 21 ${(i + 1) * seg} 3`;
      [[0.18, 8], [0.5, 12], [0.82, 8]].forEach(([k, y], j) => {
        const x = (i + k) * seg, col = colors[(i * 3 + j) % colors.length];
        bulbs += `<g class="bulb"><rect x="${x - 2}" y="${y - 1}" width="4" height="4" rx="1" fill="#2f6b52"/><ellipse cx="${x}" cy="${y + 7}" rx="3.6" ry="5" fill="${col}"/></g>`;
      });
    }
    return `<svg class="ny-garland" viewBox="0 0 600 30" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path class="wire" d="${wire}"/>${bulbs}</svg>`;
  }
  const HILLS = `<svg class="ny-hills" viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90Q120 20 260 78T600 50V150H0Z"/><path d="M0 128Q150 66 320 116T600 96V150H0Z"/></svg>`;

  // обратный отсчёт до полуночи 1 января по времени телефона: дни, часы, минуты
  function countText() {
    const t = tr(), n = new Date();
    if (n.getMonth() === 0) return t.happy.replace("{y}", n.getFullYear());
    const mins = Math.max(0, Math.ceil((new Date(n.getFullYear() + 1, 0, 1) - n) / 6e4));
    return t.cd(Math.floor(mins / 1440), Math.floor((mins % 1440) / 60), mins % 60);
  }
  function decorate() {
    document.querySelectorAll(".ny-garland, .ny-hills, .ny-count").forEach((e) => e.remove());
    if (!on) { stopSnow(); return; }
    document.body.insertAdjacentHTML("afterbegin", HILLS);
    const top = document.querySelector("#main .topbar");
    if (top) top.insertAdjacentHTML("afterend", garland());
    const hero = document.querySelector("#main .hero-top");
    if (hero) hero.insertAdjacentHTML("beforeend", `<span class="ny-count">${countText()}</span>`);
    startSnow();
  }
  function label() {
    const t = tr(), c = document.querySelector(".ny-count");
    if (c) c.textContent = countText();
    const g = document.getElementById("nyGroup");
    if (!g) return;
    g.querySelector(".set-label").textContent = t.set;
    g.querySelectorAll("button").forEach((b) => {
      const yes = b.dataset.v === "1";
      b.textContent = yes ? t.on : t.off;
      b.classList.toggle("active", yes === on);
      b.setAttribute("aria-pressed", yes === on);
    });
  }
  function bars() {
    const c = on ? ["#e9f1fa", "#0a1424"] : ["#f4f5fb", "#0d0f17"];
    document.querySelectorAll('meta[name="theme-color"]').forEach((e) => { e.content = /dark/.test(e.media) ? c[1] : c[0]; });
  }
  function set(v) {
    on = v;
    try { localStorage.setItem(KEY, v ? "1" : "0"); } catch {}
    root.classList.toggle("ny", v);
    decorate(); label(); bars();
    dispatchEvent(new Event("oshtu-ny"));
  }
  function init() {
    const theme = document.getElementById("sTheme");
    if (theme) {
      theme.closest(".set-group").insertAdjacentHTML("afterend",
        `<div class="set-group" id="nyGroup"><div class="set-label"></div><div class="seg seg-sm"><button type="button" data-v="1"></button><button type="button" data-v="0"></button></div></div>`);
      document.getElementById("nyGroup").onclick = (e) => { const b = e.target.closest("button"); if (b) set(b.dataset.v === "1"); };
    }
    decorate(); label(); bars();
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang"] });
    // минуты идут — обновляем отсчёт (в начале каждой минуты)
    const tick = () => {
      const c = document.querySelector(".ny-count");
      if (c) c.textContent = countText();
      setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    };
    tick();
  }
  window.NewYear = { get on() { return on; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
