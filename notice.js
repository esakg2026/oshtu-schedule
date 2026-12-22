// Объявление: зимние каникулы 22–31 декабря 2026 (приказ Минобрнауки КР № 842 от 21.12.2026).
// Показывается только до конца 31 декабря по времени Бишкека (UTC+6), потом само исчезает,
// и приложение работает как обычно. Чтобы проверить заранее: ?notice=1, выключить проверку: ?notice=0.
(function () {
  "use strict";
  const START = Date.UTC(2026, 11, 21, 18); // 22.12.2026 00:00 Бишкек
  const END = Date.UTC(2026, 11, 31, 18);   // 01.01.2027 00:00 Бишкек
  const PDF = "prikaz-842-kanikuly.pdf";

  let force = null;
  try {
    const q = new URLSearchParams(location.search).get("notice");
    if (q === "1" || q === "0") sessionStorage.setItem("oshtu.notice", q);
    force = sessionStorage.getItem("oshtu.notice");
  } catch {}
  const now = Date.now();
  const active = force === "1" || (force !== "0" && now >= START && now < END);
  if (!active) return;

  const root = document.documentElement;
  root.classList.add("holiday");

  // день d (по календарю) попадает в каникулы 22–31 декабря 2026?
  const isHolidayDay = (d) => d instanceof Date && d.getFullYear() === 2026 && d.getMonth() === 11 && d.getDate() >= 22;
  window.OshtuHoliday = (d) => root.classList.contains("holiday") && isHolidayDay(d);

  const T = {
    ru: {
      title: "Зимние каникулы: 22–31 декабря",
      sub: "Занятий нет. Сессия перенесена на время после каникул.",
      more: "Подробно",
      head: "Приказ о зимних каникулах",
      meta: "Министерство науки, высшего образования и инноваций КР · № 842 от 21.12.2026",
      points: [
        "С 22 по 31 декабря 2026 года — каникулы для студентов вузов и колледжей Кыргызстана.",
        "Зимняя экзаменационная сессия переносится на время после каникул.",
        "Учебные программы будут выполнены полностью: вузы изменят график учёбы.",
        "Сотрудники вузов в эти дни работают с 10:00 до 15:00 или удалённо.",
        "Причина — рост заболеваемости ОРВИ. Берегите себя!",
      ],
      full: "Полный текст приказа",
      pdf: "Открыть приказ (PDF)",
      close: "Закрыть",
      ends: (n) => `До конца каникул: ${n} ${n === 1 ? "день" : n < 5 ? "дня" : "дней"}`,
    },
    ky: {
      title: "Кышкы каникул: 22–31-декабрь",
      sub: "Сабак жок. Сессия каникулдан кийинки мезгилге жылдырылды.",
      more: "Толугураак",
      head: "Кышкы каникул жөнүндө буйрук",
      meta: "КР Илим, жогорку билим берүү жана инновациялар министрлиги · № 842, 21.12.2026",
      points: [
        "2026-жылдын 22-декабрынан 31-декабрына чейин ЖОЖ жана колледж студенттери үчүн каникул.",
        "Кышкы экзамендик сессия каникулдан кийинки мезгилге жылдырылат.",
        "Окуу программалары толук аткарылат: окуу графиги өзгөртүлөт.",
        "Кызматкерлер бул күндөрү 10:00дөн 15:00гө чейин же аралыктан иштешет.",
        "Себеби — КРВИ менен ооругандардын көбөйүшү. Ден соолугуңарды сактагыла!",
      ],
      full: "Буйруктун толук тексти",
      pdf: "Буйрукту ачуу (PDF)",
      close: "Жабуу",
      ends: (n) => `Каникулдун бүтүшүнө ${n} күн калды`,
    },
    en: {
      title: "Winter break: December 22–31",
      sub: "No classes. The exam session is moved to after the break.",
      more: "Details",
      head: "Order on the winter break",
      meta: "Ministry of Science, Higher Education and Innovation of the Kyrgyz Republic · No. 842, 21.12.2026",
      points: [
        "December 22–31, 2026: winter break for students of universities and colleges in Kyrgyzstan.",
        "The winter exam session is moved to after the break.",
        "Study programmes will be completed in full; universities will adjust their timetables.",
        "University staff work 10:00–15:00 or remotely during these days.",
        "Reason: rising cases of acute respiratory infections. Take care!",
      ],
      full: "Full text of the order (Russian)",
      pdf: "Open the order (PDF)",
      close: "Close",
      ends: (n) => `${n} day${n === 1 ? "" : "s"} left of the break`,
    },
    tr: {
      title: "Kış tatili: 22–31 Aralık",
      sub: "Ders yok. Sınav dönemi tatilden sonraya ertelendi.",
      more: "Ayrıntılar",
      head: "Kış tatili kararı",
      meta: "Kırgız Cumhuriyeti Bilim, Yükseköğretim ve İnovasyon Bakanlığı · No. 842, 21.12.2026",
      points: [
        "22–31 Aralık 2026: Kırgızistan'daki üniversite ve kolej öğrencileri için tatil.",
        "Kış sınav dönemi tatilden sonraya ertelendi.",
        "Eğitim programları eksiksiz tamamlanacak; ders takvimi güncellenecek.",
        "Personel bu günlerde 10:00–15:00 arası ya da uzaktan çalışır.",
        "Neden: solunum yolu enfeksiyonlarındaki artış. Kendinize iyi bakın!",
      ],
      full: "Kararın tam metni (Rusça)",
      pdf: "Kararı aç (PDF)",
      close: "Kapat",
      ends: (n) => `Tatilin bitmesine ${n} gün`,
    },
    zh: {
      title: "寒假：12月22日–31日",
      sub: "停课。考试周推迟到寒假之后。",
      more: "详情",
      head: "关于寒假的命令",
      meta: "吉尔吉斯共和国科学、高等教育与创新部 · 第842号，2026年12月21日",
      points: [
        "2026年12月22日至31日：吉尔吉斯斯坦高校和学院学生放寒假。",
        "冬季考试周推迟到寒假结束之后。",
        "教学计划将全部完成，学校会调整教学安排。",
        "这几天教职工工作时间为10:00–15:00或远程办公。",
        "原因：急性呼吸道感染病例增加。请保重身体！",
      ],
      full: "命令全文（俄语）",
      pdf: "打开命令（PDF）",
      close: "关闭",
      ends: (n) => `距寒假结束还有 ${n} 天`,
    },
    ko: {
      title: "겨울방학: 12월 22–31일",
      sub: "수업이 없습니다. 시험 기간은 방학 이후로 연기되었습니다.",
      more: "자세히",
      head: "겨울방학에 관한 명령",
      meta: "키르기스스탄 과학·고등교육·혁신부 · 제842호, 2026.12.21",
      points: [
        "2026년 12월 22일–31일: 키르기스스탄 대학·전문대 학생 방학.",
        "겨울 시험 기간은 방학이 끝난 뒤로 연기됩니다.",
        "교육 과정은 모두 진행되며 학사 일정이 조정됩니다.",
        "교직원은 이 기간 10:00–15:00 또는 원격으로 근무합니다.",
        "이유: 급성 호흡기 감염 증가. 건강 조심하세요!",
      ],
      full: "명령 전문 (러시아어)",
      pdf: "명령 열기 (PDF)",
      close: "닫기",
      ends: (n) => `방학 종료까지 ${n}일`,
    },
  };

  const FULL_RU = [
    "<b>Об установлении зимних каникул и режиме работы</b>",
    "В связи с ростом заболеваемости острыми респираторными вирусными инфекциями, в целях предупреждения их дальнейшего распространения, охраны здоровья населения и стабилизации эпидемиологической ситуации, в соответствии с распоряжением Кабинета Министров Кыргызской Республики от 21 декабря 2026 года № 974-р, <b>приказываю:</b>",
    "1. Установить с 22 по 31 декабря 2026 года каникулы для обучающихся образовательных организаций высшего и среднего профессионального образования Кыргызской Республики, независимо от формы собственности.",
    "2. Руководителям образовательных организаций высшего и среднего профессионального образования, независимо от формы собственности:",
    "1) внести соответствующие изменения в графики учебного процесса;",
    "2) обеспечить реализацию образовательных программ в полном объеме, принять меры по недопущению нарушения академических прав обучающихся;",
    "3) обеспечить перенос зимних экзаменационных сессий на период после завершения зимних каникул;",
    "4) установить в период с 22 по 31 декабря 2026 года (включительно) сокращенный режим рабочего времени с 10:00 до 15:00 с сохранением размера заработной платы либо при необходимости организовать перевод части сотрудников на дистанционный формат работы без ущерба для непрерывности образовательного процесса и выполнения управленческих функций (образовательным организациям частной формы собственности рекомендовать установление аналогичного режима);",
    "5) обеспечить проведение санитарно-противоэпидемических (профилактических) мероприятий на рабочих местах;",
    "6) обеспечить постоянную доступность и нахождение на оперативной связи руководителей образовательных организаций и их заместителей для решения служебных вопросов.",
    "3. Контроль за исполнением настоящего приказа возложить на заместителя министра Н. Кубатбек уулу.",
    "Министр Г. Т. Исаматова",
  ];
  const FULL_KY = [
    "<b>Кышкы каникулдарды белгилөө жана иш режими жөнүндө</b>",
    "Курч респиратордук вирустук инфекциялар менен ооругандардын саны өскөндүгүнө байланыштуу, алардын мындан ары жайылышын алдын алуу, калктын ден соолугун сактоо жана эпидемиологиялык кырдаалды турукташтыруу максатында, Кыргыз Республикасынын Министрлер Кабинетинин 2026-жылдын 21-декабрындагы № 974-т тескемесине ылайык <b>буйрук кылам:</b>",
    "1. Менчигинин түрүнө карабастан Кыргыз Республикасынын жогорку жана орто кесиптик билим берүү уюмдарынын билим алуучулары үчүн 2026-жылдын 22-декабрынан 31-декабрына чейин каникул белгиленсин.",
    "2. Менчигинин түрүнө карабастан жогорку жана орто кесиптик билим берүү уюмдарынын жетекчилери:",
    "1) окуу процессинин графиктерине тиешелүү өзгөртүүлөрдү киргизсин;",
    "2) билим берүү программаларынын толук көлөмдө ишке ашырылышын камсыз кылсын, билим алуучулардын академиялык укуктарынын бузулушуна жол бербөө боюнча чараларды көрсүн;",
    "3) кышкы экзамендик сессияларды кышкы каникул аяктагандан кийинки мезгилге жылдырууну камсыз кылсын;",
    "4) 2026-жылдын 22-декабрынан 31-декабрына чейинки (кошкондо) мезгилде эмгек акынын (акчалай үлүштүн) өлчөмүн сактоо менен кызматкерлер үчүн 10:00дөн 15:00гө чейин жумуш убактысынын кыскартылган режимин белгилесин же зарыл болгон учурда окуу процессинин үзгүлтүксүздүгүнө жана башкаруучулук милдеттердин аткарылышына зыян келтирбестен кызматкерлердин бир бөлүгүн аралыктан иштөө форматына которууну уюштурсун (жеке менчик формасындагы билим берүү уюмдарга ушундай режимди белгилөө сунушталсын);",
    "5) жумуш орундарында санитардык-эпидемияга каршы (профилактикалык) иш-чаралардын жүргүзүлүшүн камсыз кылсын;",
    "6) билим берүү уюмдарынын жетекчилеринин жана алардын орун басарларынын кызматтык маселелер боюнча ыкчам байланышта жана туруктуу жеткиликтүү болушун камсыз кылсын.",
    "3. Ушул буйруктун аткарылышын контролдоо министрдин орун басары Н. Кубатбек уулуна жүктөлсүн.",
    "Министр Г. Т. Исаматова",
  ];

  const NOTE = {
    ru: ["Каникулы — пар нет", "Пары не проводятся. Ниже обычное расписание — оно вернётся после каникул.", "На этой неделе каникулы 22–31 декабря: пар нет."],
    ky: ["Каникул — сабак жок", "Сабактар өтпөйт. Төмөндө кадимки жадыбал — ал каникулдан кийин кайтат.", "Бул жумада 22–31-декабрь каникул: сабак жок."],
    en: ["Winter break — no classes", "Classes are not held. Below is the usual timetable; it returns after the break.", "Winter break December 22–31: no classes this week."],
    tr: ["Tatil — ders yok", "Dersler yapılmıyor. Aşağıda olağan program var; tatilden sonra geri döner.", "22–31 Aralık tatil: bu hafta ders yok."],
    zh: ["寒假 — 停课", "不上课。下面是平时的课表，寒假后恢复。", "12月22日–31日寒假：本周停课。"],
    ko: ["방학 — 수업 없음", "수업이 없습니다. 아래는 평소 시간표이며 방학 후 다시 적용됩니다.", "12월 22–31일 방학: 이번 주 수업 없음."],
  };
  window.OshtuHolidayNote = (week) => {
    const n = NOTE[lang()] || NOTE.ru;
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    return week
      ? '<div class="hol-note"><span aria-hidden="true">❄️</span><div><b>' + esc(n[2]) + "</b></div></div>"
      : '<div class="hol-note"><span aria-hidden="true">❄️</span><div><b>' + esc(n[0]) + "</b><p>" + esc(n[1]) + "</p></div></div>";
  };

  const lang = () => {
    const l = (window.I18N && window.I18N.lang) || (root.lang || "ru").slice(0, 2);
    return T[l] ? l : "ru";
  };
  const daysLeft = () => Math.max(1, Math.ceil((END - Date.now()) / 86400000));

  const css = document.createElement("style");
  css.textContent = `
html.holiday #nowCard{display:none!important}
.hol-note{display:flex;gap:10px;align-items:flex-start;margin:0 0 12px;padding:12px 14px;border-radius:16px;
  background:var(--surface);box-shadow:var(--shadow);border-left:4px solid #3b82f6}
.hol-note span{font-size:22px;line-height:1.1}
.hol-note b{display:block}
.hol-note p{margin:3px 0 0;color:var(--muted);font-size:13px}
.hol-day .pair{opacity:.5}
.hol-banner{display:flex;align-items:center;gap:12px;margin:10px 0 4px;padding:12px 14px;border-radius:18px;
  background:linear-gradient(135deg,#2f6fd6,#5b5bf6);color:#fff;box-shadow:var(--shadow)}
.hol-banner .hol-ico{font-size:26px;line-height:1}
.hol-banner .hol-txt{flex:1;min-width:0}
.hol-banner b{display:block;font-size:16px}
.hol-banner span{display:block;font-size:13px;opacity:.92;margin-top:2px}
.hol-banner button{flex:none;border:0;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;font-size:14px;
  background:#fff;color:#2f4fd6;cursor:pointer}
.hol-sheet .hol-meta{color:var(--muted);font-size:13px;margin:6px 0 12px}
.hol-sheet ul{margin:0;padding-left:20px}
.hol-sheet li{margin:6px 0;line-height:1.4}
.hol-sheet details{margin-top:14px;background:var(--surface);border-radius:14px;padding:10px 14px}
.hol-sheet summary{font-weight:700;cursor:pointer}
.hol-sheet details p{font-size:14px;line-height:1.45;margin:8px 0}
.hol-sheet .hol-left{margin-top:12px;font-weight:700}
.hol-sheet .hol-actions{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.hol-sheet .hol-actions a{text-decoration:none;text-align:center}
.hol-sheet .hol-body{overflow:auto;max-height:68dvh}
`;
  document.head.appendChild(css);

  const banner = document.createElement("div");
  banner.className = "hol-banner";
  banner.setAttribute("role", "status");
  banner.innerHTML = '<div class="hol-ico" aria-hidden="true">❄️</div><div class="hol-txt"><b></b><span></span></div><button type="button"></button>';

  const dlg = document.createElement("dialog");
  dlg.className = "sheet hol-sheet";
  dlg.innerHTML =
    '<div class="sheet-handle"></div><div class="sheet-head"><h2></h2><button type="button" class="icon-btn hol-x" aria-label="">✕</button></div>' +
    '<div class="hol-body"><div class="hol-meta"></div><ul></ul><div class="hol-left"></div>' +
    '<details><summary></summary><div class="hol-full"></div></details>' +
    '<div class="hol-actions"><a class="btn btn-primary btn-block" target="_blank" rel="noopener" href="' + PDF + '"></a>' +
    '<button type="button" class="btn btn-ghost btn-block hol-close"></button></div></div>';

  function render() {
    const l = lang(), t = T[l];
    banner.querySelector("b").textContent = t.title;
    banner.querySelector("span").textContent = t.sub;
    banner.querySelector("button").textContent = t.more;
    dlg.querySelector("h2").textContent = t.head;
    dlg.querySelector(".hol-x").setAttribute("aria-label", t.close);
    dlg.querySelector(".hol-meta").textContent = t.meta;
    dlg.querySelector("ul").innerHTML = "";
    for (const p of t.points) {
      const li = document.createElement("li");
      li.textContent = p;
      dlg.querySelector("ul").appendChild(li);
    }
    dlg.querySelector(".hol-left").textContent = t.ends(daysLeft());
    dlg.querySelector("summary").textContent = t.full;
    dlg.querySelector(".hol-full").innerHTML = (l === "ky" ? FULL_KY : FULL_RU).map((s) => "<p>" + s + "</p>").join("");
    dlg.querySelector(".hol-actions a").textContent = t.pdf;
    dlg.querySelector(".hol-close").textContent = t.close;
  }

  function open() {
    render();
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  }
  function close() {
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  }

  function mount() {
    const main = document.getElementById("main");
    if (!main) return;
    const top = main.querySelector(".topbar");
    if (top) top.after(banner);
    else main.prepend(banner);
    document.body.appendChild(dlg);
    banner.querySelector("button").addEventListener("click", open);
    dlg.querySelector(".hol-x").addEventListener("click", close);
    dlg.querySelector(".hol-close").addEventListener("click", close);
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    render();
    // язык меняется — меняем и текст объявления
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["lang"] });
    // каникулы закончились, пока приложение открыто, — убираем объявление
    const timer = setInterval(() => {
      if (force !== "1" && Date.now() >= END) {
        clearInterval(timer);
        banner.remove();
        dlg.remove();
        root.classList.remove("holiday");
      }
    }, 60000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
