# Генератор обзорных страниц для поисковиков (ru / ky / en) + sitemap.xml + robots.txt.
# Запуск: python build-seo.py   (после правок текста — запустить снова и загрузить файлы)
import json, html, datetime, pathlib

BASE = "https://oshtu-schedule.onrender.com"
TODAY = datetime.date.today().isoformat()
PAGES = {"ru": "raspisanie-oshtu.html", "ky": "oshtu-jadybaly.html", "en": "oshtu-schedule.html"}
LOCALE = {"ru": "ru_RU", "ky": "ky_KG", "en": "en_US"}
LANG_NAME = {"ru": "Русский", "ky": "Кыргызча", "en": "English"}
TIMES = [("08:30", "09:50"), ("10:00", "11:20"), ("11:50", "13:10"), ("13:20", "14:40"), ("14:50", "16:10"), ("16:20", "17:40")]

T = {
  "ru": {
    "title": "Расписание ОшТУ — пары, преподаватели и аудитории онлайн",
    "desc": "Расписание занятий ОшТУ на сегодня и неделю: группы, преподаватели, аудитории, зачёты, экзамены и ЛАЗ. Бесплатно, без интернета, Android и iPhone.",
    "kicker": "Официальное приложение ОшТУ для студентов и преподавателей · одобрено ректором",
    "h1": "Расписание ОшТУ",
    "lead": "Пары на сегодня и на неделю в одном экране. Приложение берёт расписание с портала portal.oshtu.kg, сверяет его каждые 20 минут и сохраняет на телефоне, поэтому открывается мгновенно даже без интернета.",
    "open": "Открыть расписание", "apk": "Скачать для Android", "ios": "Виджет для iPhone",
    "free": "Бесплатно. Без регистрации. Русский, кыргызча, English.",
    "featH": "Что умеет приложение",
    "feats": [
      ("Сегодня и вся неделя", "Текущая пара подсвечена, видно, сколько до конца и что дальше. Чётная и нечётная недели чередуются сами. Каждую субботу ОшТУ выкладывает новое расписание, приложение подхватывает его без вашего участия.", "shot-day.webp", "Расписание группы на сегодня"),
      ("Студент, преподаватель или аудитория", "Выберите группу, свою фамилию или кабинет. Преподаватель видит, у какой группы и где пара. По аудитории видно, когда кабинет свободен.", "shot-teacher.webp", "Расписание преподавателя"),
      ("Зачёты, экзамены и ЛАЗ", "Даты, время, аудитории и консультации собраны отдельно. График появляется сам, как только университет его опубликует.", "shot-exams.webp", "Зачёты и экзамены группы"),
      ("Напоминание перед парой", "За 5, 10 или 15 минут: обычный звук, своя мелодия или голос, который называет предмет, аудиторию и преподавателя.", "shot-reminders.webp", "Настройки напоминаний"),
    ],
    "widgetH": "Виджет на экран телефона", "widgetP": "Пары дня видны прямо на рабочем столе Android и на экране iPhone, кнопками ‹ › можно листать дни.",
    "stepsH": "Как начать", "steps": [
      "Откройте oshtu-schedule.onrender.com в браузере телефона или наведите камеру на QR-код с плаката.",
      "Выберите факультет, курс и группу. Преподаватель выбирает свою кафедру и фамилию, а для аудитории нужен корпус и номер кабинета.",
      "Добавьте приложение на главный экран или скачайте Android-версию с виджетом. Выбор запоминается, дальше расписание открывается сразу.",
    ],
    "timeH": "Время пар в ОшТУ", "pair": "пара", "timeNote": "Время обновлено в декабре 2026 года. Между 2-й и 3-й парой — большая перемена, 30 минут.",
    "faqH": "Частые вопросы",
    "faq": [
      ("Откуда берётся расписание?", "С открытого раздела «Расписание занятий» на portal.oshtu.kg. Сервер сверяет его каждые 20 минут, поэтому изменения появляются в приложении почти сразу."),
      ("Нужен ли интернет?", "Только для первой загрузки. Потом расписание хранится на телефоне и открывается без сети. Когда интернет появится, оно обновится само."),
      ("Это бесплатно?", "Да, полностью бесплатно, без рекламы и регистрации."),
      ("Как скачать на Android?", "Откройте сайт и в настройках нажмите «Скачать приложение для Android (APK)». После установки добавьте виджет: долгое нажатие на экране → «Виджеты» → «Расписание ОшТУ»."),
      ("Есть ли версия для iPhone?", "Да. Сайт можно добавить на экран «Домой» через Safari, а пары дня вывести виджетом через бесплатное приложение Scriptable — инструкция на странице «Виджет для iPhone»."),
      ("Что такое чётная и нечётная неделя?", "На сайте ОшТУ ячейка делится линией: сверху — нечётная неделя, снизу — чётная. Приложение само показывает нужную половину."),
      ("Как связаться с разработчиком?", "В приложении: настройки → «Помощь и чат» → «Написать разработчику». Ответ придёт в этот же чат."),
    ],
    "aboutH": "О проекте",
    "about": "Официальное приложение ОшТУ: работа одобрена ректором университета. Разработчик — компания ESA, владелец — Эркебаев Самат Адылович. Работает в браузере, как Android-приложение с виджетом и на iPhone. Интерфейс и голосовые напоминания — на русском, кыргызском и английском.",
    "privacy": "Политика конфиденциальности", "pitch": "Презентация проекта", "iphone": "Виджет для iPhone",
    "shotAlt": "Экран приложения «Расписание ОшТУ»", "langLabel": "Язык",
  },
  "ky": {
    "title": "ОшТУ жадыбалы — сабактар, окутуучулар жана аудиториялар",
    "desc": "ОшТУнун бүгүнкү жана апталык сабак жадыбалы: топтор, окутуучулар, аудиториялар, зачёттор, экзамендер жана ЛАЗ. Акысыз, интернетсиз, Android жана iPhone.",
    "kicker": "ОшТУнун студенттери жана окутуучулары үчүн расмий тиркеме · ректор тарабынан жактырылган",
    "h1": "ОшТУ жадыбалы",
    "lead": "Бүгүнкү жана апталык сабактар бир экранда. Тиркеме жадыбалды portal.oshtu.kg порталынан алат, ар 20 мүнөттө салыштырат жана телефонго сактайт, ошондуктан интернетсиз да заматта ачылат.",
    "open": "Жадыбалды ачуу", "apk": "Android үчүн жүктөө", "ios": "iPhone үчүн виджет",
    "free": "Акысыз. Каттоосуз. Кыргызча, русский, English.",
    "featH": "Тиркеме эмне кыла алат",
    "feats": [
      ("Бүгүн жана бүтүндөй апта", "Учурдагы пара белгиленет, анын бүтүшүнө канча калганы жана кийинки сабак көрүнөт. Так жана жуп апталар өзү алмашат. Ар ишембиде ОшТУ жаңы жадыбалды жарыялайт, тиркеме аны өзү алат.", "shot-day.webp", "Топтун бүгүнкү жадыбалы"),
      ("Студент, окутуучу же аудитория", "Топту, өз фамилияңызды же кабинетти тандаңыз. Окутуучу кайсы топто жана кайда сабак экенин көрөт. Аудитория боюнча кабинет качан бош экени көрүнөт.", "shot-teacher.webp", "Окутуучунун жадыбалы"),
      ("Зачёттор, экзамендер жана ЛАЗ", "Күндөр, убакыт, аудиториялар жана консультациялар өзүнчө чогултулган. График университет жарыялаары менен өзү пайда болот.", "shot-exams.webp", "Топтун зачёттору жана экзамендери"),
      ("Пара алдында эскертүү", "5, 10 же 15 мүнөт мурун: жөнөкөй үн, өз обону же сабакты, аудиторияны жана окутуучуну айткан үн менен.", "shot-reminders.webp", "Эскертүү жөндөөлөрү"),
    ],
    "widgetH": "Телефондун экранына виджет", "widgetP": "Күндүн сабактары Android иш тактасында жана iPhone экранында түз көрүнөт, ‹ › баскычтары менен күндөрдү алмаштырса болот.",
    "stepsH": "Кантип баштоо керек", "steps": [
      "Телефондун браузеринде oshtu-schedule.onrender.com ачыңыз же плакаттагы QR-кодго камераны багыттаңыз.",
      "Факультетти, курсту жана топту тандаңыз. Окутуучу өз кафедрасын жана фамилиясын тандайт, аудитория үчүн корпус жана кабинеттин номери керек.",
      "Тиркемени башкы экранга кошуңуз же виджети бар Android версиясын жүктөп алыңыз. Тандооңуз эсте калат, андан ары жадыбал дароо ачылат.",
    ],
    "timeH": "ОшТУдагы паралардын убактысы", "pair": "пара", "timeNote": "Убакыт 2026-жылдын декабрында жаңыланды. 2- жана 3-паранын ортосунда — чоң тыныгуу, 30 мүнөт.",
    "faqH": "Көп берилүүчү суроолор",
    "faq": [
      ("Жадыбал кайдан алынат?", "portal.oshtu.kg сайтынын ачык «Сабактардын жадыбалы» бөлүмүнөн. Сервер аны ар 20 мүнөттө салыштырат, ошондуктан өзгөрүүлөр тиркемеде дээрлик дароо чыгат."),
      ("Интернет керекпи?", "Биринчи жүктөө үчүн гана. Андан кийин жадыбал телефондо сакталып, тармаксыз ачылат. Интернет пайда болгондо өзү жаңыланат."),
      ("Бул акысызбы?", "Ооба, толугу менен акысыз, жарнамасыз жана каттоосуз."),
      ("Android үчүн кантип жүктөйм?", "Сайтты ачып, жөндөөлөрдөн «Android үчүн тиркемени жүктөө (APK)» баскычын басыңыз. Орноткондон кийин виджет кошуңуз: экранды узак басуу → «Виджеттер» → «Расписание ОшТУ»."),
      ("iPhone үчүн версиясы барбы?", "Ооба. Сайтты Safari аркылуу «Башкы экранга» кошсо болот, ал эми күндүн сабактарын акысыз Scriptable тиркемеси аркылуу виджет кылып чыгарса болот — нускама «iPhone үчүн виджет» бетинде."),
      ("Так жана жуп апта деген эмне?", "ОшТУнун сайтында уяча сызык менен бөлүнөт: үстү — так апта, асты — жуп апта. Тиркеме керектүү бөлүгүн өзү көрсөтөт."),
      ("Иштеп чыгуучу менен кантип байланышам?", "Тиркемеде: жөндөөлөр → «Жардам жана чат» → «Иштеп чыгуучуга жазуу». Жооп ушул эле чатка келет."),
    ],
    "aboutH": "Долбоор жөнүндө",
    "about": "ОшТУнун расмий тиркемеси: иши университеттин ректору тарабынан жактырылган. Иштеп чыгуучу — ESA компаниясы, ээси — Эркебаев Самат Адылович. Браузерде, виджети бар Android тиркемеси катары жана iPhone'до иштейт. Интерфейс жана үн менен эскертүүлөр — кыргыз, орус жана англис тилдеринде.",
    "privacy": "Купуялык саясаты", "pitch": "Долбоордун презентациясы", "iphone": "iPhone үчүн виджет",
    "shotAlt": "«ОшТУ жадыбалы» тиркемесинин экраны", "langLabel": "Тил",
  },
  "en": {
    "title": "OshTU Schedule — classes, teachers and rooms online",
    "desc": "Osh Technological University timetable for today and the week: groups, teachers, rooms, credits, exams and labs. Free, works offline, Android and iPhone.",
    "kicker": "The official OshTU app for students and teachers · approved by the rector",
    "h1": "OshTU Schedule",
    "lead": "Today's and this week's classes on one screen. The app takes the timetable from portal.oshtu.kg, checks it every 20 minutes and keeps it on your phone, so it opens instantly even offline.",
    "open": "Open the schedule", "apk": "Download for Android", "ios": "iPhone widget",
    "free": "Free. No sign-up. English, Русский, Кыргызча.",
    "featH": "What the app does",
    "feats": [
      ("Today and the whole week", "The current class is highlighted with the time left and what comes next. Odd and even weeks switch automatically. Every Saturday OshTU publishes the new timetable and the app picks it up on its own.", "shot-day.webp", "A group's classes for today"),
      ("Student, teacher or room", "Pick a group, your own name or a room. Teachers see which group they have and where. For a room you see when it is free.", "shot-teacher.webp", "A teacher's timetable"),
      ("Credits, exams and labs (LAZ)", "Dates, times, rooms and consultations in one place. The schedule appears as soon as the university publishes it.", "shot-exams.webp", "A group's credits and exams"),
      ("Reminder before class", "5, 10 or 15 minutes ahead: a plain sound, the app's own melody, or a voice that names the subject, room and teacher.", "shot-reminders.webp", "Reminder settings"),
    ],
    "widgetH": "A widget on your home screen", "widgetP": "Today's classes right on the Android home screen and on iPhone; switch days with the ‹ › buttons.",
    "stepsH": "How to start", "steps": [
      "Open oshtu-schedule.onrender.com in your phone's browser or point the camera at the QR code on the poster.",
      "Choose your faculty, year and group. Teachers pick their department and name; for a room you need the building and room number.",
      "Add the app to your home screen or download the Android version with a widget. Your choice is remembered and the schedule opens straight away.",
    ],
    "timeH": "Class times at OshTU", "pair": "period", "timeNote": "Times updated in December 2026. There is a 30-minute long break between the 2nd and 3rd periods.",
    "faqH": "Frequently asked questions",
    "faq": [
      ("Where does the timetable come from?", "From the public “Class schedule” section of portal.oshtu.kg. The server checks it every 20 minutes, so changes show up in the app almost immediately."),
      ("Do I need the internet?", "Only for the first load. After that the timetable is stored on your phone and opens offline; it refreshes itself when you are back online."),
      ("Is it free?", "Yes, completely free, with no ads and no sign-up."),
      ("How do I get it on Android?", "Open the site and tap “Download the Android app (APK)” in settings. After installing, add the widget: long-press the home screen → “Widgets” → “Расписание ОшТУ”."),
      ("Is there an iPhone version?", "Yes. Add the site to the Home Screen from Safari, and show today's classes in a widget with the free Scriptable app — see the “iPhone widget” page."),
      ("What are odd and even weeks?", "On the OshTU site each cell is split by a line: above is the odd week, below is the even week. The app shows the right half automatically."),
      ("How do I contact the developer?", "In the app: settings → “Help & chat” → “Message the developer”. The reply comes to the same chat."),
    ],
    "aboutH": "About the project",
    "about": "The official OshTU app, approved by the university's rector. Developed by ESA; owner — Samat Adylovich Erkebaev. It works in the browser, as an Android app with a widget, and on iPhone. The interface and voice reminders are available in Russian, Kyrgyz and English.",
    "privacy": "Privacy policy", "pitch": "Project presentation", "iphone": "iPhone widget",
    "shotAlt": "OshTU Schedule app screen", "langLabel": "Language",
  },
}

