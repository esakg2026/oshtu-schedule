// Админ-панель «Расписание ОшТУ»: вход (общий с «Аналитикой ОшТУ»), статистика, отзывы, чаты.
(function () {
  "use strict";
  // админку нельзя встраивать в чужую страницу (защита от подмены кликов)
  if (window.top !== window.self) { document.documentElement.textContent = ""; return; }
  const C = window.Core;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const TOKEN_KEY = "oshtu.admin.token";
  let token = C.store.get(TOKEN_KEY);
  let tab = "overview", openDevice = null, timer = null, lastStats = null;

  const PLATFORM = {
    "android-app": "Android-приложение", "ios-app": "iPhone-приложение",
    "pwa-android": "Установленный сайт · Android", "pwa-ios": "Установленный сайт · iPhone", "pwa-desktop": "Установленный сайт · ПК",
    "web-android": "Браузер · Android", "web-ios": "Браузер · iPhone", "web-desktop": "Браузер · компьютер", "?": "Неизвестно",
  };
  const MODE = { group: "Студенты", teacher: "Преподаватели", room: "Аудитории", "?": "Ещё не выбрали" };
  const LANG = { ru: "Русский", ky: "Кыргызча", en: "English", tr: "Türkçe", zh: "中文", ko: "한국어", "?": "—" };
  const FEATURE = {
    view_week: "Вид «Неделя»", view_day: "Вид «День»", sec_exams: "Зачёты и экзамены", sec_laz: "ЛАЗ", sec_classes: "Занятия",
    nav: "Листание дней ‹ ›", today: "Кнопка «Сегодня»", day_pick: "Выбор дня в полоске", settings: "Открыли настройки",
    change_target: "Смена группы", sync: "Ручное обновление", lang: "Смена языка", notify: "Напоминания: время",
    notify_style: "Напоминания: стиль", notify_test: "Проверка напоминания", week_flip: "Чётная/нечётная неделя", semester: "Семестр",
    theme: "Тема", refresh: "Обновить расписание", widget_copy: "Ссылка на веб-виджет", apk_download: "Скачали APK", ios_widget: "Виджет iPhone",
    pwa_install: "Установка сайта", setup_done: "Выбрали расписание", rate_auto: "Окно отзыва (само)", rate_open: "Окно отзыва (из настроек)",
    qr_scan: "Пришли по QR-коду", chat_open: "Открыли чат", chat_bot: "Ответ из готовой базы", chat_ai: "Ответ ИИ-помощника", study_open: "Открыли «Учёбу»", snow_shake: "Снег: встряхнули телефон", snow_button: "Снег: кнопка", study_text: "Учёба: вопрос", study_image: "Учёба: картинка", study_doc: "Учёба: документ", study_voice: "Учёба: разговор", chat_unknown: "Помощник не знал ответа", chat_dev: "Написали разработчику",
  };
  const MODE_SHORT = { group: "группа", teacher: "преподаватель", room: "аудитория" };

  function toast(msg, ms = 2600) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), ms);
  }
  const num = (n) => Number(n || 0).toLocaleString("ru-RU");
  const pad = (n) => String(n).padStart(2, "0");
  function dt(ts) {
    const d = new Date(ts);
    return isNaN(d) ? "" : `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  const devShort = (id) => "№" + String(id || "").slice(0, 6).toUpperCase();

  async function call(name, body) {
    try {
      return await C.rpc(name, { p_token: token, ...body });
    } catch (e) {
      if (/вход администратора|unauthorized/i.test(String(e && e.message))) { logout(true); throw e; }
      throw e;
    }
  }

  // ---------- вход ----------
  function showLogin(msg) {
    $("app").hidden = true;
    $("login").hidden = false;
    $("lErr").textContent = msg || "";
    $("lLogin").focus();
  }
  $("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    $("lBtn").disabled = true;
    $("lErr").textContent = "";
    try {
      const r = await C.rpc("oshtu_admin_login", { p_login: $("lLogin").value.trim(), p_password: $("lPass").value });
      if (!r || r.error || !r.token) throw new Error((r && r.error) || "Неверный логин или пароль");
      token = r.token;
      C.store.set(TOKEN_KEY, token);
      $("lPass").value = "";
      start();
    } catch (err) {
      $("lErr").textContent = err && err.message ? err.message : "Нет связи с сервером";
    } finally {
      $("lBtn").disabled = false;
    }
  };
  function logout(expired) {
    if (token && !expired) C.rpc("oshtu_admin_logout", { p_token: token }).catch(() => {});
    token = null;
    C.store.del(TOKEN_KEY);
    clearInterval(timer);
    showLogin(expired ? "Сессия закончилась — войдите снова" : "");
  }
  $("logout").onclick = async () => { await forgetPush(); logout(false); };

  // ---------- вкладки ----------
  $("tabs").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    tab = b.dataset.tab;
    document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
    for (const t of ["overview", "feedback", "chats"]) $("tab-" + t).hidden = t !== tab;
    load();
  };
  $("refresh").onclick = () => load(true);

  // ---------- обзор ----------
  function bars(el, obj, labels, limit = 12) {
    const rows = Object.entries(obj || {}).map(([k, v]) => [labels ? labels[k] || k : k, Number(v)]).sort((a, b) => b[1] - a[1]).slice(0, limit);
    const max = Math.max(1, ...rows.map((r) => r[1]));
    el.innerHTML = rows.length
      ? rows.map(([k, v]) => `<div class="row"><span title="${esc(k)}">${esc(k)}</span><div class="track"><div class="fill" style="width:${(v / max) * 100}%"></div></div><b>${num(v)}</b></div>`).join("")
      : `<p class="muted" style="margin:0">Пока нет данных</p>`;
  }

  function chart(daily) {
    const svg = $("chart");
    const W = svg.clientWidth || 800, H = 220, L = 34, B = 24, T = 10;
    const n = daily.length || 1;
    const maxU = Math.max(1, ...daily.map((d) => Math.max(d.users, d.new)));
    const maxO = Math.max(1, ...daily.map((d) => d.opens));
    const bw = (W - L - 8) / n;
    const y = (v, m) => T + (H - T - B) * (1 - v / m);
    let s = "";
    for (let i = 0; i <= 4; i++) {
      const v = Math.round((maxU / 4) * i), yy = y(v, maxU);
      s += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"/><text x="${L - 6}" y="${yy + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${v}</text>`;
    }
    daily.forEach((d, i) => {
      const x = L + i * bw;
      s += `<rect x="${x + bw * 0.12}" y="${y(d.users, maxU)}" width="${bw * 0.42}" height="${H - B - y(d.users, maxU)}" rx="3" fill="var(--accent)"><title>${d.day}: активных ${d.users}, новых ${d.new}, открытий ${d.opens}</title></rect>`;
      s += `<rect x="${x + bw * 0.54}" y="${y(d.new, maxU)}" width="${bw * 0.32}" height="${H - B - y(d.new, maxU)}" rx="3" fill="#22c55e"><title>${d.day}: новых ${d.new}</title></rect>`;
      if (i % Math.ceil(n / 10) === 0 || i === n - 1) {
        const [yy, mm, dd] = String(d.day).split("-");
        s += `<text x="${x + bw / 2}" y="${H - 6}" font-size="11" text-anchor="middle" fill="var(--muted)">${dd}.${mm}</text>`;
      }
    });
    const pts = daily.map((d, i) => `${L + i * bw + bw / 2},${y(d.opens, maxO)}`).join(" ");
    s += `<polyline points="${pts}" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
  }

  function renderOverview(s) {
    lastStats = s;
    const tiles = [
      ["Всего пользователей", s.devices_total, `новых за 7 дней: ${num(s.new_7d)}`],
      ["Активны сегодня", s.active_today, `новых сегодня: ${num(s.new_today)}`],
      ["За 7 дней", s.active_7d, "уникальных устройств"],
      ["За 30 дней", s.active_30d, "уникальных устройств"],
      ["Открытий всего", s.opens_total, `сегодня: ${num(s.opens_today)}`],
      ["Средняя оценка", s.feedback_avg != null ? `${s.feedback_avg} ★` : "—", `отзывов: ${num(s.feedback_count)}`],
      ["Чаты", s.chats, `ждут ответа: ${num(s.chat_needs_reply)}`],
      ...(s.ai ? [["Вопросы к ИИ (30 дней)", s.ai.last_30d, `сегодня: ${num(s.ai.today)} · ≈ $${((s.ai.in_30d * 4 + s.ai.out_30d * 20) / 1e6).toFixed(2)} за 30 дней`]] : []),
      ...(s.study ? [["Режим «Учёба» (30 дней)", s.study.text + s.study.image + s.study.doc + s.study.voice, `вопросы: ${num(s.study.text)} · картинки: ${num(s.study.image)} · документы: ${num(s.study.doc)} · разговоры: ${num(s.study.voice)}`]] : []),
    ];
    $("kpis").innerHTML = tiles.map(([a, b, c]) => `<div class="tile"><small>${esc(a)}</small><b>${typeof b === "number" ? num(b) : esc(b)}</b><span>${esc(c)}</span></div>`).join("");
    chart(s.daily || []);
    bars($("bPlatforms"), s.platforms, PLATFORM);
    bars($("bModes"), s.modes, MODE);
    bars($("bLangs"), s.langs, LANG);
    bars($("bFeatures"), s.features, FEATURE, 15);
    const targets = {};
    for (const t of s.top_targets || []) targets[`${t.target} (${MODE_SHORT[t.mode] || t.mode})`] = t.n;
    bars($("bTargets"), targets, null, 20);
    bars($("bVersions"), s.versions, null);
    $("syncInfo").textContent = `Расписаний на синхронизации: ${num(s.schedules_tracked)}. Последняя сверка с сайтом ОшТУ: ${s.schedules_last_sync ? dt(s.schedules_last_sync) : "—"}.`;
    $("fbCnt").textContent = s.feedback_count ? s.feedback_count : "";
    $("chCnt").textContent = s.chat_needs_reply ? s.chat_needs_reply : "";
  }

  // ---------- отзывы ----------
  function renderFeedback(list) {
    const dist = {};
    let sum = 0;
    for (const f of list) { dist[f.stars] = (dist[f.stars] || 0) + 1; sum += f.stars; }
    $("fbAvg").textContent = list.length ? `${(sum / list.length).toFixed(2)} ★` : "—";
    $("fbTotal").textContent = `Всего отзывов: ${list.length}`;
    const labels = { 5: "★★★★★", 4: "★★★★", 3: "★★★", 2: "★★", 1: "★" };
    const d = {};
    for (const k of [5, 4, 3, 2, 1]) d[labels[k]] = dist[k] || 0;
    const el = $("fbDist");
    const max = Math.max(1, ...Object.values(d));
    el.innerHTML = Object.entries(d).map(([k, v]) => `<div class="row"><span style="color:#f5b301">${k}</span><div class="track"><div class="fill" style="width:${(v / max) * 100}%;background:#f5b301"></div></div><b>${v}</b></div>`).join("");
    $("fbList").innerHTML = list.length
      ? list.map((f) => `<div class="fb"><div class="st">${"★".repeat(f.stars)}<span style="color:var(--line)">${"★".repeat(5 - f.stars)}</span></div>
          <div class="meta">${esc(dt(f.created_at))} · ${esc(PLATFORM[f.platform] || f.platform || "—")} · ${esc(LANG[f.lang] || f.lang || "")}${f.target ? " · " + esc(f.target) : ""} · открыл приложение ${num(f.opens)} раз · ${esc(devShort(f.device_id))}</div>
          ${f.comment ? `<p>${esc(f.comment)}</p>` : `<p class="muted">Без комментария</p>`}</div>`).join("")
      : `<p class="muted">Отзывов пока нет. Окно оценки появляется само у тех, кто пользуется приложением несколько дней.</p>`;
  }

  // ---------- чаты ----------
  let threads = [], shownDevice = null;
  function renderThreads(list) {
    threads = list;
    $("threads").innerHTML = list.length
      ? list.map((c) => `<div class="th${c.device_id === openDevice ? " on" : ""}" data-id="${esc(c.device_id)}">
          <div class="t1"><span>${c.unread || c.needs_reply ? '<i class="dot"></i>' : ""}${esc(c.target || devShort(c.device_id))}</span><small class="muted">${esc(dt(c.last_at))}</small></div>
          <div class="t2">${c.last_sender === "admin" ? "Вы: " : c.last_sender === "bot" ? "Помощник: " : ""}${esc(c.last_body)}</div>
          <div class="t2">${esc(PLATFORM[c.platform] || c.platform || "")} · ${esc(LANG[c.lang] || "")}${c.needs_reply ? " · <b style='color:#ef4444'>ждёт ответа</b>" : ""}${c.banned ? " · <b style='color:#ef4444'>⛔ ИИ закрыт</b>" : Number(c.strikes) ? ` · <b style='color:#f59e0b'>⚠ ${num(c.strikes)} из 3</b>` : ""}</div></div>`).join("")
      : `<p class="muted" style="padding:8px">Сообщений пока нет. Пользователи пишут из ⚙ → «Помощь и чат».</p>`;
  }
  async function openThread(id) {
    openDevice = id;
    document.querySelectorAll(".th").forEach((x) => x.classList.toggle("on", x.dataset.id === id));
    if (!document.body.classList.contains("chat-open") || shownDevice !== id) { // сразу показываем окно, а не пустой экран
      if (!document.body.classList.contains("chat-open") && phone.matches) window.history.pushState({ chat: 1 }, "");
      document.body.classList.add("chat-open");
      $("thTitle").textContent = `Чат ${devShort(id)}`;
      $("thList").textContent = "Загрузка…";
      $("banBtn").hidden = $("replyForm").hidden = true;
      shownDevice = id;
    }
    const msgs = await call("oshtu_admin_thread", { p_device: id });
    const who = { user: "Пользователь", bot: "Помощник (бот)", admin: "Вы" };
    if (openDevice !== id) return; // пока грузилось, чат закрыли или открыли другой
    const row = threads.find((c) => c.device_id === id);
    $("thTitle").textContent = (row && row.target) || `Чат ${devShort(id)}`;
    $("thList").innerHTML = msgs.map((m) => `<div class="msg ${who[m.sender] ? m.sender : "bot"}"><b>${m.origin === "forged" ? "⚠ Подделка: не ответ ИИ" : who[m.sender] || "—"}<small>${esc(dt(m.at))}${m.sender === "admin" ? (m.seen ? " · прочитано" : " · доставлено") : ""}</small></b><p>${esc(m.body)}</p></div>`).join("");
    $("thList").scrollTop = $("thList").scrollHeight;
    $("replyForm").hidden = false;
    const info = threads.find((c) => c.device_id === id) || {};
    const b = $("banBtn");
    b.hidden = false;
    b.textContent = info.banned ? "Открыть ИИ-чат" : "Закрыть ИИ-чат";
    b.onclick = async () => {
      if (!window.confirm(info.banned ? "Снять запрет и обнулить предупреждения?" : "Закрыть ИИ-чат этому пользователю? Расписание у него останется.")) return;
      try {
        await call("oshtu_admin_ai_ban", { p_device: id, p_ban: !info.banned });
        await load();
        toast(info.banned ? "ИИ-чат снова открыт" : "ИИ-чат закрыт");
      } catch { toast("Не получилось"); }
    };
  }
  $("threads").onclick = (e) => {
    const t = e.target.closest(".th");
    if (t) openThread(t.dataset.id).catch(() => toast("Не удалось открыть чат"));
  };
  $("replyForm").onsubmit = async (e) => {
    e.preventDefault();
    const text = $("replyText").value.trim();
    if (!text || !openDevice) return;
    try {
      await call("oshtu_admin_reply", { p_device: openDevice, p_text: text });
      $("replyText").value = "";
      await openThread(openDevice);
      load();
      toast("Ответ отправлен — пользователь увидит его в чате");
    } catch {
      toast("Не удалось отправить ответ");
    }
  };

  // на телефоне чат открывается на весь экран; «‹» и кнопка «Назад» телефона возвращают к списку
  const phone = window.matchMedia("(max-width: 760px)");
  function closeThread() {
    document.body.classList.remove("chat-open");
    openDevice = shownDevice = null;
    document.querySelectorAll(".th.on").forEach((x) => x.classList.remove("on"));
  }
  $("thBack").onclick = () => (window.history.state && window.history.state.chat ? window.history.back() : closeThread());
  window.addEventListener("popstate", () => { if (phone.matches && document.body.classList.contains("chat-open")) closeThread(); });

  // нажали на уведомление: adminesa.html#chat=<номер устройства>
  async function openFromHash() {
    const m = /^#chat=([0-9a-f-]{36})$/i.exec(location.hash);
    if (!m || !token) return;
    window.history.replaceState(null, "", location.pathname);
    tab = "chats";
    document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x.dataset.tab === tab));
    for (const t of ["overview", "feedback", "chats"]) $("tab-" + t).hidden = t !== tab;
    try {
      const list = call("oshtu_admin_chats", {}).then(renderThreads);
      await openThread(m[1]);
      await list;
      if (openDevice === m[1]) await openThread(m[1]); // теперь известны название группы и запрет
    } catch { toast("Не удалось открыть чат"); }
  }
  window.addEventListener("hashchange", openFromHash);

  // ---------- уведомления на телефон ----------
  const push = (action, sub) => call("oshtu_admin_push", { p_action: action, p_sub: sub || null });
  const keyBytes = (s) => Uint8Array.from(atob((s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  async function drawPush() {
    const show = (title, text, btn, on) => {
      $("pushCard").hidden = false;
      $("pushTitle").textContent = title;
      $("pushText").textContent = text;
      $("pushBtn").hidden = !btn;
      $("pushBtn").textContent = btn || "";
      $("pushTest").hidden = !on;
      $("pushBtn").className = on ? "btn btn-ghost btn-sm" : "btn btn-primary btn-sm";
    };
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      show("🔕 Уведомления", ios ? "На iPhone: «Поделиться» → «На экран Домой», затем откройте админку с этого значка." : "Откройте админку в браузере Chrome: здесь уведомления не поддерживаются.");
      return;
    }
    if (Notification.permission === "denied") { show("🔕 Уведомления запрещены", "Разрешите их для этого сайта в настройках браузера и откройте админку снова."); return; }
    const reg = await navigator.serviceWorker.register("sw.js");
    const sub = await reg.pushManager.getSubscription();
    if (sub && Notification.permission === "granted") {
      await push("add", sub.toJSON()); // на случай, если сервер забыл этот телефон
      show("🔔 Уведомления включены", "Придут сообщения админу, попытки взлома и входы в админку.", "Выключить", true);
    } else show("🔔 Уведомления на этот телефон", "Сообщения админу и угрозы взлома придут сразу, даже если админка закрыта.", "Включить");
  }
  $("pushBtn").onclick = async () => {
    $("pushBtn").disabled = true;
    try {
      const reg = await navigator.serviceWorker.register("sw.js");
      const old = await reg.pushManager.getSubscription();
      if (old && Notification.permission === "granted") {
        await push("remove", old.toJSON());
        await old.unsubscribe();
        toast("Уведомления выключены");
      } else if ((await Notification.requestPermission()) === "granted") {
        $("pushText").textContent = "Подключаю телефон… Первый раз это может занять до минуты.";
        const { key } = await push("key");
        await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
        await push("add", sub.toJSON());
        await push("test");
        toast("Готово! Сейчас придёт проверочное уведомление");
      }
    } catch (e) { console.warn(e); toast("Не получилось включить уведомления"); }
    $("pushBtn").disabled = false;
    drawPush().catch(() => {});
  };
  $("pushTest").onclick = () => push("test").then(() => toast("Отправлено — придёт через пару секунд"), () => toast("Не получилось"));
  async function forgetPush() { // при выходе этот телефон больше не получает уведомления
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg && (await reg.pushManager.getSubscription());
      if (sub) { await push("remove", sub.toJSON()); await sub.unsubscribe(); }
    } catch {}
  }

  // ---------- загрузка ----------
  async function load(manual) {
    if (!token) return;
    try {
      const s = await call("oshtu_admin_app_stats", {});
      try { s.ai = await call("oshtu_admin_ai_stats", {}); } catch { s.ai = null; }
      try { s.study = await call("oshtu_admin_study_stats", {}); } catch { s.study = null; }
      renderOverview(s);
      if (tab === "feedback") renderFeedback(await call("oshtu_admin_feedback", {}));
      if (tab === "chats") {
        renderThreads(await call("oshtu_admin_chats", {}));
        if (openDevice && !manual) await openThread(openDevice);
      }
      const n = new Date();
      $("upd").textContent = `обновлено ${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`;
      if (manual) toast("Данные обновлены");
    } catch (e) {
      if (token) toast("Нет связи с сервером");
    }
  }

  function start() {
    $("login").hidden = true;
    $("app").hidden = false;
    load();
    openFromHash();
    drawPush().catch(() => {});
    clearInterval(timer);
    timer = setInterval(() => document.visibilityState === "visible" && load(), 30000);
  }

  if (token) {
    C.rpc("oshtu_admin_check", { p_token: token })
      .then((r) => (r && r.ok ? start() : logout(true)))
      .catch(() => start());
  } else showLogin();
  let rz;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => lastStats && chart(lastStats.daily || []), 200); });
})();
