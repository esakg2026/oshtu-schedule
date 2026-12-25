// Режим «Учёба» (Google Gemini): объяснения, картинки, документы Word и живой разговор голосом.
// Ключа здесь нет: запросы идут в функцию oshtu-study на сервере, для голоса она выдаёт одноразовый токен.
(function () {
  "use strict";
  const T = {
    ru: { tabs: ["Расписание", "Учёба"], title: "Учёба", kinds: ["Вопрос", "Картинка", "Документ", "Голос"],
      hello: "Привет! Я Календарик. Объясню тему, нарисую схему, соберу конспект в Word или просто поговорим голосом.",
      ph: ["Что объяснить?", "Что нарисовать? Например: строение клетки", "Какой документ? Например: конспект по криптографии"],
      gate: "Режим «Учёба» работает на Google Gemini. Он только для тех, кому есть 18 лет.",
      rules: ["Твои сообщения и голос уходят в Google. Не пиши и не называй личные данные.", "ИИ может ошибаться: важное проверяй по учебнику или у преподавателя.", "В сутки: 40 вопросов, 5 документов, 3 картинки и 2 разговора до 5 минут."],
      yes: "Мне есть 18, продолжить", no: "Мне нет 18", think: "Думаю…", draw: "Рисую, это до минуты…", write: "Пишу документ…",
      err: { nokey: "Режим «Учёба» скоро включится. Пока спроси во вкладке «Расписание».", limit: "На сегодня лимит закончился. Завтра продолжим!", refused: "С этим не помогу. Попробуй сформулировать иначе.", server: "Не получилось ответить. Попробуй ещё раз чуть позже.", net: "Нет связи. Проверь интернет.", busy: "Google сейчас перегружен. Подожди минуту и спроси ещё раз.", paid: "Картинки пока не рисуются: Google даёт их только на платном тарифе. Спроси текстом во вкладке «Вопрос» — объясню и опишу схему словами." },
      left: "Осталось сегодня: {n}", docReady: "Документ готов: {t}", dl: "Скачать Word", save: "Сохранить картинку", copy: "Копировать", copied: "Скопировано",
      native: "Скачать файл и поговорить голосом можно на сайте oshtu-schedule.onrender.com в Chrome или Safari.",
      voices: ["Тёплый голос", "Бодрый голос"], start: "Начать разговор", stop: "Завершить", vIdle: "Поговорим?", vHint: "Говори как обычно, можно перебивать. До 5 минут.",
      vConn: "Соединяюсь…", vListen: "Слушаю тебя", vTalk: "Говорю", vEnd: "Разговор окончен", mic: "Нет доступа к микрофону. Разреши его в настройках браузера." },
    ky: { tabs: ["Жадыбал", "Окуу"], title: "Окуу", kinds: ["Суроо", "Сүрөт", "Документ", "Үн"],
      hello: "Салам! Мен Календарикмин. Теманы түшүндүрөм, схема тартам, Word конспект даярдайм же үн менен сүйлөшөбүз.",
      ph: ["Эмнени түшүндүрөйүн?", "Эмне тартайын? Мисалы: клетканын түзүлүшү", "Кандай документ? Мисалы: криптография боюнча конспект"],
      gate: "«Окуу» режими Google Gemini менен иштейт. Ал 18 жаштан өткөндөр үчүн гана.",
      rules: ["Билдирүүлөрүң жана үнүң Google'га жөнөтүлөт. Жеке маалыматты жазба жана айтпа.", "ИИ жаңылышы мүмкүн: маанилүүсүн китептен же окутуучудан текшер.", "Суткасына: 40 суроо, 5 документ, 3 сүрөт жана 5 мүнөткө чейин 2 сүйлөшүү."],
      yes: "Мен 18ден өткөм, улантуу", no: "18ге чыга элекмин", think: "Ойлонуп жатам…", draw: "Тартып жатам, бир мүнөткө чейин…", write: "Документ жазып жатам…",
      err: { nokey: "«Окуу» режими жакында иштейт. Азырынча «Жадыбал» бөлүмүнөн сура.", limit: "Бүгүнкү лимит бүттү. Эртең улантабыз!", refused: "Буга жардам бере албайм. Башкача сурап көр.", server: "Жооп берүү мүмкүн болгон жок. Бир аздан кийин кайра аракет кыл.", net: "Байланыш жок. Интернетти текшер.", busy: "Google азыр жүктөлгөн. Бир мүнөт күтүп, кайра сура.", paid: "Сүрөт азырынча тартылбайт: Google аны акылуу тарифте гана берет. «Суроо» бөлүмүнөн текст менен сура — сөз менен түшүндүрөм." },
      left: "Бүгүн калды: {n}", docReady: "Документ даяр: {t}", dl: "Word жүктөө", save: "Сүрөттү сактоо", copy: "Көчүрүү", copied: "Көчүрүлдү",
      native: "Файлды жүктөө жана үн менен сүйлөшүү oshtu-schedule.onrender.com сайтында Chrome же Safari'де иштейт.",
      voices: ["Жылуу үн", "Шайыр үн"], start: "Сүйлөшүүнү баштоо", stop: "Бүтүрүү", vIdle: "Сүйлөшөбүзбү?", vHint: "Кадимкидей сүйлө, сөзүмдү бөлсөң да болот. 5 мүнөткө чейин.",
      vConn: "Байланышып жатам…", vListen: "Угуп жатам", vTalk: "Сүйлөп жатам", vEnd: "Сүйлөшүү бүттү", mic: "Микрофонго уруксат жок. Браузердин жөндөөлөрүнөн уруксат бер." },
    en: { tabs: ["Schedule", "Study"], title: "Study", kinds: ["Question", "Picture", "Document", "Voice"],
      hello: "Hi! I'm Kalendarik. I can explain a topic, draw a diagram, put together Word notes, or just talk with you.",
      ph: ["What should I explain?", "What should I draw? E.g. a cell structure", "What document? E.g. notes on cryptography"],
      gate: "Study mode runs on Google Gemini. It is only for people aged 18 or over.",
      rules: ["Your messages and voice go to Google. Don't share personal data.", "AI can be wrong: check important things in a textbook or with your teacher.", "Per day: 40 questions, 5 documents, 3 pictures and 2 talks of up to 5 minutes."],
      yes: "I'm 18 or over, continue", no: "I'm under 18", think: "Thinking…", draw: "Drawing, up to a minute…", write: "Writing the document…",
      err: { nokey: "Study mode will be on soon. For now, ask in the Schedule tab.", limit: "That's the limit for today. See you tomorrow!", refused: "I can't help with that. Try putting it another way.", server: "I couldn't answer. Please try again a bit later.", net: "No connection. Check your internet.", busy: "Google is overloaded right now. Wait a minute and ask again.", paid: "Pictures aren't available yet: Google only offers them on a paid plan. Ask in the Question tab and I'll explain it in words." },
      left: "Left today: {n}", docReady: "Document ready: {t}", dl: "Download Word", save: "Save picture", copy: "Copy", copied: "Copied",
      native: "File downloads and voice work on oshtu-schedule.onrender.com in Chrome or Safari.",
      voices: ["Warm voice", "Upbeat voice"], start: "Start talking", stop: "End", vIdle: "Shall we talk?", vHint: "Speak normally, you can interrupt me. Up to 5 minutes.",
      vConn: "Connecting…", vListen: "Listening", vTalk: "Speaking", vEnd: "The talk has ended", mic: "No microphone access. Allow it in your browser settings." },
    tr: { tabs: ["Program", "Ders"], title: "Ders", kinds: ["Soru", "Resim", "Belge", "Ses"],
      hello: "Merhaba! Ben Kalendarik. Konu anlatırım, şema çizerim, Word notu hazırlarım ya da sesli konuşuruz.",
      ph: ["Neyi açıklayayım?", "Ne çizeyim? Örn. hücre yapısı", "Hangi belge? Örn. kriptografi notları"],
      gate: "Ders modu Google Gemini ile çalışır. Yalnızca 18 yaş ve üzeri içindir.",
      rules: ["Mesajların ve sesin Google'a gider. Kişisel bilgi paylaşma.", "Yapay zekâ yanılabilir: önemli şeyleri kitaptan veya hocandan kontrol et.", "Günde: 40 soru, 5 belge, 3 resim ve 5 dakikaya kadar 2 konuşma."],
      yes: "18 yaşındayım, devam et", no: "18 yaşından küçüğüm", think: "Düşünüyorum…", draw: "Çiziyorum, bir dakika sürebilir…", write: "Belgeyi yazıyorum…",
      err: { nokey: "Ders modu yakında açılacak. Şimdilik Program sekmesinde sor.", limit: "Bugünlük sınır doldu. Yarın devam ederiz!", refused: "Bunda yardımcı olamam. Başka şekilde sor.", server: "Yanıt veremedim. Biraz sonra tekrar dene.", net: "Bağlantı yok. İnterneti kontrol et.", busy: "Google şu an çok yoğun. Bir dakika bekleyip tekrar sor.", paid: "Resimler şimdilik çizilmiyor: Google bunu yalnızca ücretli planda veriyor. Soru sekmesinde yazıyla sor, kelimelerle anlatayım." },
      left: "Bugün kalan: {n}", docReady: "Belge hazır: {t}", dl: "Word indir", save: "Resmi kaydet", copy: "Kopyala", copied: "Kopyalandı",
      native: "Dosya indirme ve ses, Chrome veya Safari'de oshtu-schedule.onrender.com sitesinde çalışır.",
      voices: ["Sıcak ses", "Neşeli ses"], start: "Konuşmayı başlat", stop: "Bitir", vIdle: "Konuşalım mı?", vHint: "Normal konuş, sözümü kesebilirsin. En fazla 5 dakika.",
      vConn: "Bağlanıyorum…", vListen: "Dinliyorum", vTalk: "Konuşuyorum", vEnd: "Konuşma bitti", mic: "Mikrofon izni yok. Tarayıcı ayarlarından izin ver." },
    zh: { tabs: ["课表", "学习"], title: "学习", kinds: ["提问", "图片", "文档", "语音"],
      hello: "你好！我是 Kalendarik。可以讲解知识点、画示意图、整理 Word 笔记，也可以语音聊天。",
      ph: ["要我讲解什么？", "画什么？例如：细胞结构", "什么文档？例如：密码学笔记"],
      gate: "学习模式使用 Google Gemini，仅限年满 18 岁的用户。",
      rules: ["你的消息和语音会发送给 Google，请勿透露个人信息。", "AI 可能出错：重要内容请查教材或问老师。", "每天：40 个问题、5 个文档、3 张图片、2 次最长 5 分钟的通话。"],
      yes: "我已满 18 岁，继续", no: "我未满 18 岁", think: "思考中…", draw: "正在画图，最多一分钟…", write: "正在写文档…",
      err: { nokey: "学习模式即将开放。现在请在“课表”中提问。", limit: "今天的次数用完了，明天继续！", refused: "这个我帮不了，换个说法试试。", server: "暂时无法回答，请稍后再试。", net: "没有网络，请检查连接。", busy: "Google 现在太忙了，请等一分钟再问。", paid: "暂时不能画图：Google 只在付费套餐中提供。请在“提问”里用文字问，我用文字给你讲解。" },
      left: "今天剩余：{n}", docReady: "文档已完成：{t}", dl: "下载 Word", save: "保存图片", copy: "复制", copied: "已复制",
      native: "下载文件和语音请在 Chrome 或 Safari 中打开 oshtu-schedule.onrender.com。",
      voices: ["温暖的声音", "活泼的声音"], start: "开始通话", stop: "结束", vIdle: "聊聊吗？", vHint: "正常说话即可，可以打断我。最长 5 分钟。",
      vConn: "正在连接…", vListen: "正在听", vTalk: "正在说", vEnd: "通话结束", mic: "无法使用麦克风，请在浏览器设置中允许。" },
    ko: { tabs: ["시간표", "공부"], title: "공부", kinds: ["질문", "그림", "문서", "음성"],
      hello: "안녕하세요! 저는 Kalendarik이에요. 개념을 설명하고, 그림을 그리고, Word 노트를 만들고, 음성으로 이야기할 수 있어요.",
      ph: ["무엇을 설명할까요?", "무엇을 그릴까요? 예: 세포 구조", "어떤 문서인가요? 예: 암호학 노트"],
      gate: "공부 모드는 Google Gemini로 작동하며 만 18세 이상만 사용할 수 있어요.",
      rules: ["메시지와 음성은 Google로 전송돼요. 개인정보를 알려주지 마세요.", "AI는 틀릴 수 있어요. 중요한 내용은 교재나 교수님께 확인하세요.", "하루: 질문 40개, 문서 5개, 그림 3개, 최대 5분 대화 2회."],
      yes: "만 18세 이상입니다, 계속", no: "만 18세 미만입니다", think: "생각 중…", draw: "그리는 중, 최대 1분…", write: "문서 작성 중…",
      err: { nokey: "공부 모드는 곧 열려요. 지금은 시간표 탭에서 물어보세요.", limit: "오늘 한도를 다 썼어요. 내일 계속해요!", refused: "그건 도와드릴 수 없어요. 다르게 물어봐 주세요.", server: "답변하지 못했어요. 잠시 후 다시 시도하세요.", net: "연결이 없어요. 인터넷을 확인하세요.", busy: "지금 Google이 혼잡해요. 1분 뒤에 다시 물어보세요.", paid: "아직 그림은 그릴 수 없어요: Google이 유료 요금제에서만 제공해요. 질문 탭에서 글로 물어보면 말로 설명해 드릴게요." },
      left: "오늘 남은 횟수: {n}", docReady: "문서 완성: {t}", dl: "Word 다운로드", save: "그림 저장", copy: "복사", copied: "복사됨",
      native: "파일 다운로드와 음성은 Chrome 또는 Safari에서 oshtu-schedule.onrender.com에 접속해 사용하세요.",
      voices: ["따뜻한 목소리", "밝은 목소리"], start: "대화 시작", stop: "끝내기", vIdle: "이야기할까요?", vHint: "평소처럼 말하세요. 중간에 끊어도 돼요. 최대 5분.",
      vConn: "연결 중…", vListen: "듣고 있어요", vTalk: "말하는 중", vEnd: "대화가 끝났어요", mic: "마이크를 사용할 수 없어요. 브라우저 설정에서 허용하세요." },
  };
  const KINDS = ["text", "image", "doc", "voice"];
  const $ = (id) => document.getElementById(id);
  const lang = () => (window.I18N && window.I18N.lang) || "ru";
  const tt = () => T[lang()] || T.ru;
  const store = window.Core.store;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // приложение для iPhone 2.0+ умеет микрофон и сохранение файлов; старые оболочки — нет, честно говорим об этом
  const shell = window.OshtuNative || {};
  const nativeApp = !(shell.mic && shell.files) && !!(window.OshtuAndroid || (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.oshtu));

  let kind = "text", busy = false, buddy = null, big = null;
  const log = []; // переписка живёт только до закрытия приложения

  async function call(body) {
    const cfg = window.APP_CONFIG || {};
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || !/^https?:$/.test(location.protocol);
    const bases = [local ? "https://oshtu-schedule.onrender.com/sb" : `${location.origin}/sb`, cfg.SUPABASE_URL];
    const payload = JSON.stringify({ ...body, device: window.Support.deviceId(), lang: lang(), adult: store.get("oshtu.adult") === true });
    for (const base of bases) {
      const t0 = Date.now();
      try {
        const r = await fetch(`${base}/functions/v1/oshtu-study`, { method: "POST", headers: { apikey: cfg.SUPABASE_KEY, "Content-Type": "application/json" }, body: payload, cache: "no-store" });
        return await r.json();
      } catch {
        // второй путь пробуем, только если соединения не было совсем: иначе запрос оплатится дважды
        if (Date.now() - t0 > 10000) return { error: "server" };
      }
    }
    return { error: "net" };
  }

  // ---------- Word (.docx) прямо в браузере ----------
  const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  function zip(files) {
    const enc = new TextEncoder(), out = [], dir = [];
    let off = 0;
    for (const [name, text] of files) {
      const n = enc.encode(name), data = enc.encode(text);
      let crc = ~0;
      for (const b of data) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
      const h = new DataView(new ArrayBuffer(26)); // общая часть заголовков
      h.setUint16(0, 20, true); h.setUint16(2, 0x800, true); h.setUint16(8, 0x21, true);
      h.setUint32(10, ~crc >>> 0, true); h.setUint32(14, data.length, true); h.setUint32(18, data.length, true); h.setUint16(22, n.length, true);
      const head = new Uint8Array(h.buffer);
      out.push(Uint8Array.of(0x50, 0x4b, 3, 4), head, n, data);
      const tail = new DataView(new ArrayBuffer(14));
      tail.setUint32(10, off, true);
      dir.push(Uint8Array.of(0x50, 0x4b, 1, 2, 20, 0), head, new Uint8Array(tail.buffer), n);
      off += 30 + n.length + data.length;
    }
    const size = dir.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, size, true); end.setUint32(16, off, true);
    return new Blob([...out, ...dir, new Uint8Array(end.buffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  function docx(md) {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const clean = (s) => esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
    const runs = (s) => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((p) => {
      const b = /^\*\*[^*]+\*\*$/.test(p);
      return `<w:r>${b ? "<w:rPr><w:b/></w:rPr>" : ""}<w:t xml:space="preserve">${clean(b ? p.slice(2, -2) : p)}</w:t></w:r>`;
    }).join("");
    const para = (s, style, ind) => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${ind ? '<w:ind w:left="567" w:hanging="283"/>' : ""}</w:pPr>${runs(s)}</w:p>`;
    const body = md.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^-{3,}$/.test(l)).map((l) => {
      const h = l.match(/^(#{1,4})\s+(.*)$/);
      if (h) return para(h[2].replace(/\*\*/g, ""), h[1].length === 1 ? "Title" : h[1].length === 2 ? "Heading1" : "Heading2");
      const li = l.match(/^[-*•]\s+(.*)$/);
      if (li) return para("•  " + li[1], "", true);
      return para(l, "", /^\d+[.)]\s/.test(l));
    }).join("");
    const font = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="SimSun"/>';
    const style = (id, name, ppr, rpr) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
    return zip([
      ["[Content_Types].xml", `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`],
      ["_rels/.rels", `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
      ["word/_rels/document.xml.rels", `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["word/styles.xml", `${X}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${font}<w:sz w:val="28"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="324" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${style("Title", "Title", '<w:spacing w:after="240"/><w:jc w:val="center"/>', '<w:b/><w:sz w:val="36"/>')}${style("Heading1", "heading 1", '<w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="32"/>')}${style("Heading2", "heading 2", '<w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/>', '<w:b/><w:sz w:val="28"/>')}</w:styles>`],
      ["word/document.xml", `${X}<w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ]);
  }
  function download(blob, name) {
    if (shell.files) {
      const fr = new FileReader();
      fr.onload = () => window.webkit.messageHandlers.oshtu.postMessage(JSON.stringify({ action: "saveFile", name, data: fr.result.split(",")[1] }));
      fr.readAsDataURL(blob);
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  const fileName = (s) => (s.replace(/[\\/:*?"<>|#]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "document");

  // ---------- переписка ----------
  const fmt = (s) => esc(s).replace(/^#{1,6}\s+/gm, "").replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  function draw() {
    const t = tt();
    const row = (who, cls, inner) => `<div class="msg ${cls}"><b>${esc(who)}</b>${inner}</div>`;
    const me = window.Support.text("you");
    $("studyList").innerHTML = row("Календарик", "bot", `<p>${esc(t.hello)}</p>`) + log.map((m, i) => {
      if (m.role === "user") return row(me, "user", `<p>${esc(m.text)}</p>`);
      if (m.image) return row("Календарик", "bot wide", `<img src="${m.image}" alt="${esc(m.text)}">${nativeApp ? "" : `<div class="msg-acts"><button class="btn btn-sm" data-act="img" data-i="${i}">${esc(t.save)}</button></div>`}`);
      if (m.doc) return row("Календарик", "bot wide", `<p>${esc(t.docReady.replace("{t}", m.text))}</p><div class="doc-text">${fmt(m.doc)}</div><div class="msg-acts">${nativeApp ? "" : `<button class="btn btn-primary btn-sm" data-act="doc" data-i="${i}">${esc(t.dl)}</button>`}<button class="btn btn-sm" data-act="copy" data-i="${i}">${esc(t.copy)}</button></div>${nativeApp ? `<p class="set-hint">${esc(t.native)}</p>` : ""}`);
      return row("Календарик", "bot", `<p>${fmt(m.text)}</p>`);
    }).join("");
    $("studyList").scrollTop = $("studyList").scrollHeight;
  }
  function mode() {
    const t = tt(), adult = store.get("oshtu.adult") === true, voice = kind === "voice";
    $("studyTitle").textContent = t.title;
    $("studyGate").hidden = adult;
    $("studyBody").hidden = !adult;
    $("studyGateText").textContent = t.gate;
    $("studyRules").innerHTML = t.rules.map((r) => `<li>${esc(r)}</li>`).join("");
    $("studyYes").textContent = t.yes;
    $("studyNo").textContent = t.no;
    document.querySelectorAll("#studyKinds button").forEach((b, i) => { b.textContent = t.kinds[i]; b.classList.toggle("active", b.dataset.k === kind); b.setAttribute("aria-pressed", b.dataset.k === kind); });
    $("studyList").hidden = $("studyForm").hidden = voice;
    $("studyVoice").hidden = !voice;
    if (!voice) { $("studyInput").placeholder = t.ph[KINDS.indexOf(kind)]; draw(); }
    else drawVoice();
    document.querySelectorAll(".ai-tabs").forEach((el) => el.querySelectorAll("button").forEach((b, i) => { b.textContent = t.tabs[i]; }));
  }
  const banned = () => ({
    ru: "ИИ-чат на этом устройстве закрыт из-за повторных попыток взлома. Расписание работает как обычно.",
    ky: "Кайталанган бузуп кирүү аракеттеринен улам бул түзмөктө ИИ-чат жабылды. Жадыбал мурдагыдай иштейт.",
    tr: "Tekrarlanan saldırı girişimleri nedeniyle bu cihazda yapay zekâ sohbeti kapatıldı. Program çalışmaya devam ediyor.",
    zh: "由于多次入侵尝试，此设备上的 AI 聊天已关闭。课表照常使用。",
    ko: "반복된 해킹 시도로 이 기기의 AI 채팅이 차단되었어요. 시간표는 그대로 쓸 수 있어요.",
  }[lang()] || "The AI chat is closed on this device after repeated hacking attempts. The timetable still works.");
  async function send() {
    const text = $("studyInput").value.trim(), t = tt(), k = kind;
    if (!text || busy) return;
    busy = true;
    $("studyInput").value = "";
    const history = log.filter((m) => !m.err && !m.image).slice(-8).map((m) => ({ role: m.role, text: m.doc || m.text }));
    const wait = { role: "assistant", text: { text: t.think, image: t.draw, doc: t.write }[k], err: true };
    log.push({ role: "user", text }, wait);
    draw();
    buddy.set("think");
    window.Support.act("study_" + k);
    const r = await call({ kind: k, prompt: text, history });
    log.splice(log.indexOf(wait), 1);
    if (r.text && k === "doc") log.push({ role: "assistant", text: (r.text.match(/^#\s+(.+)$/m) || [0, text])[1].replace(/\*\*/g, ""), doc: r.text });
    else if (r.text) log.push({ role: "assistant", text: r.text });
    else if (r.image && /^image\/(png|jpeg|webp)$/.test(r.mime)) log.push({ role: "assistant", text, image: `data:${r.mime};base64,${r.image}` });
    else log.push({ role: "assistant", text: r.reason === "banned" ? banned() : t.err[r.error] || t.err.server, err: true });
    $("studyLeft").textContent = r.left != null ? t.left.replace("{n}", r.left) : "";
    busy = false;
    draw();
    buddy.set(r.error ? "idle" : "happy");
    setTimeout(() => buddy.set("idle"), 1400);
  }

  // ---------- живой разговор ----------
  // Голос создаёт сам Gemini (не синтезатор телефона), поэтому интонация живая и можно перебивать.
  let call1 = null, vState = "", vText = "";
  function drawVoice() {
    const t = tt(), on = !!call1;
    $("voiceState").textContent = vState || t.vIdle;
    $("voiceText").textContent = vText || (nativeApp ? t.native : t.vHint);
    $("voiceBtn").textContent = on ? t.stop : t.start;
    $("voiceBtn").disabled = nativeApp;
    const v = store.get("oshtu.voice", "warm");
    document.querySelectorAll("#voicePick button").forEach((b, i) => { b.textContent = t.voices[i]; b.classList.toggle("active", b.dataset.v === v); b.setAttribute("aria-pressed", b.dataset.v === v); b.disabled = on; });
  }
  const say = (state, text) => { vState = state; if (text !== undefined) vText = text; drawVoice(); };
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };

  async function startCall() {
    const t = tt(), c = { sources: new Set(), next: 0 };
    call1 = c;
    say(t.vConn, "");
    big.set("think");
    const fail = (msg) => { if (call1 === c) { endCall(); say(t.vEnd, msg); } };
    try {
      // контекст звука создаём сразу по нажатию — иначе iPhone не даст звук
      c.ctx = new (window.AudioContext || window.webkitAudioContext)();
      c.ctx.resume();
      c.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    } catch { return fail(t.mic); }
    if (call1 !== c) return release(c);
    const r = await call({ kind: "voice", voice: store.get("oshtu.voice", "warm") });
    if (call1 !== c) return release(c);
    if (!r.token) return fail(r.reason === "banned" ? banned() : t.err[r.error] || t.err.server);
    window.Support.act("study_voice");

    c.meter = c.ctx.createAnalyser();
    c.meter.fftSize = 512;
    c.meter.connect(c.ctx.destination);
    c.ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(r.token)}`);
    c.ws.onopen = () => c.ws.send(JSON.stringify({ setup: { model: r.model } }));
    c.ws.onerror = () => {};
    c.ws.onclose = (e) => { console.warn("voice closed", e.code, e.reason); fail(c.ready ? "" : t.err.server); };
    c.ws.onmessage = async (e) => {
      const m = JSON.parse(typeof e.data === "string" ? e.data : await e.data.text());
      if (call1 !== c) return;
      if (m.setupComplete) {
        try { await micStream(c); } catch { return fail(t.mic); }
        c.ready = true;
        if (call1 !== c) return;
        c.end = Date.now() + r.seconds * 1000;
        c.clock = setInterval(() => {
          const s = Math.max(0, Math.round((c.end - Date.now()) / 1000));
          $("voiceTime").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
          if (!s) fail("");
        }, 500);
        big.set("voice");
        say(t.vListen);
        loop(c);
        c.ws.send(JSON.stringify({ realtimeInput: { text: { ru: "Поздоровайся коротко и спроси, чем помочь с учёбой.", ky: "Кыскача саламдаш жана окуу боюнча эмне жардам керек экенин сура." }[lang()] || "Greet me briefly and ask how you can help me study." } }));
        return;
      }
      const s = m.serverContent;
      if (!s) return;
      if (s.interrupted) { c.sources.forEach((x) => { try { x.stop(); } catch {} }); c.sources.clear(); c.next = 0; }
      if (s.inputTranscription && s.inputTranscription.text) c.fresh = true;
      if (s.outputTranscription && s.outputTranscription.text) { if (c.fresh) vText = ""; c.fresh = false; say(vState, vText + s.outputTranscription.text); $("voiceText").scrollTop = 1e5; }
      if (s.turnComplete) c.fresh = true;
      for (const p of (s.modelTurn && s.modelTurn.parts) || []) if (p.inlineData && p.inlineData.data) play(c, p.inlineData.data);
    };
  }
  function play(c, data) {
    const bin = atob(data), n = bin.length >> 1, buf = c.ctx.createBuffer(1, n, 24000), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { const v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); ch[i] = (v > 32767 ? v - 65536 : v) / 32768; }
    const src = c.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(c.meter);
    // небольшой запас сглаживает рывки сети: речь идёт без щелчков и пауз
    c.next = Math.max(c.next, c.ctx.currentTime + (c.sources.size ? 0 : 0.12));
    src.start(c.next);
    c.next += buf.duration;
    c.sources.add(src);
    src.onended = () => c.sources.delete(src);
  }
  async function micStream(c) {
    const code = `registerProcessor("mic",class extends AudioWorkletProcessor{constructor(){super();this.b=new Int16Array(1600);this.n=0;this.p=0;this.a=0;this.k=0}process(i){const x=i[0][0];if(!x)return true;const s=sampleRate/16000;for(const v of x){this.a+=v;this.k++;this.p++;if(this.p>=s){this.p-=s;const y=Math.max(-1,Math.min(1,this.a/this.k));this.a=0;this.k=0;this.b[this.n++]=y*32767;if(this.n===1600){this.port.postMessage(this.b.slice().buffer);this.n=0}}}return true}})`;
    const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    await c.ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    c.node = new AudioWorkletNode(c.ctx, "mic", { numberOfOutputs: 0 });
    c.node.port.onmessage = (e) => { if (c.ws.readyState === 1) c.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(e.data), mimeType: "audio/pcm;rate=16000" } } })); };
    c.src = c.ctx.createMediaStreamSource(c.mic);
    c.src.connect(c.node);
  }
  // рот Календарика двигается по настоящей громкости голоса
  function loop(c) {
    if (call1 !== c) return;
    requestAnimationFrame(() => loop(c));
    const a = new Uint8Array(c.meter.fftSize);
    c.meter.getByteTimeDomainData(a);
    let s = 0;
    for (const v of a) s += (v - 128) * (v - 128);
    big.level(Math.min(1, Math.sqrt(s / a.length) / 26));
    const st = c.sources.size ? tt().vTalk : tt().vListen;
    if (st !== vState) say(st);
  }
  function release(c) {
    clearInterval(c.clock);
    if (c.mic) c.mic.getTracks().forEach((x) => x.stop());
    if (c.ws) { c.ws.onclose = null; c.ws.close(); }
    if (c.ctx) c.ctx.close().catch(() => {});
  }
  function endCall() {
    const c = call1;
    call1 = null;
    if (!c) return;
    release(c);
    $("voiceTime").textContent = "";
    big.set("idle");
    say(tt().vEnd, "");
  }

  // ---------- окно ----------
  function show(id, other) {
    const o = $(other), d = $(id), sw = o && o.open;
    d.classList.toggle("no-anim", !!sw);
    if (sw) o.close();
    if (!d.open) d.showModal();
  }
  function openStudy() {
    mode();
    show("studyDlg", "chatDlg");
    window.Support.act("study_open");
  }
  function openApp() { endCall(); $("studyDlg").close(); window.Support.openChat(true); }

  function init() {
    if (window.Kiosk && window.Kiosk.on) return;
    const tabs = (n) => `<div class="seg seg-sm ai-tabs"><button type="button" class="${n ? "" : "active"}" data-ai="app"></button><button type="button" class="${n ? "active" : ""}" data-ai="study"></button></div>`;
    document.body.insertAdjacentHTML("beforeend", `
<dialog id="studyDlg" class="sheet chat-sheet">
  <div class="sheet-handle"></div>
  <div class="sheet-head"><div class="ai-head"><span id="studyBuddy"></span><h2 id="studyTitle"></h2></div><button class="icon-btn" data-close aria-label="✕">✕</button></div>
  ${tabs(1)}
  <div id="studyGate" class="study-gate">
    <p id="studyGateText"></p><ul id="studyRules"></ul>
    <button id="studyYes" class="btn btn-primary btn-block" type="button"></button>
    <button id="studyNo" class="btn btn-ghost btn-block" type="button"></button>
  </div>
  <div id="studyBody">
    <div class="seg seg-sm study-kinds" id="studyKinds">${KINDS.map((k) => `<button type="button" data-k="${k}"></button>`).join("")}</div>
    <div id="studyList" class="chat-list" aria-live="polite"></div>
    <form id="studyForm" class="chat-form"><input id="studyInput" maxlength="2000" autocomplete="off" /><button class="btn btn-primary btn-sm" type="submit" aria-label="send">➤</button></form>
    <div id="studyVoice" class="study-voice" hidden>
      <span id="voiceBuddy"></span>
      <div class="voice-state" id="voiceState" role="status"></div>
      <div class="voice-text" id="voiceText"></div>
      <div class="voice-time" id="voiceTime"></div>
      <div class="seg seg-sm" id="voicePick" style="width:100%"><button type="button" data-v="warm"></button><button type="button" data-v="bright"></button></div>
      <button id="voiceBtn" class="btn btn-primary btn-block" type="button"></button>
    </div>
    <div class="set-hint study-left" id="studyLeft"></div>
  </div>
</dialog>`);
    buddy = window.Buddy.make();
    big = window.Buddy.make();
    $("studyBuddy").replaceWith(buddy.el);
    $("voiceBuddy").replaceWith(big.el);
    const chatHead = document.querySelector("#chatDlg .sheet-head");
    chatHead.insertAdjacentHTML("afterend", tabs(0));
    const h = $("chatTitle"), box = document.createElement("div");
    box.className = "ai-head";
    h.before(box);
    box.append(window.Buddy.make().el, h);

    const d = $("studyDlg");
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", endCall);
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".ai-tabs button");
      if (!b || b.classList.contains("active")) return;
      if (b.dataset.ai === "study") openStudy(); else openApp();
    });
    $("studyYes").onclick = () => { store.set("oshtu.adult", true); mode(); };
    $("studyNo").onclick = openApp;
    $("studyKinds").onclick = (e) => { const b = e.target.closest("button"); if (!b || busy) return; endCall(); vState = vText = ""; kind = b.dataset.k; $("studyLeft").textContent = ""; mode(); };
    $("studyForm").onsubmit = (e) => { e.preventDefault(); send(); };
    $("voiceBtn").onclick = () => (call1 ? endCall() : startCall());
    $("voicePick").onclick = (e) => { const b = e.target.closest("button"); if (b && !call1) { store.set("oshtu.voice", b.dataset.v); drawVoice(); } };
    $("studyList").onclick = async (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const m = log[+b.dataset.i];
      if (b.dataset.act === "doc") download(docx(m.doc), fileName(m.text) + ".docx");
      if (b.dataset.act === "img") download(await (await fetch(m.image)).blob(), fileName(m.text) + ".jpg");
      if (b.dataset.act === "copy") { try { await navigator.clipboard.writeText(m.doc); b.textContent = tt().copied; } catch {} }
    };
    mode();
    new MutationObserver(mode).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  window.Study = { open: openStudy, docx };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