CSS = """
:root{--bg:#f6f7fb;--surface:#fff;--text:#14172b;--muted:#5d6380;--line:#e3e5f0;--accent:#4f4fe0;--accent-ink:#fff;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0e1018;--surface:#171a26;--text:#eceef8;--muted:#9aa0bb;--line:#272b3d;--accent:#8a8aff;--accent-ink:#0e1018;color-scheme:dark}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}
a{color:var(--accent)}img{max-width:100%;height:auto;display:block}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
header.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 0}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px;color:var(--text);text-decoration:none}
.brand img{width:36px;height:36px;border-radius:10px}
.langs{display:flex;gap:4px;font-size:14px}.langs a{padding:8px 10px;border-radius:10px;text-decoration:none;color:var(--muted);min-height:40px;display:inline-flex;align-items:center}
.langs a[aria-current]{color:var(--text);background:var(--surface);box-shadow:0 0 0 1px var(--line)}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:48px;align-items:center;padding:40px 0 64px}
.kicker{color:var(--muted);font-size:14px;font-weight:600;margin:0 0 8px}
h1{font-size:56px;line-height:1.05;letter-spacing:-.025em;margin:0 0 16px}
.lead{font-size:20px;line-height:1.5;max-width:34em;margin:0 0 24px}
.cta{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px}
.btn{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:12px;background:var(--accent);color:var(--accent-ink);font-weight:700;text-decoration:none;font-size:16px}
.link{font-weight:600;text-decoration:none;padding:12px 4px}.link:hover{text-decoration:underline}
.free{color:var(--muted);font-size:14px;margin:0}
.phone{justify-self:center;width:min(300px,80vw);border-radius:36px;background:#14172b;padding:10px;box-shadow:0 24px 48px rgba(20,23,43,.18)}
.phone img{border-radius:28px}
section{padding:56px 0;border-top:1px solid var(--line)}
h2{font-size:28px;letter-spacing:-.015em;margin:0 0 24px}
.feat{display:grid;grid-template-columns:1fr 240px;gap:40px;align-items:center;padding:24px 0}
.feat:nth-of-type(even){grid-template-columns:240px 1fr}.feat:nth-of-type(even) .shot{order:-1}
.feat h3{font-size:20px;margin:0 0 8px}.feat p{margin:0;max-width:36em;color:var(--muted)}
.shot{border-radius:24px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}
.widget{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}
.widget p{color:var(--muted);max-width:36em;margin:0}
ol.steps{margin:0;padding-left:24px;max-width:40em}ol.steps li{margin:0 0 12px;padding-left:4px}
table{border-collapse:collapse;min-width:280px;background:var(--surface);border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}
th,td{text-align:left;padding:10px 20px;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}tr:last-child td{border-bottom:0}
th{font-size:14px;color:var(--muted);font-weight:600}
.note{color:var(--muted);font-size:14px;margin:12px 0 0}
details{border-bottom:1px solid var(--line);max-width:46em}details summary{cursor:pointer;font-weight:600;padding:16px 0;list-style:none;min-height:44px}
details summary::after{content:"+";float:right;color:var(--muted);font-weight:400}details[open] summary::after{content:"–"}
details p{margin:0 0 16px;color:var(--muted)}
.about p{max-width:40em;margin:0}
footer{padding:32px 0 48px;border-top:1px solid var(--line);color:var(--muted);font-size:14px;display:flex;flex-wrap:wrap;gap:8px 24px}
footer a{color:var(--muted);display:inline-flex;align-items:center;min-height:32px}
.sub{color:var(--muted);max-width:40em;margin:0 0 16px}
.inst{columns:2;column-gap:40px;padding-left:20px;margin:0 0 24px;max-width:56em}.inst li{margin:0 0 8px;break-inside:avoid}
.dirs{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:0}
.dir h2{margin-top:40px}.dir h3{font-size:16px;color:var(--muted);margin:20px 0 8px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.chips a{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:10px;background:var(--surface);box-shadow:0 0 0 1px var(--line);text-decoration:none;color:var(--text);font-size:14px}
.chips a:hover{box-shadow:0 0 0 2px var(--accent)}
.find{width:100%;max-width:420px;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--text);margin:0 0 8px}
.person{display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center;padding:32px 0 48px}
.person .ava{width:160px;height:160px;border-radius:28px;object-fit:cover;box-shadow:0 0 0 1px var(--line)}
.facts{margin:0;padding-left:20px;max-width:44em}.facts li{margin:0 0 10px}
@media (max-width:760px){.inst{columns:1}.person{grid-template-columns:1fr}h1{font-size:40px}.lead{font-size:18px}.hero{grid-template-columns:1fr;gap:32px;padding:24px 0 48px}
.feat,.feat:nth-of-type(even),.widget{grid-template-columns:1fr;gap:16px}.feat:nth-of-type(even) .shot{order:0}.shot{max-width:240px}}
"""

