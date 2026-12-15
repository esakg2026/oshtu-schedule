// Отзывы, чат помощи (бот + связь с разработчиком) и анонимная статистика использования.
// Данные идут в Supabase через функции oshtu_track / oshtu_feedback_send / oshtu_chat_*.
// Пользователь узнаётся только по случайному номеру устройства — без имени, телефона и т.п.
(function () {
  "use strict";
  const C = window.Core;
  const I = window.I18N;
  const APP_VERSION = "1.9";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const lang = () => (I && I.lang) || "ru";

  // ---------- тексты ----------
  const T = {
    ru: {
      rateTitle: "Как вам приложение?", rateSub: "Оцените «Расписание ОшТУ» — это помогает сделать его лучше.",
      ratePh: "Коротко: что нравится, что улучшить? (необязательно)", send: "Отправить", later: "Позже",
      thanks: "Спасибо за отзыв! 💙", chooseStars: "Выберите от 1 до 5 звёзд", sendErr: "Не удалось отправить — проверьте интернет",
      stars: ["Плохо", "Так себе", "Нормально", "Хорошо", "Отлично!"],
      helpTitle: "Помощь", helpHello: "Здравствуйте! Я помощник «Расписания ОшТУ». Задайте вопрос — отвечу сразу. Если нужен живой человек, нажмите «Написать разработчику».",
      ask: "Напишите вопрос…", toDev: "Написать разработчику", toBot: "Спросить помощника",
      devMode: "Сообщение уйдёт разработчику (Эркебаев Самат). Ответ придёт сюда.", devSent: "Сообщение отправлено разработчику. Ответ появится в этом чате.",
      unknown: "Точного ответа у меня нет — я передал ваш вопрос разработчику. Ответ появится здесь.",
      you: "Вы", bot: "Помощник", dev: "Разработчик", newReply: "💬 Пришёл ответ от разработчика",
      quick: ["Как обновляется расписание?", "Как добавить виджет?", "Не приходят напоминания", "Что такое чётная неделя?"],
      sGroup: "Отзыв и помощь", sRate: "⭐ Оценить приложение", sHelp: "💬 Помощь и чат", offline: "Нет интернета — сообщение не отправлено",
    },
    ky: {
      rateTitle: "Тиркеме сизге жактыбы?", rateSub: "«ОшТУ жадыбалын» баалаңыз — бул аны жакшыртууга жардам берет.",
      ratePh: "Кыскача: эмнеси жакты, эмнени жакшыртуу керек? (милдеттүү эмес)", send: "Жөнөтүү", later: "Кийинчерээк",
      thanks: "Пикириңиз үчүн рахмат! 💙", chooseStars: "1ден 5ке чейин жылдыз тандаңыз", sendErr: "Жөнөтүү мүмкүн болбоду — интернетти текшериңиз",
      stars: ["Начар", "Анча эмес", "Орточо", "Жакшы", "Эң сонун!"],
      helpTitle: "Жардам", helpHello: "Саламатсызбы! Мен «ОшТУ жадыбалынын» жардамчысымын. Суроо бериңиз — дароо жооп берем. Тирүү адам керек болсо, «Иштеп чыгуучуга жазуу» баскычын басыңыз.",
      ask: "Сурооңузду жазыңыз…", toDev: "Иштеп чыгуучуга жазуу", toBot: "Жардамчыдан суроо",
      devMode: "Билдирүү иштеп чыгуучуга (Эркебаев Самат) жөнөтүлөт. Жооп ушул жерге келет.", devSent: "Билдирүү иштеп чыгуучуга жөнөтүлдү. Жооп ушул чатта пайда болот.",
      unknown: "Так жообу менде жок — сурооңузду иштеп чыгуучуга жөнөттүм. Жооп ушул жерде пайда болот.",
      you: "Сиз", bot: "Жардамчы", dev: "Иштеп чыгуучу", newReply: "💬 Иштеп чыгуучудан жооп келди",
      quick: ["Жадыбал кантип жаңыланат?", "Виджетти кантип кошом?", "Эскертүүлөр келбей жатат", "Жуп апта деген эмне?"],
      sGroup: "Пикир жана жардам", sRate: "⭐ Тиркемени баалоо", sHelp: "💬 Жардам жана чат", offline: "Интернет жок — билдирүү жөнөтүлгөн жок",
    },
    en: {
      rateTitle: "How do you like the app?", rateSub: "Rate “OshTU Schedule” — it helps us make it better.",
      ratePh: "In short: what do you like, what to improve? (optional)", send: "Send", later: "Later",
      thanks: "Thanks for your feedback! 💙", chooseStars: "Choose 1 to 5 stars", sendErr: "Couldn't send — check your internet",
      stars: ["Bad", "Meh", "Okay", "Good", "Excellent!"],
      helpTitle: "Help", helpHello: "Hi! I'm the OshTU Schedule assistant. Ask a question and I'll answer right away. If you need a real person, tap “Message the developer”.",
      ask: "Type your question…", toDev: "Message the developer", toBot: "Ask the assistant",
      devMode: "Your message goes to the developer (Samat Erkebaev). The reply will appear here.", devSent: "Message sent to the developer. The reply will appear in this chat.",
      unknown: "I don't have an exact answer — I've passed your question to the developer. The reply will appear here.",
      you: "You", bot: "Assistant", dev: "Developer", newReply: "💬 The developer has replied",
      quick: ["How is the schedule updated?", "How do I add a widget?", "Reminders don't arrive", "What is an even week?"],
      sGroup: "Feedback & help", sRate: "⭐ Rate the app", sHelp: "💬 Help & chat", offline: "No internet — message not sent",
    },
  };
  const tt = (k) => (T[lang()] || T.ru)[k] ?? T.ru[k];

  // ---------- база знаний помощника ----------
  // keys — слова для поиска (на всех трёх языках), a — ответ на каждом языке.
  const KB = [
    { keys: ["обнов", "синхрон", "актуал", "свеж", "жаңы", "update", "sync", "fresh", "суббот", "ишемби", "saturday"],
      a: {
        ru: "Расписание сверяется с сайтом portal.oshtu.kg каждые 20 минут. Каждую субботу ОшТУ выкладывает расписание на следующую неделю — приложение подхватывает его само. Обновить вручную: нажмите на «Онлайн» вверху или ⚙ → «Обновить расписание сейчас».",
        ky: "Жадыбал portal.oshtu.kg сайты менен ар 20 мүнөттө салыштырылат. Ар ишембиде ОшТУ кийинки аптанын жадыбалын жарыялайт — тиркеме аны өзү алат. Колго жаңылоо: жогорудагы «Онлайн» дегенди басыңыз же ⚙ → «Жадыбалды азыр жаңылоо».",
        en: "The schedule is checked against portal.oshtu.kg every 20 minutes. Every Saturday OshTU publishes next week's schedule and the app picks it up automatically. To refresh manually, tap “Online” at the top or ⚙ → “Refresh schedule now”.",
      } },
    { keys: ["виджет", "widget", "рабочий стол", "главный экран", "башкы экран", "home screen"],
      a: {
        ru: "Android: скачайте приложение (⚙ → «Скачать приложение для Android»), откройте его, затем долгое нажатие на пустом месте экрана → «Виджеты» → «Расписание ОшТУ». iPhone: ⚙ → «Настроить виджет для iPhone» (через бесплатное приложение Scriptable).",
        ky: "Android: тиркемени жүктөп алыңыз (⚙ → «Android үчүн тиркемени жүктөө»), ачыңыз, андан соң экрандын бош жерин узак басыңыз → «Виджеттер» → «Расписание ОшТУ». iPhone: ⚙ → «iPhone үчүн виджетти жөндөө» (акысыз Scriptable тиркемеси аркылуу).",
        en: "Android: download the app (⚙ → “Download the Android app”), open it, then long-press an empty spot on the screen → “Widgets” → “Расписание ОшТУ”. iPhone: ⚙ → “Set up the iPhone widget” (via the free Scriptable app).",
      } },
    { keys: ["напомин", "уведомл", "звук", "голос", "мелод", "эскерт", "билдирме", "үн", "remind", "notif", "sound", "voice", "alarm"],
      a: {
        ru: "⚙ → «Напоминание перед парой»: выберите 5, 10 или 15 минут и стиль — простой, обычный (мелодия) или голосовой. Нажмите «Проверить напоминание». В Android-приложении разрешите уведомления и «Будильники и напоминания». В браузере напоминания работают, только пока сайт открыт.",
        ky: "⚙ → «Пара алдында эскертүү»: 5, 10 же 15 мүнөттү жана стилди тандаңыз — жөнөкөй, кадимки (обон) же үн менен. «Эскертүүнү текшерүү» баскычын басыңыз. Android тиркемесинде билдирмелерге жана «Ойготкучтар жана эскертүүлөргө» уруксат бериңиз. Браузерде эскертүүлөр сайт ачык турганда гана иштейт.",
        en: "⚙ → “Reminder before class”: choose 5, 10 or 15 minutes and a style — simple, normal (melody) or voice. Tap “Test reminder”. In the Android app allow notifications and “Alarms & reminders”. In a browser, reminders only work while the site is open.",
      } },
    { keys: ["чётн", "четн", "нечет", "неделя", "верх", "нижн", "жуп", "так апта", "апта", "odd", "even", "week"],
      a: {
        ru: "На сайте ОшТУ ячейка делится линией: сверху — нечётная неделя, снизу — чётная. Приложение само чередует недели и показывает нужную. Если перепутано — ⚙ → «Какая неделя сейчас».",
        ky: "ОшТУнун сайтында уяча сызык менен бөлүнөт: үстү — так апта, асты — жуп апта. Тиркеме апталарды өзү алмаштырып, керектүүсүн көрсөтөт. Эгер чаташса — ⚙ → «Азыр кайсы апта».",
        en: "On the OshTU site each cell is split by a line: above — the odd week, below — the even week. The app alternates weeks automatically. If it's wrong, use ⚙ → “Which week is it now”.",
      } },
    { keys: ["время", "звон", "во сколько", "начина", "убакыт", "саат", "башта", "time", "start", "bell", "8:30"],
      a: {
        ru: "Время пар: 1-я 8:30–9:50, 2-я 10:00–11:20, 3-я 11:50–13:10, 4-я 13:20–14:40, 5-я 14:50–16:10, 6-я 16:20–17:40.",
        ky: "Паралардын убактысы: 1-пара 8:30–9:50, 2-пара 10:00–11:20, 3-пара 11:50–13:10, 4-пара 13:20–14:40, 5-пара 14:50–16:10, 6-пара 16:20–17:40.",
        en: "Class times: 1st 8:30–9:50, 2nd 10:00–11:20, 3rd 11:50–13:10, 4th 13:20–14:40, 5th 14:50–16:10, 6th 16:20–17:40.",
      } },
    { keys: ["групп", "сменить", "преподав", "аудитор", "выбрать", "топ", "тайпа", "окутуучу", "өзгөрт", "group", "teacher", "room", "change"],
      a: {
        ru: "Нажмите на название группы вверху слева (или ⚙ → «Сменить»). Можно выбрать студента (группу), преподавателя или аудиторию.",
        ky: "Жогорку сол жактагы тайпанын атын басыңыз (же ⚙ → «Өзгөртүү»). Студентти (тайпаны), окутуучуну же аудиторияны тандоого болот.",
        en: "Tap the group name at the top left (or ⚙ → “Change”). You can choose a student group, a teacher or a room.",
      } },
    { keys: ["экзам", "зачёт", "зачет", "сесси", "лаз", "exam", "credit", "laz"],
      a: {
        ru: "Под днём недели есть вкладки «Зачёты и экзамены» и «ЛАЗ». Графики появляются автоматически, как только ОшТУ их опубликует.",
        ky: "Аптанын күнүнүн астында «Зачёттор жана экзамендер» жана «ЛАЗ» өтмөктөрү бар. Графиктер ОшТУ жарыялаары менен өзү пайда болот.",
        en: "Below the day view there are “Credits & exams” and “LAZ” tabs. The schedules appear automatically as soon as OshTU publishes them.",
      } },
    { keys: ["интернет", "офлайн", "без сети", "offline", "internet", "тармак", "байланыш"],
      a: {
        ru: "Приложение работает без интернета: последнее расписание сохраняется на телефоне. Когда связь появится, оно обновится само.",
        ky: "Тиркеме интернетсиз да иштейт: акыркы жадыбал телефондо сакталат. Байланыш пайда болгондо өзү жаңыланат.",
        en: "The app works offline: the latest schedule is saved on your phone and refreshes by itself when you're back online.",
      } },
    { keys: ["язык", "кыргыз", "англ", "тил", "language", "english", "kyrgyz"],
      a: {
        ru: "Язык меняется в ⚙ → «🌐 Язык»: русский, кыргызча или English.",
        ky: "Тил ⚙ → «🌐 Тил» бөлүмүндө өзгөрөт: орусча, кыргызча же English.",
        en: "Change the language in ⚙ → “🌐 Language”: Russian, Kyrgyz or English.",
      } },
    { keys: ["установ", "скачать", "apk", "приложен", "орнот", "жүктө", "install", "download", "app store", "play"],
      a: {
        ru: "Android: ⚙ → «Скачать приложение для Android (APK)» и установите (разрешите установку из браузера). iPhone: в Safari «Поделиться» → «На экран Домой». Сайт: oshtu-schedule.onrender.com",
        ky: "Android: ⚙ → «Android үчүн тиркемени жүктөө (APK)» жана орнотуңуз (браузерден орнотууга уруксат бериңиз). iPhone: Safari'де «Бөлүшүү» → «Башкы экранга». Сайт: oshtu-schedule.onrender.com",
        en: "Android: ⚙ → “Download the Android app (APK)” and install it (allow installs from the browser). iPhone: in Safari, “Share” → “Add to Home Screen”. Website: oshtu-schedule.onrender.com",
      } },
    { keys: ["ошибк", "неправил", "не так", "не совпад", "не работ", "ката", "туура эмес", "иштебей", "wrong", "error", "bug", "broken"],
      a: {
        ru: "Сначала обновите: ⚙ → «Обновить расписание сейчас». Расписание берётся прямо с сайта ОшТУ — если там изменения, они появятся в течение 20 минут. Если ошибка остаётся — нажмите «Написать разработчику» и опишите, что не так.",
        ky: "Адегенде жаңылаңыз: ⚙ → «Жадыбалды азыр жаңылоо». Жадыбал түз эле ОшТУнун сайтынан алынат — өзгөрүүлөр 20 мүнөттүн ичинде чыгат. Ката кала берсе — «Иштеп чыгуучуга жазуу» баскычын басып, эмне туура эмес экенин жазыңыз.",
        en: "First refresh: ⚙ → “Refresh schedule now”. The schedule comes straight from the OshTU site — changes appear within 20 minutes. If it's still wrong, tap “Message the developer” and describe the problem.",
      } },
    { keys: ["кто сделал", "автор", "разработ", "esa", "самат", "ким жасаган", "иштеп чыгуучу", "who made", "developer", "author", "contact", "связ"],
      a: {
        ru: "Приложение сделала компания ESA, владелец — Эркебаев Самат Адылович. Чтобы связаться, нажмите «Написать разработчику» ниже.",
        ky: "Тиркемени ESA компаниясы жасаган, ээси — Эркебаев Самат Адылович. Байланышуу үчүн төмөндөгү «Иштеп чыгуучуга жазуу» баскычын басыңыз.",
        en: "The app is made by ESA, owner Samat Adylovich Erkebaev. To get in touch, tap “Message the developer” below.",
      } },
    { keys: ["данные", "конфиденц", "личн", "privacy", "data", "маалымат", "купуя"],
      a: {
        ru: "Мы не собираем имя, телефон и другие личные данные. Для статистики хранится только случайный номер устройства и сколько раз открывали приложение. Подробнее — ⚙ → «Политика конфиденциальности».",
        ky: "Атыңызды, телефонуңузду жана башка жеке маалыматты чогултпайбыз. Статистика үчүн түзмөктүн кокус номери жана тиркеме канча жолу ачылганы гана сакталат. Толугураак — ⚙ → «Купуялык саясаты».",
        en: "We don't collect your name, phone or other personal data. For statistics we only store a random device number and how often the app was opened. More in ⚙ → “Privacy policy”.",
      } },
  ];
  // \b не работает с кириллицей, поэтому граница слова задаётся явно
  const GREET_RE = /^\s*(привет|здравств|здрасте|добр(ый|ое)\s+(день|вечер|утро)|салам|ассалом|ассалам|салем|кандайсыз|кандай)/i;
  const GREET_EN = /^\s*(hi|hello|hey|good\s+(morning|afternoon|evening))\b/i;
  const GREET = { test: (s) => GREET_RE.test(s) || GREET_EN.test(s) };
  const THANK = /(спасибо|рахмат|thank)/i;

  function botAnswer(q) {
    const s = q.toLowerCase();
    const l = lang();
    if (THANK.test(s)) return { ru: "Пожалуйста! Обращайтесь 🙂", ky: "Эч нерсе эмес! Дагы суроо болсо жазыңыз 🙂", en: "You're welcome! Ask anytime 🙂" }[l];
    let best = null, score = 0;
    for (const item of KB) {
      const n = item.keys.reduce((a, k) => a + (s.includes(k) ? 1 : 0), 0);
      if (n > score) { score = n; best = item; }
    }
    if (best) return best.a[l] || best.a.ru;
    if (GREET.test(s)) return tt("helpHello");
    return null;
  }

  // ---------- устройство, платформа, счётчики ----------
  const store = C.store;
  function deviceId() {
    let id = store.get("oshtu.device");
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      id = crypto.randomUUID ? crypto.randomUUID()
        : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
      store.set("oshtu.device", id);
    }
    return id;
  }
  function platform() {
    if (window.OshtuAndroid && window.OshtuAndroid.saveSettings) return "android-app";
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.oshtu) return "ios-app";
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const ua = navigator.userAgent;
    const os = /android/i.test(ua) ? "android" : /iphone|ipad|ipod/i.test(ua) ? "ios" : "desktop";
    return (standalone ? "pwa-" : "web-") + os;
  }
  const settings = () => store.get("oshtu.settings", {}) || {};

  // локальная статистика для окна отзыва: сколько раз открыто, в какие дни, какие кнопки нажимались
  function local() {
    const f = store.get("oshtu.fb", null) || { opens: 0, days: [], acts: [], rated: false, prompts: 0, nextAt: 0 };
    f.acts = f.acts || []; f.days = f.days || [];
    return f;
  }

  const pending = store.get("oshtu.actions", {}) || {};
  function act(name) {
    if (!/^[a-z0-9_.-]{1,30}$/.test(name)) return;
    pending[name] = (pending[name] || 0) + 1;
    store.set("oshtu.actions", pending);
    const f = local();
    if (!f.acts.includes(name)) { f.acts.push(name); store.set("oshtu.fb", f); }
  }

  let unread = 0;
  async function track() {
    const s = settings();
    const f = local();
    const n = new Date();
    const today = `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`;
    f.opens++;
    if (today && !f.days.includes(today)) f.days = [...f.days.slice(-30), today];
    store.set("oshtu.fb", f);
    const actions = { ...pending };
    try {
      const r = await C.rpc("oshtu_track", {
        p_device: deviceId(), p_platform: platform(), p_lang: lang(), p_mode: s.mode || null,
        p_target: s.targetName || null, p_version: APP_VERSION, p_actions: actions,
      });
      for (const k of Object.keys(actions)) delete pending[k];
      store.set("oshtu.actions", pending);
      setUnread(r && r.unread || 0);
      if (unread) toast(tt("newReply"), 4000);
    } catch {}
    maybeAskRating();
  }

  function setUnread(n) {
    unread = n;
    const b = $("settingsBtn");
    if (b) b.classList.toggle("has-badge", n > 0);
    const h = $("sHelpBtn");
    if (h) h.dataset.badge = n > 0 ? String(n) : "";
  }

  function toast(msg, ms = 2600) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), ms);
  }

  // ---------- окно отзыва ----------
  // Появляется само, когда человек уже освоился: открыл приложение ≥4 раз в ≥2 разных дня
  // и попробовал ≥4 разных функций. «Позже» — спросим снова через 8 открытий (не больше 3 раз).
  function maybeAskRating() {
    const f = local();
    if (f.rated || f.prompts >= 3 || f.opens < Math.max(4, f.nextAt)) return;
    if (f.days.length < 2 || f.acts.length < 4) return;
    setTimeout(() => {
      const anyOpen = document.querySelector("dialog[open]") || ($("main") && $("main").hidden);
      if (anyOpen) return;
      f.prompts++;
      f.nextAt = f.opens + 8;
      store.set("oshtu.fb", f);
      openRate(true);
    }, 4000);
  }

  let stars = 0;
  function openRate(auto) {
    const d = $("rateDlg");
    stars = 0;
    $("rateText").value = "";
    $("rateTitle").textContent = tt("rateTitle");
    $("rateSub").textContent = tt("rateSub");
    $("rateText").placeholder = tt("ratePh");
    $("rateSend").textContent = tt("send");
    $("rateLater").textContent = tt("later");
    drawStars();
    act(auto ? "rate_auto" : "rate_open");
    d.showModal ? d.showModal() : d.setAttribute("open", "");
  }
  function drawStars() {
    document.querySelectorAll("#rateStars button").forEach((b) => {
      const v = +b.dataset.v;
      b.classList.toggle("on", v <= stars);
      b.setAttribute("aria-pressed", v <= stars ? "true" : "false");
    });
    $("rateHint").textContent = stars ? tt("stars")[stars - 1] : "";
  }
  async function sendRate() {
    if (!stars) { toast(tt("chooseStars")); return; }
    const s = settings();
    const btn = $("rateSend");
    btn.disabled = true;
    try {
      await C.rpc("oshtu_feedback_send", {
        p_device: deviceId(), p_stars: stars, p_comment: $("rateText").value.trim() || null,
        p_platform: platform(), p_lang: lang(), p_target: s.targetName || null, p_version: APP_VERSION,
      });
      const f = local(); f.rated = true; store.set("oshtu.fb", f);
      $("rateDlg").close();
      toast(tt("thanks"));
    } catch {
      toast(tt("sendErr"));
    } finally {
      btn.disabled = false;
    }
  }

  // ---------- чат помощи ----------
  let toDev = false, pollT = null, history = [];
  function fmtTime(ts) {
    const d = new Date(ts);
    return isNaN(d) ? "" : `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  // Ответы помощника: **жирный** показываем жирным (после экранирования — безопасно), «# » в начале строк убираем.
  function fmtBody(m) {
    const safe = esc(m.body);
    if (m.sender === "user") return safe;
    return safe.replace(/^#{1,6}\s+/gm, "").replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  }
  function drawChat() {
    const box = $("chatList");
    const who = { user: tt("you"), bot: tt("bot"), admin: tt("dev") };
    const hello = `<div class="msg bot"><b>${esc(tt("bot"))}</b><p>${esc(tt("helpHello"))}</p></div>`;
    box.innerHTML = hello + history.map((m) =>
      `<div class="msg ${m.sender}"><b>${esc(who[m.sender] || "")}<small>${fmtTime(m.at)}</small></b><p>${fmtBody(m)}</p></div>`).join("");
    box.scrollTop = box.scrollHeight;
  }
  function drawQuick() {
    $("chatQuick").innerHTML = toDev ? "" : tt("quick").map((q) => `<button class="chip-q" type="button">${esc(q)}</button>`).join("");
  }
  function drawMode() {
    $("chatMode").textContent = toDev ? tt("toBot") : tt("toDev");
    $("chatModeHint").textContent = toDev ? tt("devMode") : "";
    $("chatModeHint").hidden = !toDev;
    $("chatInput").placeholder = tt("ask");
    $("chatTitle").textContent = tt("helpTitle");
    drawQuick();
  }
  async function loadChat() {
    try {
      const r = await C.rpc("oshtu_chat_get", { p_device: deviceId() });
      if (Array.isArray(r)) {
        history = r;
        drawChat();
        setUnread(0);
        const lastAdmin = r.filter((m) => m.sender === "admin").map((m) => m.id).pop() || 0;
        store.set("oshtu.chatSeen", Math.max(lastAdmin, store.get("oshtu.chatSeen", 0) || 0));
      }
    } catch {}
  }
  function openChat() {
    const d = $("chatDlg");
    toDev = false;
    drawMode();
    drawChat();
    act("chat_open");
    d.showModal ? d.showModal() : d.setAttribute("open", "");
    loadChat();
    clearInterval(pollT);
    pollT = setInterval(() => (d.open ? loadChat() : clearInterval(pollT)), 15000);
    setTimeout(() => $("chatInput").focus(), 200);
  }
  // ---------- ИИ-помощник (Claude через функцию oshtu-ai на сервере; ключ только там) ----------
  function aiBases() {
    const cfg = window.APP_CONFIG || {};
    const local = !/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const proxy = local ? "https://oshtu-schedule.onrender.com/sb" : `${location.origin}/sb`;
    return [proxy, cfg.SUPABASE_URL].filter(Boolean);
  }

  // Открытое расписание выбранной группы/преподавателя/аудитории на 7 дней — чтобы ИИ мог ответить «какие у меня пары».
  function scheduleContext() {
    try {
      const s = settings();
      if (!s.targetId) return "";
      const sem = s.semester && s.semester !== "auto" ? Number(s.semester) : C.autoSemester();
      const data = store.get(`oshtu.tt.${s.mode || "group"}.${s.targetId}.${sem}`);
      if (!data || !data.raw) return "";
      data.kind = s.mode || "group";
      const who = { group: "группа", teacher: "преподаватель", room: "аудитория" }[data.kind] || "группа";
      const lines = [`Выбрано в приложении: ${who} ${s.targetFull || s.targetName || ""}`.trim()];
      const wdn = ["", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
      for (let i = 0; i < 7; i++) {
        const d = C.addDays(new Date(), i);
        const wd = C.weekdayIndex(d);
        if (wd === 7) continue;
        const parity = C.weekType(d, s.weekFlip) === "top" ? "нечётная" : "чётная";
        const pairs = C.dayLessons(C.daysFor(data, d), d, s.weekFlip);
        const head = `${wdn[wd]} ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")} (${parity} неделя)`;
        if (!pairs.length) { lines.push(`${head}: пар нет`); continue; }
        lines.push(`${head}:`);
        for (const p of pairs) {
          for (const l of p.lessons) {
            const type = C.TYPES[l.type] ? C.TYPES[l.type].label : "";
            const parts = [l.subject, type, l.teacher && `преп. ${l.teacher}`, l.group && `группа ${l.group}`, l.room && `ауд. ${l.room}`, l.sub && `${l.sub} подгруппа`].filter(Boolean);
            lines.push(`  ${p.n} пара ${p.start || ""}–${p.end || ""}: ${parts.join(", ")}`);
          }
        }
      }
      return lines.join("\n").slice(0, 3900);
    } catch {
      return "";
    }
  }

  async function askAI(text) {
    // последние сообщения до текущего вопроса (в конце history уже лежат сам вопрос и «…»)
    const past = history.slice(-10, -2).filter((m) => m.body !== "…").map((m) => ({ role: m.sender === "user" ? "user" : "assistant", text: m.body }));
    const n = new Date();
    const body = JSON.stringify({
      device: deviceId(), lang: lang(), question: text, history: past, schedule: scheduleContext(),
      today: `${n.getDate()}.${n.getMonth() + 1}.${n.getFullYear()}`,
    });
    const key = (window.APP_CONFIG || {}).SUPABASE_KEY;
    for (const base of aiBases()) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 45000);
      try {
        const r = await fetch(`${base}/functions/v1/oshtu-ai`, {
          method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body, signal: ctrl.signal, cache: "no-store",
        });
        if (r.status >= 500) continue;
        return await r.json();
      } catch {
        /* следующий путь */
      } finally {
        clearTimeout(timer);
      }
    }
    return null;
  }

  async function sendChat(text) {
    text = String(text || "").trim();
    if (!text) return;
    if (!navigator.onLine) { toast(tt("offline")); return; }
    const now = new Date().toISOString();
    history.push({ sender: "user", body: text, at: now });
    $("chatInput").value = "";

    let answer = null;
    if (toDev) {
      history.push({ sender: "bot", body: tt("devSent"), at: now });
      drawChat();
    } else {
      const typing = { sender: "bot", body: "…", at: now };
      history.push(typing);
      drawChat();
      $("chatForm").querySelector("button").disabled = true;
      const r = await askAI(text);
      $("chatForm").querySelector("button").disabled = false;
      const aiText = r && typeof r.answer === "string" && r.answer.trim() ? r.answer.trim() : null;
      answer = aiText || botAnswer(text);
      typing.body = answer || tt("unknown");
      typing.at = new Date().toISOString();
      drawChat();
      act(r && r.ai ? "chat_ai" : answer ? "chat_bot" : "chat_unknown");
    }
    if (toDev) act("chat_dev");
    try {
      await C.rpc("oshtu_chat_send", { p_device: deviceId(), p_text: text, p_bot: answer, p_to_admin: toDev });
    } catch {
      toast(tt("sendErr"));
    }
  }

  // ---------- разметка ----------
  function inject() {
    const html = `
<dialog id="rateDlg" class="sheet rate-sheet">
  <div class="sheet-handle"></div>
  <div class="sheet-head"><h2 id="rateTitle"></h2><button class="icon-btn" data-close aria-label="✕">✕</button></div>
  <p class="set-hint" id="rateSub" style="margin-top:4px"></p>
  <div class="stars" id="rateStars" role="group">
    ${[1, 2, 3, 4, 5].map((v) => `<button type="button" data-v="${v}" aria-label="${v}">★</button>`).join("")}
  </div>
  <div class="rate-hint" id="rateHint"></div>
  <textarea id="rateText" class="rate-text" maxlength="1000" rows="3"></textarea>
  <button id="rateSend" class="btn btn-primary btn-block" type="button"></button>
  <button id="rateLater" class="btn btn-ghost btn-block" type="button"></button>
</dialog>
<dialog id="chatDlg" class="sheet chat-sheet">
  <div class="sheet-handle"></div>
  <div class="sheet-head"><h2 id="chatTitle"></h2><button class="icon-btn" data-close aria-label="✕">✕</button></div>
  <div id="chatList" class="chat-list" aria-live="polite"></div>
  <div id="chatQuick" class="chat-quick"></div>
  <div class="set-hint" id="chatModeHint" hidden></div>
  <form id="chatForm" class="chat-form">
    <input id="chatInput" maxlength="1000" autocomplete="off" />
    <button class="btn btn-primary btn-sm" type="submit" aria-label="send">➤</button>
  </form>
  <button id="chatMode" class="btn btn-block btn-sm" type="button"></button>
</dialog>`;
    document.body.insertAdjacentHTML("beforeend", html);

    for (const id of ["rateDlg", "chatDlg"]) {
      const d = $(id);
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    }
    $("rateStars").onclick = (e) => {
      const b = e.target.closest("button");
      if (b) { stars = +b.dataset.v; drawStars(); }
    };
    $("rateSend").onclick = sendRate;
    $("rateLater").onclick = () => $("rateDlg").close();
    $("chatForm").onsubmit = (e) => { e.preventDefault(); sendChat($("chatInput").value); };
    $("chatQuick").onclick = (e) => { const b = e.target.closest(".chip-q"); if (b) sendChat(b.textContent); };
    $("chatMode").onclick = () => { toDev = !toDev; drawMode(); $("chatInput").focus(); };
  }

  // кнопки в настройках
  function bindSettings() {
    const r = $("sRateBtn"), h = $("sHelpBtn");
    if (r) r.onclick = () => { $("settings").close(); openRate(false); };
    if (h) h.onclick = () => { $("settings").close(); openChat(); };
    relabel();
  }
  function relabel() {
    const g = $("sSupportLabel"), r = $("sRateBtn"), h = $("sHelpBtn");
    if (g) g.textContent = tt("sGroup");
    if (r) r.textContent = tt("sRate");
    if (h) h.textContent = tt("sHelp");
  }

  // отслеживаем нажатия по основным кнопкам (только названия функций, без содержимого)
  const ACT_MAP = {
    "#viewSeg [data-view=week]": "view_week", "#viewSeg [data-view=day]": "view_day",
    "#sectionSeg [data-sec=exams]": "sec_exams", "#sectionSeg [data-sec=laz]": "sec_laz", "#sectionSeg [data-sec=classes]": "sec_classes",
    "#prevBtn": "nav", "#nextBtn": "nav", "#todayBtn": "today", "#weekStrip .wd": "day_pick",
    "#settingsBtn": "settings", "#groupBtn": "change_target", "#syncBtn": "sync",
    "#sLang button": "lang", "#sNotify button": "notify", "#sNotifyStyle button": "notify_style", "#sTestSound": "notify_test",
    "#sWeek button": "week_flip", "#sSemester button": "semester", "#sTheme button": "theme",
    "#sRefresh": "refresh", "#widgetCopy": "widget_copy", "#apkBannerBtn": "apk_download", "#apkBlock a": "apk_download",
    "#iosBlock a": "ios_widget", "#installBtn": "pwa_install", "#sInstall": "pwa_install", "#setupSave": "setup_done",
  };
  function bindTracking() {
    document.addEventListener("click", (e) => {
      for (const [sel, name] of Object.entries(ACT_MAP)) {
        if (e.target.closest(sel)) { act(name); break; }
      }
    }, true);
    let hidden = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") hidden = Date.now();
      else if (hidden && Date.now() - hidden > 30 * 60e3) track(); // вернулись через 30+ минут — новое открытие
    });
  }

  function init() {
    // пришли по QR-коду с плаката — посчитать один раз за сеанс
    try {
      if (new URLSearchParams(location.search).get("src") === "qr" && !sessionStorage.getItem("oshtu.qr")) {
        sessionStorage.setItem("oshtu.qr", "1");
        act("qr_scan");
      }
    } catch {}
    inject();
    bindSettings();
    bindTracking();
    // ждём, пока пользователь выберет расписание (новые пользователи тоже считаются)
    track();
    setInterval(() => { if (document.visibilityState === "visible" && !$("chatDlg").open) checkUnread(); }, 5 * 60e3);
  }
  async function checkUnread() {
    try {
      const r = await C.rpc("oshtu_chat_get", { p_device: deviceId() });
      if (Array.isArray(r)) {
        const known = store.get("oshtu.chatSeen", 0) || 0;
        const lastAdmin = r.filter((m) => m.sender === "admin").map((m) => m.id).pop() || 0;
        if (lastAdmin > known) { store.set("oshtu.chatSeen", lastAdmin); setUnread(1); toast(tt("newReply"), 4000); }
      }
    } catch {}
  }

  window.Support = { act, openRate, openChat, relabel, botAnswer, version: APP_VERSION };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
