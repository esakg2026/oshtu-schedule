// Календарик — живой значок ИИ-помощника: моргает, следит за пальцем/курсором, думает, радуется, говорит.
// Buddy.make() — отдельный персонаж для любого места; сам файл ставит кнопку на главный экран.
(function () {
  "use strict";
  const eye = (x) => `<g class="b-eye"><ellipse cx="${x}" cy="71" rx="13" ry="15" fill="#fff"/><g class="b-pup"><circle cx="${x}" cy="71" r="7.3" fill="#121527"/><circle cx="${x + 2.6}" cy="67.8" r="2.4" fill="#fff"/></g></g>`;
  const HAT = `<g class="b-hat"><path d="M41 21C45 2 66 -10 88 -4C100 -1 108 8 110 19C103 14 97 13 92 15L90 27Z" fill="#d42a42"/><path d="M41 21C45 2 66 -10 88 -4C78 0 71 9 70 24Z" fill="#b51d34" opacity=".45"/><rect x="33" y="15" width="64" height="15" rx="7.5" fill="#fff" transform="rotate(5 65 22)"/><circle cx="110" cy="22" r="7.5" fill="#fff"/></g>`;
  let n = 0;
  const all = new Set();

  function make(cls) {
    const id = "bg" + ++n;
    const el = document.createElement("span");
    el.className = "buddy " + (cls || "");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<svg viewBox="0 0 120 120"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b5bf6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
      <g class="b-body"><rect x="14" y="20" width="92" height="92" rx="24" fill="url(#${id})"/><path d="M14 46V44A24 24 0 0 1 38 20H82A24 24 0 0 1 106 44V46Z" fill="#dcd9ff"/>
      <g class="b-rings"><rect x="35" y="9" width="10" height="25" rx="5" fill="#121527"/><rect x="75" y="9" width="10" height="25" rx="5" fill="#121527"/></g>
      ${eye(42)}${eye(78)}<path class="b-mouth" fill="#fff" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${HAT}</g></svg>`;
    const mouth = el.querySelector(".b-mouth");
    const b = { el, state: "idle", open: 0, timer: 0,
      set(s) {
        b.state = s;
        clearInterval(b.timer);
        el.dataset.s = s;
        if (s === "talk") b.timer = setInterval(() => b.level(Math.random()), 110);
        if (s === "think") gaze(b, 40, -90, 1);
        draw();
      },
      // громкость голоса 0…1 — рот двигается в такт
      level(v) { clearInterval(b.state === "voice" ? b.timer : 0); b.open = v; draw(); },
    };
    function draw() {
      const o = b.open, y = 96;
      mouth.setAttribute("d", {
        talk: `M50 ${y}Q60 ${y - 2 - o * 2} 70 ${y}Q60 ${y + 2 + o * 13} 50 ${y}Z`,
        voice: `M50 ${y}Q60 ${y + 4 - o * 6} 70 ${y}Q60 ${y + 5 + o * 13} 50 ${y}Z`,
        happy: `M48 ${y - 2}Q60 ${y} 72 ${y - 2}Q60 ${y + 15} 48 ${y - 2}Z`,
        think: `M56 ${y + 1}L67 ${y - 1}Z`,
      }[b.state] || `M50 ${y}Q60 ${y + 5} 70 ${y}Q60 ${y + 5} 50 ${y}Z`);
    }
    b.set("idle");
    all.add(b);
    return b;
  }

  function gaze(b, dx, dy, force) {
    if (b.state === "think" && !force) return;
    const l = Math.hypot(dx, dy) || 1, k = 5 * Math.min(1, l / 120);
    b.el.querySelectorAll(".b-pup").forEach((p) => { p.style.transform = `translate(${(dx / l) * k}px,${(dy / l) * k}px)`; });
  }
  const live = () => [...all].filter((b) => b.el.isConnected && b.el.offsetParent !== null);
  function look(x, y) {
    for (const b of live()) {
      const r = b.el.getBoundingClientRect();
      gaze(b, x - r.left - r.width / 2, y - r.top - r.height / 2);
    }
  }
  addEventListener("pointermove", (e) => look(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerdown", (e) => look(e.clientX, e.clientY), { passive: true });
  (function blink() {
    setTimeout(() => {
      if (!document.hidden) {
        const l = live();
        l.forEach((b) => b.el.classList.add("blink"));
        setTimeout(() => l.forEach((b) => b.el.classList.remove("blink")), 130);
      }
      blink();
    }, 2400 + Math.random() * 3000);
  })();
  // на телефоне курсора нет — иногда оглядывается сам
  if (matchMedia("(hover: none)").matches) setInterval(() => { if (!document.hidden) look(Math.random() * innerWidth, Math.random() * innerHeight); }, 2600);

  // ---------- кнопка на главном экране ----------
  const T = {
    ru: ["Открыть ИИ-помощника", "Спроси меня про пары или учёбу!"],
    ky: ["ИИ-жардамчыны ачуу", "Сабак же окуу жөнүндө сураңыз!"],
    en: ["Open the AI assistant", "Ask me about classes or studying!"],
    tr: ["Yapay zekâ yardımcısını aç", "Bana ders programını veya konuları sor!"],
    zh: ["打开 AI 助手", "课程或学习问题都可以问我！"],
    ko: ["AI 도우미 열기", "수업이나 공부에 대해 물어보세요!"],
  };
  const tr = (i) => (T[(window.I18N && window.I18N.lang) || "ru"] || T.ru)[i];
  function init() {
    const main = document.getElementById("main");
    if (!main || !window.Support || (window.Kiosk && window.Kiosk.on)) return; // на общем терминале личного чата нет
    const btn = document.createElement("button");
    btn.id = "buddyFab";
    btn.type = "button";
    btn.className = "buddy-fab";
    const b = make();
    btn.append(b.el);
    main.append(btn);
    const label = () => btn.setAttribute("aria-label", tr(0));
    label();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    btn.onclick = () => { hide(); b.set("happy"); setTimeout(() => b.set("idle"), 900); window.Support.openChat(); };

    // при прокрутке прячется за край, чтобы не закрывать пары
    let t = 0, y0 = scrollY;
    addEventListener("scroll", () => {
      if (Math.abs(scrollY - y0) < 6) return;
      y0 = scrollY;
      btn.classList.add("peek");
      clearTimeout(t);
      t = setTimeout(() => btn.classList.remove("peek"), 700);
    }, { passive: true });

    // один раз подсказываем, кто это
    let tip = null;
    const hide = () => { if (tip) tip.remove(); tip = null; };
    try {
      if (!localStorage.getItem("oshtu.buddy")) {
        setTimeout(() => {
          if (main.hidden || document.querySelector("dialog[open]")) return;
          localStorage.setItem("oshtu.buddy", "1");
          tip = document.createElement("div");
          tip.className = "buddy-tip";
          tip.textContent = tr(1);
          main.append(tip);
          b.set("talk");
          setTimeout(() => b.set("idle"), 2200);
          setTimeout(hide, 7000);
        }, 2500);
      }
    } catch {}
  }
  window.Buddy = { make };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