esc = lambda s: html.escape(s, quote=True)


DATA = json.loads((pathlib.Path(__file__).parent / "seo-data.json").read_text(encoding="utf-8"))
SKIP_FAC = {"Административно-управленческий персонал"}
SKIP_DEP = {"Административно-управленческий персонал", "Административно-хозяйственный отдел"}
INSTITUTES = [f["name"] for f in DATA["faculties"] if f["name"] not in SKIP_FAC]
AUTHOR = {"ru": "erkebaev-samat.html", "ky": "erkebaev-samat-ky.html", "en": "samat-erkebaev.html"}
DIR_GROUPS, DIR_TEACHERS = "gruppy-oshtu.html", "prepodavateli-oshtu.html"
X = {
  "ru": {"instH": "Институты и колледж ОшТУ", "instP": "В приложении есть расписание всех подразделений Ошского технологического университета имени М. М. Адышева:",
         "dirG": "Расписание всех групп ОшТУ", "dirT": "Расписание преподавателей ОшТУ", "author": "Об авторе — Эркебаев Самат Адылович"},
  "ky": {"instH": "ОшТУнун институттары жана колледжи", "instP": "Тиркемеде М. М. Адышев атындагы Ош технологиялык университетинин бардык бөлүмдөрүнүн жадыбалы бар:",
         "dirG": "ОшТУнун бардык топторунун жадыбалы", "dirT": "ОшТУнун окутуучуларынын жадыбалы", "author": "Автор жөнүндө — Эркебаев Самат Адылович"},
  "en": {"instH": "OshTU institutes and college", "instP": "The app covers every division of Osh Technological University named after M. M. Adyshev:",
         "dirG": "Timetables of all OshTU groups", "dirT": "OshTU teachers' timetables", "author": "About the author — Samat Adylovich Erkebaev"},
}


