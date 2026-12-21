// Встряхни телефон — экран засыплет снегом. Через пару секунд снег осыпается вниз,
// при наклоне пересыпается туда, куда наклонён телефон, и понемногу тает. Пальцем его можно смахнуть.
// Работает только вместе с новогодним стилем (newyear.js). Снег ничего не блокирует: приложение под ним живое.
(function () {
  "use strict";
  const T = {
    ru: ["❄️ Засыпать экран снегом", "Или встряхни телефон. Наклоняй его, и снег посыплется туда же. Пальцем снег можно смахнуть."],
    ky: ["❄️ Экранды карга көмүү", "Же телефонду силкип көр. Кайсы жакка эңкейтсең, кар ошол жакка төгүлөт. Карды манжаң менен сүртсө болот."],
    en: ["❄️ Cover the screen in snow", "Or shake your phone. Tilt it and the snow pours that way. Swipe to clear it."],
    tr: ["❄️ Ekranı karla kapla", "Ya da telefonu salla. Ne yana eğersen kar oraya dökülür. Parmağınla silebilirsin."],
    zh: ["❄️ 让雪盖满屏幕", "也可以摇一摇手机。往哪边倾斜，雪就往哪边滑。用手指可以擦掉。"],
    ko: ["❄️ 화면을 눈으로 덮기", "휴대폰을 흔들어도 돼요. 기울이는 쪽으로 눈이 쏟아져요. 손가락으로 지울 수 있어요."],
  };
  // быстро, чтобы не мешать работе: мс полного экрана; мс до таяния; мс таяния; сколько ещё лежат шапки; доля снега после осыпания
  const COVER = 700, CALM = 2800, MELT = 2600, CAPS = 6000, KEEP = 0.4;
  const root = document.documentElement;
  const calmUser = matchMedia("(prefers-reduced-motion: reduce)");
  const ok = () => root.classList.contains("ny") && !(window.Kiosk && window.Kiosk.on);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // ---------- куда тянет снег: вектор на экране ----------
  let gx = 0, gy = 1;
  function gravity(a) {
    if (!a || a.x == null || a.y == null) return;
    const s = ios ? -1 : 1; // у iPhone знаки осей обратные
    let x = -a.x * s, y = a.y * s;
    const ang = (((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI) / 180;
    if (ang) [x, y] = [x * Math.cos(ang) + y * Math.sin(ang), -x * Math.sin(ang) + y * Math.cos(ang)];
    const m = Math.hypot(x, y) / 9.8, cap = m > 2.6 ? 2.6 / m : 1;
    // дрожание руки сглаживаем, резкие рывки пропускаем
    const k = m > 1.4 ? 0.6 : 0.25;
    gx += ((x / 9.8) * cap - gx) * k;
    gy += ((y / 9.8) * cap - gy) * k;
  }

  // ---------- сыпучий снег: сетка мелких комочков ----------
  let box = null, cv = null, ctx, img, small, W, H, size, g, shade, seen, vx, vy, ox, oy, lump, dust = [], tick = 0, raf = 0, t0 = 0, last = 0, extra = 0, wiped = false, hurry = false;
  const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function start() {
    if (!ok() || calmUser.matches || document.hidden) return false;
    if (!box) {
      if (!cv) { makeGL(); cv = document.createElement("canvas"); ctx = cv.getContext("2d"); }
      box = document.createElement("div");
      box.id = "snowBox";
      box.setAttribute("aria-hidden", "true");
      box.style.cssText = "position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;z-index:2147483000;max-width:none;max-height:none";
      for (const c of gl ? [gv, cv] : [cv]) { c.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; box.append(c); }
      document.body.append(box);
      // поверх открытых окон (настройки, чат) — если браузер умеет
      if (box.showPopover) { box.popover = "manual"; try { box.showPopover(); } catch {} }
      addEventListener("pointermove", wipe, { passive: true });
      addEventListener("pointerdown", wipe, { passive: true });
      addEventListener("click", tap, true);
      addEventListener("scroll", tap, true); // карточки уехали — шапки больше не на месте
    }
    size = Math.max(4, Math.min(innerWidth, innerHeight) / 95);
    W = Math.ceil(innerWidth / size);
    H = Math.ceil(innerHeight / size);
    small = document.createElement("canvas");
    small.width = W; small.height = H;
    img = small.getContext("2d").createImageData(W, H);
    const dpr = Math.min(1.5, devicePixelRatio || 1); // снег мягкий, полная чёткость не нужна, а батарею бережёт
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    if (gl) {
      gv.width = cv.width; gv.height = cv.height;
      gl.viewport(0, 0, gv.width, gv.height);
      gl.uniform2f(U.R, gv.width, gv.height);
      gl.uniform1f(U.P, dpr);
    }
    dens = new Uint8Array(W * H);
    findLedges();
    g = new Uint8Array(W * H).fill(1);
    shade = new Uint8Array(W * H).map(() => Math.random() * 14);
    seen = new Uint8Array(W * H);
    [vx, vy, ox, oy] = [0, 0, 0, 0].map(() => new Float32Array(W * H));
    dust = [];
    for (let i = 0; i < 34; i++) flake(Math.random() * innerWidth, Math.random() * innerHeight, 0, 20 + Math.random() * 40, true, 0.22);
    // карта трещин: снег откалывается комьями, а не ровной пылью
    const s1 = Math.random() * 9, s2 = Math.random() * 9;
    lump = new Float32Array(W * H).map((_, p) => {
      const x = p % W, y = (p / W) | 0;
      return 0.5 + 0.28 * Math.sin(x / 5.3 + s1 + 1.7 * Math.sin(y / 7.1)) + 0.28 * Math.sin(y / 6.2 + s2 + 1.4 * Math.sin(x / 8.3));
    });
    extra = Math.round(W * H * (1 - KEEP));
    t0 = last = performance.now();
    wiped = hurry = false;
    box.style.transition = "none";
    box.style.opacity = "1";
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    try { navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(35); } catch {}
    return true;
  }
  function stop() {
    cancelAnimationFrame(raf);
    removeEventListener("pointermove", wipe);
    removeEventListener("pointerdown", wipe);
    removeEventListener("click", tap, true);
    removeEventListener("scroll", tap, true);
    if (box) box.remove();
    box = null;
  }

  // Каждый комочек помнит свою скорость: разгоняется, тормозит о воздух, скользит по склону, отдаёт удар.
  // «Сила тяжести» — это то, что измерил датчик, поэтому при встряхивании снег летит по инерции.
  function flow(dt) {
    const f = Math.hypot(gx, gy), G = 2600 / size, VT = 1150 / size, ax = gx * G * dt, ay = gy * G * dt, drag = 1 - 1.3 * dt;
    const a = (Math.atan2(gy, gx) / (Math.PI / 4) + 8) % 8, lo = Math.floor(a), mix = a - lo;
    const xs = gx > 0 ? -1 : 1, x0 = gx > 0 ? W - 1 : 0, ys = gy > 0 ? -1 : 1, y0 = gy > 0 ? H - 1 : 0;
    const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !g[y * W + x];
    const flip = Math.random() < 0.5; // чтобы сугроб не съезжал в одну сторону
    tick = (tick % 250) + 1;
    const hold = upright();
    if (!hold) shed();
    for (let j = 0, y = y0; j < H; j++, y += ys) {
      for (let i = 0; i < W; i++) {
        const x = flip && Math.abs(gx) < 0.3 ? W - 1 - i : x0 + xs * i, p = y * W + x;
        if (!g[p] || seen[p] === tick) continue;
        // внутри сугроба двигаться некуда
        if ((x === 0 || g[p - 1]) && (x === W - 1 || g[p + 1]) && (y === 0 || g[p - W]) && (y === H - 1 || g[p + W])) { vx[p] = vy[p] = 0; continue; }
        let u = (vx[p] + ax) * drag, v = (vy[p] + ay) * drag, sp = Math.hypot(u, v);
        if (sp > VT) { u *= VT / sp; v *= VT / sp; sp = VT; }
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(u), Math.abs(v)) * dt));
        let px = x + ox[p], py = y + oy[p], cx = x, cy = y;
        for (let k = 0; k < n; k++) {
          px += (u * dt) / n; py += (v * dt) / n;
          const nx = Math.round(px), ny = Math.round(py);
          if (nx === cx && ny === cy) continue;
          if (free(nx, ny)) { cx = nx; cy = ny; continue; }
          // столкновение: облачко снежной пыли и скольжение вдоль склона
          if (sp > VT * 0.45 && Math.random() < 0.05) puff(cx, cy, u, v);
          const main = (Math.random() < mix ? lo + 1 : lo) % 8, side = Math.random() < 0.5 ? 1 : 7;
          let slid = false;
          // по склону комочек съезжает сразу на несколько клеток — так сходит лавина
          for (let run = Math.abs(gx) > 0.2 * f ? 12 : 2; run > 0; run--) {
            let go = false;
            for (const add of [0, side, 8 - side, 2, 6]) {
              const d = DIR[(main + add) % 8], dot = (d[0] * gx + d[1] * gy) / (f || 1);
              // снег липкий: по пологому склону не ползёт, пока телефон не наклонят заметно
              if (dot < (add === 2 || add === 6 ? 0.2 : 0.05) || !free(cx + d[0], cy + d[1])) continue;
              const w = Math.max(sp * 0.8, 40 * f * dot);
              u = d[0] * w; v = d[1] * w;
              cx += d[0]; cy += d[1];
              go = slid = true;
              break;
            }
            if (!go) break;
          }
          if (!slid) { u *= 0.15; v *= 0.15; }
          px = cx; py = cy;
          if (!slid) break;
        }
        if (cy > y && hold) {
          let kept = false;
          for (let h = y + 1; h <= cy && !kept; h++) if (ledgeAt[h * W + cx]) kept = settle(cx, h);
          if (kept) { g[p] = 0; vx[p] = vy[p] = ox[p] = oy[p] = 0; continue; }
        }
        const q = cy * W + cx;
        if (q !== p) { const t = shade[p]; g[p] = 0; g[q] = 1; shade[p] = shade[q]; shade[q] = t; }
        vx[q] = u; vy[q] = v;
        ox[q] = Math.max(-0.5, Math.min(0.5, px - cx)); oy[q] = Math.max(-0.5, Math.min(0.5, py - cy));
        seen[q] = tick;
      }
    }
  }
  // ---------- снежные шапки: снег ложится на верхние края карточек и кнопок ----------
  let ledges = [], ledgeAt = null;
  const upright = () => gy > 0.5 && Math.abs(gx) < 0.45;
  function findLedges() {
    ledges = [];
    ledgeAt = new Uint8Array(W * H);
    const open = document.querySelector("dialog[open]"), root = open || document;
    const list = [...root.querySelectorAll(".now-card, .pair, .exam, .install-banner, .wd, .sections button, .bottom-bar, .topbar .chip, #viewSeg, .setup-card, .set-group, .msg, .btn-primary, .wk-day")];
    if (open) list.push(open);
    for (const el of list) {
      const b = el.getBoundingClientRect(), top = Math.round(b.top / size), rad = Math.min(14, b.height / 2) * 0.45;
      const x0 = Math.max(0, Math.ceil((b.left + rad) / size)), x1 = Math.min(W - 1, Math.floor((b.right - rad) / size));
      if (b.width < 30 || top < 3 || top >= H || x1 - x0 < 5 || ledges.length > 60) continue;
      const wave = Math.random() * 6.3, max = new Uint8Array(x1 - x0 + 1).map((_, k) => {
        const edge = Math.min(k, x1 - x0 - k); // к краям шапка сходит на нет, сверху она неровная
        return Math.min(edge + 1, 2.4 + 1.1 * Math.sin(k / 4.3 + wave) + 0.8 * Math.sin(k / 1.9 + wave * 2));
      });
      ledges.push({ top, x0, max, n: new Uint8Array(max.length) });
      ledgeAt.fill(ledges.length, top * W + x0, top * W + x1 + 1);
    }
  }
  // комочек пролетает край карточки: иногда остаётся на ней
  function settle(x, y) {
    const l = ledges[ledgeAt[y * W + x] - 1], k = x - l.x0;
    if (l.n[k] >= l.max[k] || Math.random() > 0.5) return false;
    const a = k ? l.n[k - 1] : 9, b = k < l.n.length - 1 ? l.n[k + 1] : 9;
    if (l.n[k] > Math.min(a, b)) return false; // ровный валик, без столбиков
    l.n[k]++;
    return true;
  }
  // наклонили телефон — шапки ссыпаются
  function shed() {
    for (const l of ledges) for (let k = 0; k < l.n.length; k++) {
      while (l.n[k]) { const y = l.top - l.n[k]--; if (y >= 0) g[y * W + l.x0 + k] = 1; }
    }
  }
  // общая картина: сыпучий снег + шапки; возвращает [сколько сыпучего, сколько в шапках]
  function compose() {
    let loose = 0, caps = 0;
    for (let p = 0; p < g.length; p++) { dens[p] = g[p] ? 255 : 0; loose += g[p]; }
    for (const l of ledges) for (let k = 0; k < l.n.length; k++) for (let h = 1; h <= l.n[k]; h++) {
      const y = l.top - h + 1; // нижний ряд лежит на самом краю карточки
      if (y >= 0) { dens[y * W + l.x0 + k] = 255; caps++; }
    }
    return [loose, caps];
  }

  // снежная пыль: лёгкая, почти не падает, клубится и тает в воздухе
  function puff(x, y, u, v) {
    if (dust.length > 240) return;
    for (let i = 0; i < 2; i++) {
      flake((x + 0.5) * size, (y + 0.5) * size, (-u * 0.12 + (Math.random() - 0.5) * 22) * size, (-v * 0.16 + (Math.random() - 0.5) * 16) * size, Math.random() < 0.3, 0.75);
    }
  }
  function flake(x, y, u, v, star, fadeBy) {
    dust.push({ x, y, u, v, star, fadeBy, kind: (Math.random() * 3) | 0, r: star ? 3 + Math.random() * 5 : 1 + Math.random() * 3.4, a: 0.6 + Math.random() * 0.4,
      t: Math.random() * 6.3, w: (Math.random() - 0.5) * 5 });
  }
  // рисунок снежинок делаем один раз: три разных кристалла и мягкая пушинка
  let art = null;
  function sprites() {
    const mk = (draw) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.translate(32, 32); draw(x); return c; };
    const crystal = (rays) => mk((x) => {
      x.lineCap = "round";
      for (const [w, col] of [[5, "rgba(70,115,175,.35)"], [2.6, "#fff"]]) {
        x.lineWidth = w; x.strokeStyle = col;
        for (let i = 0; i < 6; i++) {
          x.rotate(Math.PI / 3);
          x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -28);
          for (const [at, len] of rays) { x.moveTo(-len * 0.8, -at - len * 0.6); x.lineTo(0, -at); x.lineTo(len * 0.8, -at - len * 0.6); }
          x.stroke();
        }
      }
    });
    const soft = mk((x) => {
      const q = x.createRadialGradient(0, 0, 0, 0, 0, 30);
      q.addColorStop(0, "#fff"); q.addColorStop(0.45, "rgba(248,252,255,.85)"); q.addColorStop(1, "rgba(200,222,246,0)");
      x.fillStyle = q; x.fillRect(-32, -32, 64, 64);
    });
    return { stars: [crystal([[9, 7], [18, 8]]), crystal([[13, 11]]), crystal([[7, 5], [14, 7], [21, 5]])], soft };
  }
  function blow(dt, k) {
    art = art || sprites();
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.u += (gx * 170 + Math.sin(d.y / 23 + d.t) * 90) * dt; d.v += gy * 170 * dt;
      d.u *= 1 - 2.6 * dt; d.v *= 1 - 2.6 * dt;
      d.x += d.u * dt; d.y += d.v * dt; d.t += d.w * dt; d.a -= d.fadeBy * dt;
      if (!d.star) d.r += 1.6 * dt;
      if (d.a <= 0) { dust.splice(i, 1); continue; }
      const rr = d.r * k * (d.star ? 1 : 1.7);
      ctx.globalAlpha = Math.min(1, d.a);
      ctx.setTransform(Math.cos(d.t), Math.sin(d.t), -Math.sin(d.t), Math.cos(d.t), d.x * k, d.y * k);
      ctx.drawImage(d.star ? art.stars[d.kind] : art.soft, -rr, -rr, rr * 2, rr * 2);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }

  // ---------- фактура снега на видеочипе (WebGL); если его нет — простая отрисовка paint() ----------
  let gl = null, gv = null, U = null, dens = null;
  const FRAG = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D S, N; uniform vec2 R, C; uniform float T, P;
  float at(vec2 u) { return texture2D(S, u).r; }
  void main() {
    vec2 px = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y), uv = px / R, t = 1.0 / C;
    float c = at(uv);
    vec2 a1 = t * 1.25, a2 = t * 3.4;
    float b = (at(uv + vec2(a1.x, 0.)) + at(uv - vec2(a1.x, 0.)) + at(uv + vec2(0., a1.y)) + at(uv - vec2(0., a1.y))) * .17
            + (at(uv + a1 * .75) + at(uv - a1 * .75) + at(uv + vec2(a1.x, -a1.y) * .75) + at(uv - vec2(a1.x, -a1.y) * .75)) * .08;
    float l = at(uv - vec2(a2.x, 0.)), r = at(uv + vec2(a2.x, 0.)), u = at(uv - vec2(0., a2.y)), d = at(uv + vec2(0., a2.y));
    float wide = (l + r + u + d) * .25;
    vec4 n = texture2D(N, px / (P * 118.)), m = texture2D(N, px / (P * 420.) + .37), o = texture2D(N, px.yx / (P * 1900.) + .71);
    float f = mix(b, c, .42), th = .43 + (m.b - .5) * .30 + (n.b - .5) * .34;
    float a = smoothstep(th - .07, th + .10, f);
    // рельеф: крупные комья + мелкие зёрна + закругление у края сугроба
    vec3 nor = normalize(vec3((n.rg - .5) * .60 + (m.rg - .5) * .50 + (o.rg - .5) * .34 + vec2(l - r, u - d) * -.8, 1.));
    float light = dot(nor, normalize(vec3(-.42, -.62, .78)));
    vec3 col = mix(vec3(.78, .87, .965), vec3(1.), smoothstep(.32, .82, light));
    col = mix(vec3(1.), col, .55 + .45 * wide);
    col *= mix(vec3(1.), vec3(.955, .98, 1.), wide * (.4 + .6 * uv.y));
    float glint = step(.90, n.a) * pow(max(0., sin(T * 2.6 + n.a * 700. + m.a * 60.)), 14.);
    col = min(col + glint * .55, 1.);
    // тень на карточках под снегом
    vec2 q = uv - t * vec2(.6, 1.2);
    float s = smoothstep(.25, 1., (at(q) + at(q + vec2(a1.x, 0.)) + at(q - vec2(a1.x, 0.)) + at(q - vec2(0., a1.y))) * .25) * .15 * (1. - a);
    gl_FragColor = vec4(col * a + vec3(.10, .22, .42) * s, a + s);
  }`;
  // бесшовный рисунок зёрен: наклон поверхности (rg), высота (b), искры (a)
  function grain() {
    const Z = 256, h = new Float32Array(Z * Z), out = new Uint8Array(Z * Z * 4);
    for (const [cells, amp] of [[8, 0.30], [20, 0.30], [48, 0.30], [110, 0.22]]) {
      const lat = Float32Array.from({ length: cells * cells }, Math.random);
      for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) {
        const fx = (x / Z) * cells, fy = (y / Z) * cells, ix = fx | 0, iy = fy | 0;
        let tx = fx - ix, ty = fy - iy; tx *= tx * (3 - 2 * tx); ty *= ty * (3 - 2 * ty);
        const X = (ix + 1) % cells, Y = (iy + 1) % cells;
        h[y * Z + x] += amp * ((lat[iy * cells + ix] * (1 - tx) + lat[iy * cells + X] * tx) * (1 - ty) + (lat[Y * cells + ix] * (1 - tx) + lat[Y * cells + X] * tx) * ty);
      }
    }
    for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) {
      const p = y * Z + x, dx = h[y * Z + ((x + 255) & 255)] - h[y * Z + ((x + 1) & 255)], dy = h[((y + 255) & 255) * Z + x] - h[((y + 1) & 255) * Z + x];
      out[p * 4] = 128 + Math.max(-127, Math.min(127, dx * 620)); out[p * 4 + 1] = 128 + Math.max(-127, Math.min(127, dy * 620));
      out[p * 4 + 2] = Math.min(255, (h[p] / 1.12) * 255); out[p * 4 + 3] = Math.random() * 255;
    }
    return out;
  }
  function makeGL() {
    gv = document.createElement("canvas");
    gl = gv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("snow shader", gl.getProgramInfoLog(pr)); gl = null; return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    U = {};
    for (const k of ["S", "N", "R", "C", "T", "P"]) U[k] = gl.getUniformLocation(pr, k);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, grain());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(U.S, 0); gl.uniform1i(U.N, 1);
    gv.addEventListener("webglcontextlost", () => { gl = null; stop(); });
  }
  function render(ts) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, W, H, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, dens);
    gl.uniform2f(U.C, W, H);
    gl.uniform1f(U.T, (ts / 1000) % 600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.clearRect(0, 0, cv.width, cv.height);
  }

  // убрать n случайных комочков; surface — только с поверхности (так тает сугроб)
  function drop(n, surface) {
    let gone = 0;
    for (let tries = n * (surface ? 60 : 6); tries > 0 && gone < n; tries--) {
      const x = (Math.random() * W) | 0, y = (Math.random() * H) | 0, p = y * W + x;
      if (!g[p] || (!surface && lump[p] < Math.random() * 0.95)) continue;
      if (surface && x > 0 && x < W - 1 && y > 0 && y < H - 1 && g[p - 1] && g[p + 1] && g[p - W] && g[p + W]) continue;
      g[p] = 0; vx[p] = vy[p] = ox[p] = oy[p] = 0; gone++;
    }
    return gone;
  }
  // нажали кнопку — человек работает: остатки сразу исчезают
  function tap() { if (performance.now() - t0 > 400) fade(); }
  function fade() {
    if (hurry || !box) return;
    hurry = true;
    const mine = box;
    box.style.transition = "opacity .45s";
    box.style.opacity = "0";
    setTimeout(() => { if (hurry && box === mine) stop(); }, 460);
  }
  function wipe(e) {
    if (!box || !g) return;
    if (e.type === "pointermove" && e.pointerType === "mouse" && !e.buttons) return;
    const cx = (e.clientX / innerWidth) * W, cy = (e.clientY / innerHeight) * H, r = 7;
    for (let y = Math.max(0, (cy - r) | 0); y < Math.min(H, cy + r); y++)
      for (let x = Math.max(0, (cx - r) | 0); x < Math.min(W, cx + r); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) g[y * W + x] = 0;
    for (const l of ledges) if (Math.abs(l.top - cy) < r) for (let k = 0; k < l.n.length; k++) if (Math.abs(l.x0 + k - cx) < r) l.n[k] = 0;
    wiped = true;
  }
  function paint() {
    const d = img.data;
    for (let y = 0, p = 0; y < H; y++) {
      for (let x = 0; x < W; x++, p++) {
        const o = p * 4;
        if (!dens[p]) {
          // мягкая тень у края снега, чтобы он был виден и на белых карточках
          const near = (y < H - 1 && !!dens[p + W]) + (y > 0 && !!dens[p - W]) + (x > 0 && !!dens[p - 1]) + (x < W - 1 && !!dens[p + 1]);
          if (near > 2) { d[o] = 240; d[o + 1] = 247; d[o + 2] = 254; d[o + 3] = 225; } // крошечные дырки в снегу не видны
          else { d[o] = 92; d[o + 1] = 132; d[o + 2] = 184; d[o + 3] = near * 24; }
          continue;
        }
        const top = y === 0 || !dens[p - W], s = shade[p] + (top ? 0 : 7) + (y / H) * 9; // край светлее, глубина голубее
        d[o] = 255 - s * 1.5; d[o + 1] = 255 - s * 0.85; d[o + 2] = 255 - s * 0.2; d[o + 3] = 255;
      }
    }
    small.getContext("2d").putImageData(img, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, cv.width, cv.height);
  }
  function frame(ts) {
    if (!box) return;
    const dt = Math.min(50, Math.max(0, ts - last)), age = ts - t0;
    last = ts;
    if (age > COVER || wiped) {
      // рыхлый снег оседает: лишнее исчезает, остальное осыпается
      if (extra > 0) extra -= drop(Math.min(extra, Math.ceil((W * H * dt) / 700)), false) || extra;
      // при наклоне считаем чаще: лавина сходит несколькими слоями сразу
      const parts = Math.abs(gx) > 0.2 || gy < 0 ? 5 : 2;
      for (let i = 0; i < parts; i++) flow(dt / 1000 / parts);
      if (age > COVER + CALM) drop(Math.ceil((W * H * KEEP * dt) / (MELT * 1.4)), true);
      const end = COVER + CALM + MELT;
      if (age > end) drop(Math.ceil((W * H * dt) / 6000), true); // сугроб дотаял, шапки на карточках ещё лежат
      if (age > end + CAPS) fade();
    }
    const [loose, caps] = compose();
    if (gl) render(ts); else paint();
    blow(dt / 1000, cv.width / innerWidth);
    if ((!loose && !caps && !dust.length) || !ok()) return stop();
    raf = requestAnimationFrame(frame);
  }

  // ---------- встряхивание ----------
  let hits = [], prev = null, rest = 0;
  function motion(e) {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null) return;
    gravity(a);
    const now = performance.now();
    if (prev) {
      const jump = Math.hypot(a.x - prev.x, a.y - prev.y, a.z - prev.z);
      // резкий рывок; трёх рывков за секунду при ходьбе не бывает
      if (jump > 15 && (!hits.length || now - hits[hits.length - 1] > 90)) hits.push(now);
    }
    prev = { x: a.x, y: a.y, z: a.z };
    hits = hits.filter((t) => now - t < 1000);
    if (hits.length >= 3 && now > rest) {
      hits = [];
      rest = now + 2500;
      if (start() && window.Support) window.Support.act("snow_shake");
    }
  }
  let listening = false;
  function listen() {
    if (listening || !window.DeviceMotionEvent) return;
    listening = true;
    addEventListener("devicemotion", motion);
  }
  // iPhone даёт датчик движения только с разрешения и только по нажатию
  async function permit() {
    const D = window.DeviceMotionEvent;
    if (!D) return;
    if (typeof D.requestPermission !== "function") return listen();
    try { if ((await D.requestPermission()) === "granted") { localStorage.setItem("oshtu.shake", "1"); listen(); } } catch {}
  }

  function init() {
    if (window.Kiosk && window.Kiosk.on) return;
    const box = document.getElementById("nyGroup");
    if (!box) return; // не сезон
    const btn = document.createElement("button"), hint = document.createElement("div");
    btn.type = "button";
    btn.id = "snowBtn";
    btn.className = "btn btn-block";
    hint.className = "set-hint";
    box.append(btn, hint);
    const label = () => {
      const t = T[(window.I18N && window.I18N.lang) || "ru"] || T.ru, show = root.classList.contains("ny") && !calmUser.matches;
      btn.textContent = t[0];
      hint.textContent = t[1];
      btn.hidden = hint.hidden = !show;
    };
    label();
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang", "class"] });
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      permit(); // заодно включаем встряхивание на iPhone
      const s = document.getElementById("settings");
      if (s && s.open) s.close();
      gx = 0; gy = 1;
      if (start() && window.Support) window.Support.act("snow_button");
    });

    // requestPermission есть и в новом Chrome, но там датчик работает сразу; ждать нажатия нужно только на iPhone
    const asks = ios && window.DeviceMotionEvent && typeof window.DeviceMotionEvent.requestPermission === "function";
    if (!asks) listen();
    else {
      // в приложении для iPhone разрешение даёт само приложение; в Safari спрашиваем, только если человек уже соглашался
      let agreed = false;
      try { agreed = localStorage.getItem("oshtu.shake") === "1"; } catch {}
      if (agreed || (window.OshtuNative && window.OshtuNative.motion)) document.addEventListener("click", permit, { once: true, capture: true });
    }
    if (matchMedia("(hover: none)").matches) setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(warm) : warm()), 5000);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    addEventListener("resize", () => { if (box && (Math.abs(W * size - innerWidth) > 60 || (innerWidth > innerHeight) !== W > H)) stop(); });
  }
  // готовим видеочип заранее, в свободную минуту: иначе первый снег запнётся на полсекунды
  function warm() {
    if (cv || !ok() || calmUser.matches) return;
    makeGL(); cv = document.createElement("canvas"); ctx = cv.getContext("2d"); art = sprites();
  }
  window.Snowfall = { start, stop };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
