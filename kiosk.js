// Режим для больших экранов (терминал в холле): крупный интерфейс, QR-код для телефона,
// выбор пальцем без клавиатуры и возврат к началу, когда человек ушёл.
// Включается сам на высоком вертикальном экране компьютера; вручную: ?kiosk=1 / ?kiosk=0 (запоминается).
(function () {
  "use strict";
  const SITE = "https://oshtu-schedule.onrender.com/";
  const KEY = "oshtu.kiosk";
  const IDLE_SEC = 75; // сколько ждать без касаний
  const WARN_SEC = 15; // обратный отсчёт «Вы ещё здесь?»
  const RELOAD_MS = 3 * 3600e3; // раз в 3 часа простоя подтянуть новую версию сайта
  const root = document.documentElement;

  // ---------- включать или нет ----------
  let forced = null;
  try {
    const q = new URLSearchParams(location.search).get("kiosk");
    // по чужой ссылке телефон не должен застрять в режиме терминала
    const isPhone = /android|iphone|ipod|mobile/i.test(navigator.userAgent) && Math.min(screen.width, screen.height) < 600;
    if (isPhone) localStorage.removeItem(KEY);
    else if (q === "1" || q === "0") localStorage.setItem(KEY, q);
    forced = localStorage.getItem(KEY);
  } catch {}
  const ua = navigator.userAgent;
  const touch = navigator.maxTouchPoints > 0;
  const phone = /android|iphone|ipad|ipod|mobile/i.test(ua) || (/Macintosh/.test(ua) && touch);
  const bigPortrait = !phone && screen.width >= 900 && screen.height >= 1600 && screen.height > screen.width * 1.4;
  const on = forced === "1" || (forced !== "0" && bigPortrait);
  // общий терминал: ничего не запоминаем и сбрасываем выбор. Обычный монитор без сенсора — только крупный вид.
  const shared = on && (forced === "1" || touch);

  // ---------- QR-код (байтовый режим, версии 1–20, коррекция M) ----------
  const ECC_LEN = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26]; // байт на блок
  const ECC_BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
  const rawModules = (v) => {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) {
      const a = Math.floor(v / 7) + 2;
      r -= (25 * a - 10) * a - 55;
      if (v >= 7) r -= 36;
    }
    return r;
  };
  const mul = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  };
  function rsDivisor(n) {
    const r = Array(n).fill(0);
    r[n - 1] = 1;
    let k = 1;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        r[j] = mul(r[j], k);
        if (j + 1 < n) r[j] ^= r[j + 1];
      }
      k = mul(k, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    const r = div.map(() => 0);
    for (const b of data) {
      const f = b ^ r.shift();
      r.push(0);
      div.forEach((c, i) => (r[i] ^= mul(c, f)));
    }
    return r;
  }

  function qrMatrix(text) {
    const bytes = [...new TextEncoder().encode(text)];
    const capacity = (v) => (rawModules(v) >> 3) - ECC_LEN[v - 1] * ECC_BLOCKS[v - 1];
    let ver = 0;
    for (let v = 1; v <= 20 && !ver; v++) {
      if (Math.ceil((4 + (v < 10 ? 8 : 16) + bytes.length * 8) / 8) <= capacity(v)) ver = v;
    }
    if (!ver) throw new Error("QR: слишком длинная ссылка");
    const cap = capacity(ver);

    // биты данных
    const bits = [];
    const push = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    push(4, 4);
    push(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach((b) => push(b, 8));
    push(0, Math.min(4, cap * 8 - bits.length));
    push(0, (8 - (bits.length % 8)) % 8);
    for (let p = 0xec; bits.length < cap * 8; p ^= 0xec ^ 0x11) push(p, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));

    // коррекция ошибок и перемешивание блоков
    const nb = ECC_BLOCKS[ver - 1], el = ECC_LEN[ver - 1], raw = rawModules(ver) >> 3;
    const nShort = nb - (raw % nb), shortLen = Math.floor(raw / nb);
    const div = rsDivisor(el), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const d = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1));
      k += d.length;
      const ecc = rsRemainder(d, div);
      if (i < nShort) d.push(null);
      blocks.push(d.concat(ecc));
    }
    const words = [];
    for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b) => { if (b[i] != null) words.push(b[i]); });

    // рисунок
    const size = ver * 4 + 17;
    const m = Array.from({ length: size }, () => Array(size).fill(0));
    const fn = Array.from({ length: size }, () => Array(size).fill(false));
    const set = (x, y, v) => { m[y][x] = v ? 1 : 0; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, d !== 2 && d !== 4);
      }
    if (ver > 1) {
      const n = Math.floor(ver / 7) + 2;
      const step = Math.floor((ver * 8 + n * 3 + 5) / (n * 4 - 4)) * 2;
      const pos = [6];
      for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      pos.forEach((x, i) => pos.forEach((y, j) => {
        if ((!i && !j) || (!i && j === n - 1) || (i === n - 1 && !j)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }));
    }
    if (ver >= 7) {
      let r = ver;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const b = (ver << 12) | r;
      for (let i = 0; i < 18; i++) {
        const v = (b >>> i) & 1, a = size - 11 + (i % 3), c = Math.floor(i / 3);
        set(a, c, v);
        set(c, a, v);
      }
    }
    const format = (mask) => {
      let r = mask; // уровень M = 00
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((mask << 10) | r) ^ 0x5412, bit = (i) => (b >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, 1);
    };
    format(0);
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) {
        const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - v : v;
        if (!fn[y][x] && i < words.length * 8) { m[y][x] = (words[i >>> 3] >>> (7 - (i & 7))) & 1; i++; }
      }
    }
    const MASKS = [
      (x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3),
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
    ];
    const flip = (k) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[k](x, y) === 0) m[y][x] ^= 1; };
    const penalty = () => {
      let p = 0, dark = 0;
      const lines = [...m.map((r) => r.join("")), ...m.map((_, x) => m.map((r) => r[x]).join(""))];
      for (const s of lines) {
        for (const run of s.match(/0{5,}|1{5,}/g) || []) p += run.length - 2;
        for (let k = 0; k + 11 <= s.length; k++) { const w = s.substr(k, 11); if (w === "10111010000" || w === "00001011101") p += 40; }
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        dark += m[y][x];
        if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3;
      }
      return p + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
    };
    let best = 0, bestP = Infinity;
    for (let k = 0; k < 8; k++) {
      flip(k); format(k);
      const p = penalty();
      if (p < bestP) { bestP = p; best = k; }
      flip(k);
    }
    flip(best); format(best);
    return m;
  }

  function qrSvg(text) {
    const m = qrMatrix(text), n = m.length + 8;
    let d = "";
    m.forEach((row, y) => row.forEach((v, x) => { if (v) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
    return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#0d0f17" d="${d}"/></svg>`;
  }

  // ссылка для телефона: без выбора — само приложение, с выбором — сразу это расписание
  function linkFor(target) {
    const p = new URLSearchParams({ src: "qr" });
    const lang = window.I18N && window.I18N.lang;
    if (lang && lang !== "ru") p.set("l", lang);
    if (target && target.id) {
      p.set("k", target.mode);
      p.set("g", target.id);
      p.set("n", target.name);
    }
    return `${SITE}?${p}`;
  }

  const api = { on, shared, qrMatrix, qrSvg, linkFor, showTarget() {}, start() {} };
  window.Kiosk = api;
  if (!on) return;

  // ---------- размер: рисуем как на листе 640 точек шириной и увеличиваем до ширины экрана ----------
  root.classList.add("kiosk");
  if (shared) root.classList.add("kiosk-shared");
  function fit() {
    const w = window.innerWidth, h = window.innerHeight;
    const wide = w > h;
    root.classList.toggle("kiosk-wide", wide);
    const z = Math.max(1, wide ? Math.min(w / 1180, h / 760) : Math.min(w / 640, h / 960));
    root.style.zoom = z;
    root.style.setProperty("--kh", `${h / z}px`);
  }
  fit();
  window.addEventListener("resize", fit);

  // ---------- всё, что ниже, запускает app.js после загрузки страницы ----------
  api.start = function ({ onReset }) {
    const t = window.I18N.t;
    const $ = (id) => document.getElementById(id);
    let lastLink = "";

    api.showTarget = (tg) => {
      const link = linkFor(tg);
      if (link !== lastLink) {
        lastLink = link;
        $("kioskQr").innerHTML = qrSvg(link);
      }
      $("kioskQrTitle").textContent = tg ? t("kiosk.qrTarget", { n: tg.label }) : t("kiosk.qrTitle");
      $("kioskQrText").textContent = tg ? t("kiosk.qrTargetText") : t("kiosk.qrText");
      clock();
    };

    function clock() {
      const n = new Date();
      if (root.style.getPropertyValue("--kh") !== `${window.innerHeight / root.style.zoom}px`) fit(); // экран повернули
      $("kioskTime").textContent = window.I18N.hhmm(n);
      $("kioskDate").textContent = window.I18N.dateLong(n);
    }
    setInterval(clock, 5000);

    // ---------- выбор крупными кнопками вместо системного списка ----------
    const dlg = $("kioskPick");
    let sel = null, letter = "";
    // на портале встречаются фамилии с латинской буквой вместо похожей русской: «A» = «А»
    const LOOK = { A: "А", B: "В", C: "С", E: "Е", H: "Н", K: "К", M: "М", O: "О", P: "Р", T: "Т", X: "Х", Y: "У" };
    const first = (o) => { const c = o.text.trim()[0].toUpperCase(); return LOOK[c] || c; };
    function button(text, active, onclick) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      if (active) b.className = "active";
      b.onclick = onclick;
      return b;
    }
    function drawPick() {
      const opts = [...sel.options].filter((o) => o.value && o.text.trim());
      // длинный список (преподаватели) — алфавит вместо клавиатуры
      let letters = opts.length > 24 ? [...new Set(opts.map(first))].sort((a, b) => a.localeCompare(b, "ru")) : [];
      if (letters.length < 3) letters = [];
      $("kioskLetters").hidden = !letters.length;
      $("kioskLetters").replaceChildren(
        ...(letters.length ? ["", ...letters] : []).map((l) => button(l || t("kiosk.all"), l === letter, () => { letter = l; drawPick(); })),
      );
      const box = $("kioskList");
      box.classList.toggle("tiles", opts.every((o) => o.text.length <= 14));
      box.replaceChildren(
        ...opts.filter((o) => !letter || first(o) === letter).map((o) => button(o.text, o.value === sel.value, () => {
          sel.value = o.value;
          dlg.close();
          sel.dispatchEvent(new Event("change"));
        })),
      );
      box.scrollTop = 0;
    }
    function openPick(s) {
      if (s.disabled || dlg.open || ![...s.options].some((o) => o.value)) return;
      sel = s;
      letter = "";
      $("kioskPickTitle").textContent = s.closest(".field").querySelector("span").textContent;
      drawPick();
      dlg.showModal();
    }
    document.querySelectorAll("#setup .field select").forEach((s) => {
      s.addEventListener("mousedown", (e) => e.preventDefault());
      s.addEventListener("click", (e) => { e.preventDefault(); openPick(s); });
      s.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " " && e.key !== "ArrowDown") return;
        e.preventDefault();
        openPick(s);
      });
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });

    if (!shared) return;

    // ---------- никого нет — возвращаемся к началу ----------
    const idle = $("kioskIdle");
    const loaded = Date.now();
    let last = Date.now();
    let dirty = true; // экраном пользовались после последнего сброса
    const touched = () => { last = Date.now(); dirty = true; };
    for (const ev of ["pointerdown", "touchmove", "wheel", "keydown"]) document.addEventListener(ev, touched, { capture: true, passive: true });
    idle.addEventListener("click", () => (idle.hidden = true));
    const closeDialogs = () => document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    function reset() {
      closeDialogs();
      idle.hidden = true;
      onReset();
      dirty = false;
    }
    $("kioskHome").onclick = reset;
    setInterval(() => {
      const sec = (Date.now() - last) / 1000;
      if (!dirty) {
        if (Date.now() - loaded > RELOAD_MS && sec > 120 && navigator.onLine) location.reload();
      } else if (sec >= IDLE_SEC + WARN_SEC) {
        reset();
      } else if (sec >= IDLE_SEC) {
        closeDialogs(); // окна рисуются поверх всего и закрыли бы предупреждение
        idle.hidden = false;
        $("kioskIdleSec").textContent = Math.ceil(IDLE_SEC + WARN_SEC - sec);
      } else idle.hidden = true;
    }, 500);

    // долгое нажатие не должно открывать меню браузера
    document.addEventListener("contextmenu", (e) => e.preventDefault());

    // Полный экран по первому касанию. Выйти без клавиатуры: держать логотип 3 секунды (пауза 10 минут).
    let pausedUntil = 0, hold = 0;
    document.addEventListener("click", () => {
      if (document.fullscreenElement || Date.now() < pausedUntil || !root.requestFullscreen) return;
      root.requestFullscreen().catch(() => {});
    });
    const logo = $("kioskLogo");
    logo.addEventListener("pointerdown", () => {
      hold = setTimeout(() => {
        pausedUntil = Date.now() + 10 * 60e3;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      }, 3000);
    });
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) logo.addEventListener(ev, () => clearTimeout(hold));
  };
})();