def page(lang):
    t = T[lang]
    url = f"{BASE}/{PAGES[lang]}"
    alts = "\n".join(f'  <link rel="alternate" hreflang="{l}" href="{BASE}/{p}" />' for l, p in PAGES.items())
    alts += f'\n  <link rel="alternate" hreflang="x-default" href="{BASE}/{PAGES["ru"]}" />'
    ld = [
        {"@context": "https://schema.org", "@type": "WebApplication", "name": t["h1"],
         "alternateName": ["Расписание ОшТУ", "ОшТУ жадыбалы", "OshTU Schedule", "Расписание занятий ОшТУ"],
         "url": BASE + "/", "description": t["desc"], "inLanguage": ["ru", "ky", "en"],
         "applicationCategory": "EducationalApplication", "operatingSystem": "Android, iOS, Web",
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "KGS"},
         "image": BASE + "/og-image.png", "screenshot": [BASE + "/shot-day.webp", BASE + "/shot-week.webp"],
         "author": {"@type": "Organization", "name": "ESA", "founder": {"@type": "Person", "name": "Эркебаев Самат Адылович"}},
         "audience": {"@type": "EducationalAudience", "educationalRole": "student"},
         "about": {"@type": "CollegeOrUniversity", "name": "Ошский технологический университет имени академика М. М. Адышева",
                   "alternateName": ["ОшТУ", "OshTU"], "url": "https://oshtu.kg"}},
        {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
         "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t["faq"]]},
    ]
    langs = " ".join(f'<a href="{p}" hreflang="{l}" lang="{l}"' + (' aria-current="page"' if l == lang else "") + f">{LANG_NAME[l]}</a>" for l, p in PAGES.items())
    feats = "\n".join(
        f'<div class="feat"><div><h3>{esc(h)}</h3><p>{esc(p)}</p></div>'
        f'<img class="shot" src="{img}" alt="{esc(alt)}" width="240" height="519" loading="lazy" decoding="async"></div>'
        for h, p, img, alt in t["feats"])
    steps = "\n".join(f"<li>{esc(s)}</li>" for s in t["steps"])
    rows = "\n".join(f"<tr><td>{i}</td><td>{a} – {b}</td></tr>" for i, (a, b) in enumerate(TIMES, 1))
    faq = "\n".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in t["faq"])
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{esc(t["title"])}</title>
  <meta name="description" content="{esc(t["desc"])}" />
  <link rel="canonical" href="{url}" />
{alts}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Расписание ОшТУ" />
  <meta property="og:title" content="{esc(t["title"])}" />
  <meta property="og:description" content="{esc(t["desc"])}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{BASE}/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="{LOCALE[lang]}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#f6f7fb" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#0e1018" media="(prefers-color-scheme: dark)" />
  <link rel="icon" href="icon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="apple-touch-icon.png" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="preload" as="image" href="shot-day.webp" />
  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
  <style>{CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="./"><img src="icon-192.png" alt="" width="36" height="36">{esc(t["h1"])}</a>
    <nav class="langs" aria-label="{esc(t["langLabel"])}">{langs}</nav>
  </header>
  <main>
    <div class="hero">
      <div>
        <p class="kicker">{esc(t["kicker"])}</p>
        <h1>{esc(t["h1"])}</h1>
        <p class="lead">{esc(t["lead"])}</p>
        <div class="cta">
          <a class="btn" href="./?l={lang}">{esc(t["open"])}</a>
          <a class="link" href="oshtu-schedule.apk" download>{esc(t["apk"])}</a>
          <a class="link" href="iphone.html">{esc(t["ios"])}</a>
        </div>
        <p class="free">{esc(t["free"])}</p>
      </div>
      <div class="phone"><img src="shot-day.webp" alt="{esc(t["shotAlt"])}" width="280" height="606" fetchpriority="high"></div>
    </div>

    <section>
      <h2>{esc(t["featH"])}</h2>
      {feats}
    </section>

    <section class="widget">
      <div><h2>{esc(t["widgetH"])}</h2><p>{esc(t["widgetP"])}</p></div>
      <img class="shot" src="shot-widget.webp" alt="{esc(t["widgetH"])}" width="510" height="237" loading="lazy" decoding="async">
    </section>

    <section>
      <h2>{esc(t["stepsH"])}</h2>
      <ol class="steps">{steps}</ol>
    </section>

    <section>
      <h2>{esc(t["timeH"])}</h2>
      <table><thead><tr><th>{esc(t["pair"].capitalize())}</th><th>{"Время" if lang == "ru" else "Убакыт" if lang == "ky" else "Time"}</th></tr></thead><tbody>{rows}</tbody></table>
      <p class="note">{esc(t["timeNote"])}</p>
    </section>

    <section>
      <h2>{esc(t["faqH"])}</h2>
      {faq}
    </section>

    <section>
      <h2>{esc(X[lang]["instH"])}</h2>
      <p class="sub">{esc(X[lang]["instP"])}</p>
      <ul class="inst">{"".join(f"<li>{esc(n)}</li>" for n in INSTITUTES)}</ul>
      <p class="dirs"><a class="btn" href="{DIR_GROUPS}">{esc(X[lang]["dirG"])}</a> <a class="link" href="{DIR_TEACHERS}">{esc(X[lang]["dirT"])} →</a></p>
    </section>

    <section class="about">
      <h2>{esc(t["aboutH"])}</h2>
      <p>{esc(t["about"])}</p>
      <p style="margin-top:12px"><a href="{AUTHOR[lang]}">{esc(X[lang]["author"])} →</a></p>
    </section>
  </main>
  <footer>
    <span>© 2026 ESA</span>
    <a href="./?l={lang}">{esc(t["open"])}</a>
    <a href="iphone.html">{esc(t["iphone"])}</a>
    <a href="pitch.html">{esc(t["pitch"])}</a>
    <a href="{DIR_GROUPS}">{esc(X[lang]["dirG"])}</a>
    <a href="{DIR_TEACHERS}">{esc(X[lang]["dirT"])}</a>
    <a href="{AUTHOR[lang]}">Эркебаев Самат Адылович</a>
    <a href="privacy.html?l={lang}">{esc(t["privacy"])}</a>
  </footer>
</div>
</body>
</html>
"""


# ================= общие части страниц =================
from urllib.parse import quote

def head(lang, title, desc, url, alts="", ld=None, extra=""):
    ldtag = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>' if ld else ""
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}" />
  <link rel="canonical" href="{url}" />
{alts}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Расписание ОшТУ" />
  <meta property="og:title" content="{esc(title)}" />
  <meta property="og:description" content="{esc(desc)}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{BASE}/og-image.png" />
  <meta property="og:locale" content="{LOCALE[lang]}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="icon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="apple-touch-icon.png" />
  {ldtag}
  <style>{CSS}</style>{extra}
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="{PAGES[lang]}"><img src="icon-192.png" alt="" width="36" height="36">{"ОшТУ жадыбалы" if lang == "ky" else "OshTU Schedule" if lang == "en" else "Расписание ОшТУ"}</a>
    <a class="btn" href="./?l={lang}">{esc(T[lang]["open"])}</a>
  </header>
  <main>
"""

def foot(lang):
    t = T[lang]
    return f"""  </main>
  <footer>
    <span>© 2026 ESA</span>
    <a href="{PAGES[lang]}">{esc(T[lang]["h1"])}</a>
    <a href="{DIR_GROUPS}">{esc(X[lang]["dirG"])}</a>
    <a href="{DIR_TEACHERS}">{esc(X[lang]["dirT"])}</a>
    <a href="{AUTHOR[lang]}">Эркебаев Самат Адылович</a>
    <a href="privacy.html?l={lang}">{esc(t["privacy"])}</a>
  </footer>
</div>
</body>
</html>
"""

def hreflang(pages):
    a = "\n".join(f'  <link rel="alternate" hreflang="{l}" href="{BASE}/{p}" />' for l, p in pages.items())
    return a + f'\n  <link rel="alternate" hreflang="x-default" href="{BASE}/{pages["ru"]}" />'

# ================= страница автора =================
A = {
  "ru": {"title": "Эркебаев Самат Адылович — автор «Расписания ОшТУ»",
         "desc": "Эркебаев Самат Адылович — студент ОшТУ, основатель компании ESA и автор приложения «Расписание ОшТУ» для студентов и преподавателей университета.",
         "name": "Эркебаев Самат Адылович", "role": "Студент ОшТУ, основатель компании ESA, разработчик",
         "lead": "Студент Ошского технологического университета и основатель компании ESA. Сделал приложение «Расписание ОшТУ», которым пользуются студенты и преподаватели университета.",
         "factsH": "Коротко", "facts": [
           "Учится в ОшТУ: Институт инновационно-информационных технологий, направление «Прикладная информатика и анализ данных», группа ПИ-1-23.",
           "Основатель и владелец компании ESA.",
           "Автор официального приложения ОшТУ «Расписание ОшТУ», одобренного ректором университета: сайт, Android-приложение с виджетом и версия для iPhone, интерфейс на русском, кыргызском и английском. Расписание сверяется с portal.oshtu.kg каждые 20 минут.",
           "Автор проекта «Аналитика ОшТУ» — панели загруженности аудиторий и корпусов университета."],
         "projH": "Проекты", "proj": [("Расписание ОшТУ", "raspisanie-oshtu.html", "пары групп, преподавателей и аудиторий, зачёты, экзамены и ЛАЗ"), ("Презентация проекта", "pitch.html", "идея, как работает и что дальше"), ("Личный сайт", "https://erkebaev-samat-adylovich.netlify.app/", "о себе и других работах")],
         "contactH": "Связаться", "contact": "Напишите в приложении: ⚙ Настройки → «Помощь и чат» → «Написать разработчику». Ответ придёт в тот же чат."},
  "ky": {"title": "Эркебаев Самат Адылович — «ОшТУ жадыбалынын» автору",
         "desc": "Эркебаев Самат Адылович — ОшТУнун студенти, ESA компаниясынын негиздөөчүсү, ОшТУнун студенттери жана окутуучулары үчүн «ОшТУ жадыбалы» тиркемесинин автору.",
         "name": "Эркебаев Самат Адылович", "role": "ОшТУнун студенти, ESA компаниясынын негиздөөчүсү, иштеп чыгуучу",
         "lead": "Ош технологиялык университетинин студенти жана ESA компаниясынын негиздөөчүсү. Университеттин студенттери жана окутуучулары колдонгон «ОшТУ жадыбалы» тиркемесин жасаган.",
         "factsH": "Кыскача", "facts": [
           "ОшТУда окуйт: Инновациялык-маалыматтык технологиялар институту, «Колдонмо информатика жана маалыматтарды талдоо» багыты, ПИ-1-23 тобу.",
           "ESA компаниясынын негиздөөчүсү жана ээси.",
           "Университеттин ректору жактырган ОшТУнун расмий «ОшТУ жадыбалы» тиркемесинин автору: сайт, виджети бар Android тиркемеси жана iPhone версиясы, интерфейс кыргыз, орус жана англис тилдеринде. Жадыбал portal.oshtu.kg менен ар 20 мүнөттө салыштырылат.",
           "«ОшТУ аналитикасы» долбоорунун автору — университеттин аудиторияларынын жана корпустарынын жүктөлүшү."],
         "projH": "Долбоорлор", "proj": [("ОшТУ жадыбалы", "oshtu-jadybaly.html", "топтордун, окутуучулардын жана аудиториялардын сабактары, зачёттор, экзамендер жана ЛАЗ"), ("Долбоордун презентациясы", "pitch.html", "идея, кантип иштейт жана мындан ары эмне"), ("Жеке сайт", "https://erkebaev-samat-adylovich.netlify.app/", "өзү жана башка иштери жөнүндө")],
         "contactH": "Байланышуу", "contact": "Тиркемеден жазыңыз: ⚙ Жөндөөлөр → «Жардам жана чат» → «Иштеп чыгуучуга жазуу». Жооп ошол эле чатка келет."},
  "en": {"title": "Samat Adylovich Erkebaev — author of OshTU Schedule",
         "desc": "Samat Adylovich Erkebaev (Эркебаев Самат Адылович) is an OshTU student, founder of ESA and author of the OshTU Schedule app.",
         "name": "Samat Adylovich Erkebaev", "role": "OshTU student, founder of ESA, developer",
         "lead": "A student of Osh Technological University and founder of the company ESA. He built OshTU Schedule, the timetable app used by the university's students and teachers.",
         "factsH": "In short", "facts": [
           "Studies at OshTU: Institute of Innovative Information Technologies, Applied Informatics and Data Analysis, group ПИ-1-23.",
           "Founder and owner of ESA.",
           "Author of OshTU Schedule, the official OshTU app approved by the university's rector: website, Android app with a widget and an iPhone version, interface in Russian, Kyrgyz and English. The timetable is checked against portal.oshtu.kg every 20 minutes.",
           "Author of OshTU Analytics, a dashboard of room and building load at the university."],
         "projH": "Projects", "proj": [("OshTU Schedule", "oshtu-schedule.html", "group, teacher and room timetables, credits, exams and labs"), ("Project presentation", "pitch.html", "the idea, how it works and what's next"), ("Personal website", "https://erkebaev-samat-adylovich.netlify.app/", "about him and other work")],
         "contactH": "Contact", "contact": "Write in the app: ⚙ Settings → “Help & chat” → “Message the developer”. The reply comes to the same chat."},
}

def author(lang):
    a = A[lang]
    url = f"{BASE}/{AUTHOR[lang]}"
    ld = {"@context": "https://schema.org", "@type": "Person", "name": "Эркебаев Самат Адылович",
          "alternateName": ["Samat Adylovich Erkebaev", "Samat Erkebaev", "Самат Эркебаев", "Эркебаев Самат"],
          "url": url, "image": BASE + "/samat-erkebaev.webp", "jobTitle": a["role"], "description": a["desc"],
          "sameAs": ["https://erkebaev-samat-adylovich.netlify.app/"],
          "worksFor": {"@type": "Organization", "name": "ESA"},
          "affiliation": {"@type": "CollegeOrUniversity", "name": "Ошский технологический университет имени М. М. Адышева", "alternateName": "ОшТУ", "url": "https://oshtu.kg"},
          "knowsLanguage": ["ky", "ru", "en"],
          "subjectOf": {"@type": "WebApplication", "name": "Расписание ОшТУ", "url": BASE + "/"}}
    facts = "".join(f"<li>{esc(f)}</li>" for f in a["facts"])
    proj = "".join(f'<li><a href="{u}">{esc(n)}</a> — {esc(d)}</li>' for n, u, d in a["proj"])
    body = f"""    <div class="person">
      <img class="ava" src="samat-erkebaev.webp" alt="{esc(a["name"])}" width="160" height="160">
      <div><p class="kicker">{esc(a["role"])}</p><h1 style="font-size:40px">{esc(a["name"])}</h1><p class="lead" style="margin:0">{esc(a["lead"])}</p></div>
    </div>
    <section><h2>{esc(a["factsH"])}</h2><ul class="facts">{facts}</ul></section>
    <section><h2>{esc(a["projH"])}</h2><ul class="facts">{proj}</ul></section>
    <section><h2>{esc(a["contactH"])}</h2><p class="sub">{esc(a["contact"])}</p></section>
"""
    return head(lang, a["title"], a["desc"], url, hreflang(AUTHOR), ld) + body + foot(lang)

# ================= справочники групп и преподавателей =================
FILTER_JS = """<script>
document.addEventListener("input",function(e){if(e.target.id!=="find")return;var q=e.target.value.trim().toLowerCase();
document.querySelectorAll(".chips a").forEach(function(a){a.parentNode.hidden=q&&a.textContent.toLowerCase().indexOf(q)<0;});
document.querySelectorAll("[data-block]").forEach(function(b){b.hidden=!b.querySelector("li:not([hidden])");});});
</script>"""

def chips(items, kind):
    return '<ul class="chips">' + "".join(
        f'<li><a href="./?k={kind}&amp;g={i["id"]}&amp;n={quote(i["name"])}">{esc(i["name"])}</a></li>' for i in items) + "</ul>"

def groups_page():
    lang = "ru"
    order = sorted(DATA["faculties"], key=lambda f: (f["name"] in ("Phd докторантуры аспирантуры", "Магистратура"), DATA["faculties"].index(f)))
    blocks, total = [], 0
    for f in order:
        if f["name"] in SKIP_FAC: continue
        gs = [g for g in DATA["groups"] if g["fac"] == f["id"]]
        if not gs: continue
        total += len(gs)
        inner = ""
        for c in range(1, 7):
            cg = sorted([g for g in gs if g["course"] == c], key=lambda g: g["name"])
            if cg: inner += f'<div data-block><h3>{c} курс · {c}-курс · Year {c}</h3>{chips(cg, "group")}</div>'
        blocks.append(f'<section class="dir" data-block><h2>{esc(f["name"])}</h2>{inner}</section>')
    title = "Расписание групп ОшТУ — все группы по институтам и курсам"
    desc = f"Найдите свою группу ОшТУ и откройте расписание пар на сегодня и неделю. Все институты, колледж, магистратура и аспирантура, групп: {total}."
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": title, "description": desc, "url": f"{BASE}/{DIR_GROUPS}", "inLanguage": "ru",
          "isPartOf": {"@type": "WebSite", "name": "Расписание ОшТУ", "url": BASE + "/"}}
    body = f"""    <h1 style="font-size:40px;margin-top:24px">Расписание групп ОшТУ</h1>
    <p class="lead">Нажмите на свою группу — откроется её расписание на сегодня и неделю. <span lang="ky">Тобуңузду басыңыз — анын жадыбалы ачылат.</span> <span lang="en">Tap your group to open its timetable.</span></p>
    <input id="find" class="find" type="search" placeholder="Поиск группы, например ПИ-1-23" aria-label="Поиск группы">
    <p class="sub">Групп в списке: {total}. Список берётся с portal.oshtu.kg. Преподаватели: <a href="{DIR_TEACHERS}">расписание преподавателей ОшТУ</a>.</p>
    {"".join(blocks)}
"""
    return head(lang, title, desc, f"{BASE}/{DIR_GROUPS}", "", ld, FILTER_JS) + body + foot(lang), total

def teachers_page():
    lang = "ru"
    seen, blocks, total = set(), [], 0
    for d in DATA["departments"]:
        if d["name"] in SKIP_DEP: continue
        ts = []
        for t in DATA["teachers"]:
            if t["dep"] == d["id"] and t["id"] not in seen and len(t["name"].split()) >= 2:
                seen.add(t["id"]); ts.append(t)
        if not ts: continue
        ts.sort(key=lambda t: t["name"]); total += len(ts)
        blocks.append(f'<section class="dir" data-block><h2>{esc(d["name"])}</h2>{chips(ts, "teacher")}</section>')
    title = "Расписание преподавателей ОшТУ — поиск по фамилии"
    desc = f"Расписание преподавателей ОшТУ на сегодня и неделю: пары, группы и аудитории. Поиск по фамилии, преподавателей в списке: {total}."
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": title, "description": desc, "url": f"{BASE}/{DIR_TEACHERS}", "inLanguage": "ru",
          "isPartOf": {"@type": "WebSite", "name": "Расписание ОшТУ", "url": BASE + "/"}}
    body = f"""    <h1 style="font-size:40px;margin-top:24px">Расписание преподавателей ОшТУ</h1>
    <p class="lead">Найдите свою фамилию — откроется ваше расписание: какие пары, у каких групп и в каких аудиториях. <span lang="ky">Фамилияңызды табыңыз — жадыбалыңыз ачылат.</span> <span lang="en">Find your name to open your timetable.</span></p>
    <input id="find" class="find" type="search" placeholder="Поиск по фамилии" aria-label="Поиск преподавателя">
    <p class="sub">Преподавателей в списке: {total}. Список берётся с portal.oshtu.kg. Студентам: <a href="{DIR_GROUPS}">расписание групп ОшТУ</a>.</p>
    {"".join(blocks)}
"""
    return head(lang, title, desc, f"{BASE}/{DIR_TEACHERS}", "", ld, FILTER_JS) + body + foot(lang), total


root = pathlib.Path(__file__).parent
for lang, name in PAGES.items():
    (root / name).write_text(page(lang), encoding="utf-8", newline="\n")
for lang, name in AUTHOR.items():
    (root / name).write_text(author(lang), encoding="utf-8", newline="\n")
gp, ng = groups_page(); (root / DIR_GROUPS).write_text(gp, encoding="utf-8", newline="\n")
tp, nt = teachers_page(); (root / DIR_TEACHERS).write_text(tp, encoding="utf-8", newline="\n")
print("groups:", ng, "teachers:", nt)

# sitemap: обзорные страницы с hreflang + остальные публичные страницы
alt_block = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{BASE}/{p}"/>' for l, p in PAGES.items())
alt_block += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/{PAGES["ru"]}"/>'
urls = [f"  <url>\n    <loc>{BASE}/</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>"]
for lang, p in PAGES.items():
    urls.append(f"  <url>\n    <loc>{BASE}/{p}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>{alt_block}\n  </url>")
alt_a = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{BASE}/{p}"/>' for l, p in AUTHOR.items())
alt_a += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/{AUTHOR["ru"]}"/>'
for lang, p in AUTHOR.items():
    urls.append(f"  <url>\n    <loc>{BASE}/{p}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>{alt_a}\n  </url>")
for p in [DIR_GROUPS, DIR_TEACHERS]:
    urls.append(f"  <url>\n    <loc>{BASE}/{p}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>")
for p in ["iphone.html", "pitch.html", "privacy.html"]:
    urls.append(f"  <url>\n    <loc>{BASE}/{p}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>")
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8", newline="\n")

(root / "robots.txt").write_text(f"""User-agent: *
Allow: /
Disallow: /adminesa.html
Disallow: /adminesa.js
Disallow: /sb/

Sitemap: {BASE}/sitemap.xml
""", encoding="utf-8", newline="\n")
print("ok:", ", ".join(PAGES.values()), "sitemap.xml robots.txt")
