const categoryUrls = {
  general: "https://news.google.com/rss?hl=bn&gl=BD&ceid=BD:bn",
  national:
    "https://news.google.com/rss/search?q=বাংলাদেশ&hl=bn&gl=BD&ceid=BD:bn",
  business:
    "https://news.google.com/rss/search?q=ব্যবসা+বাণিজ্য&hl=bn&gl=BD&ceid=BD:bn",
  technology:
    "https://news.google.com/rss/search?q=প্রযুক্তি&hl=bn&gl=BD&ceid=BD:bn",
  sports: "https://news.google.com/rss/search?q=খেলাধুলা&hl=bn&gl=BD&ceid=BD:bn",
  health: "https://news.google.com/rss/search?q=স্বাস্থ্য&hl=bn&gl=BD&ceid=BD:bn",
  world:
    "https://news.google.com/rss/search?q=আন্তর্জাতিক&hl=bn&gl=BD&ceid=BD:bn",
  entertainment:
    "https://news.google.com/rss/search?q=বিনোদন&hl=bn&gl=BD&ceid=BD:bn",
  science: "https://news.google.com/rss/search?q=বিজ্ঞান&hl=bn&gl=BD&ceid=BD:bn",
  education:
    "https://news.google.com/rss/search?q=শিক্ষা&hl=bn&gl=BD&ceid=BD:bn",
  politics:
    "https://news.google.com/rss/search?q=রাজনীতি&hl=bn&gl=BD&ceid=BD:bn",
  lifestyle:
    "https://news.google.com/rss/search?q=জীবনযাপন&hl=bn&gl=BD&ceid=BD:bn",
  jobs: "https://news.google.com/rss/search?q=চাকরি&hl=bn&gl=BD&ceid=BD:bn",
  agriculture:
    "https://news.google.com/rss/search?q=কৃষি&hl=bn&gl=BD&ceid=BD:bn",
  crime: "https://news.google.com/rss/search?q=অপরাধ&hl=bn&gl=BD&ceid=BD:bn",
};
const $ = (s) => document.querySelector(s);
const paths = {
  bookmark: "M5 3h14v18l-7-5-7 5z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M4 5h16M4 12h16M4 19h16",
  search: "M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  refresh: "M21 4v6h-6M21 10a9 9 0 1 0 0 5",
  menu: "M3 5h18M3 12h18M3 19h18",
  up: "M5 12l7-7 7 7M12 5v16",
  moon: "M21 14A9 9 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  copy: "M9 9h12v12H9zM5 15H3V3h12v2",
  share: "M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q6 6 0 12",
  pause: "M8 5v14M16 5v14",
  play: "M6 3v18l14-9z",
};
function icon(el, key) {
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="' +
    paths[key] +
    '"/></svg>';
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => icon(el, el.dataset.icon));
const root = document.documentElement;
function themeIcon() {
  icon($("#theme"), root.dataset.theme === "dark" ? "sun" : "moon");
}
themeIcon();
$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  themeIcon();
  try {
    localStorage.setItem("color-theme", root.dataset.theme);
  } catch {}
};
const bn = (date, options) =>
  new Date(date).toLocaleString("bn-BD", {
    timeZone: "Asia/Dhaka",
    ...options,
  });
const time = { hour: "numeric", minute: "2-digit", hour12: true };
function clock() {
  $("#clock").textContent = bn(Date.now(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...time,
  });
}
clock();
setInterval(clock, 15000);
$("#year").textContent = bn(Date.now(), { year: "numeric" });
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function progress() {
  const height = root.scrollHeight - innerHeight;
  $("#up").hidden = scrollY < 400;
  $("#progress").style.width =
    (height > 0 ? (100 * scrollY) / height : 0) + "%";
}
addEventListener("scroll", progress, { passive: true });
$("#up").onclick = () =>
  scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
let toastTimer, speaker;
function toast(text) {
  clearTimeout(toastTimer);
  $("#toast").textContent = text;
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 3000);
}
function stop() {
  if (speaker) {
    speaker.setAttribute("aria-pressed", "false");
    speaker = null;
    speechSynthesis.cancel();
  }
}
function speak(btn, title) {
  if (!window.speechSynthesis) return toast("এই ব্রাউজারে শোনার সুবিধা নেই");
  const same = btn === speaker;
  stop();
  if (same) return;
  const utterance = new SpeechSynthesisUtterance(title);
  speaker = btn;
  btn.setAttribute("aria-pressed", "true");
  utterance.lang = query ? edition(title) : "bn-BD";
  utterance.onend = utterance.onerror = (e) => {
    if (speaker !== btn) return;
    if (e.error) toast("বাংলা কণ্ঠ চালু করা যায়নি");
    stop();
  };
  speechSynthesis.speak(utterance);
}
addEventListener("pagehide", stop);
async function send(item, share) {
  try {
    if (share && navigator.share)
      return await navigator.share({ title: item.title, url: item.url });
    await navigator.clipboard.writeText(item.url);
    toast("লিংক কপি হয়েছে");
  } catch (e) {
    if (e.name !== "AbortError") prompt("লিংক কপি করুন", item.url);
  }
}
function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.textContent = text || "";
  parent.append(el);
  return el;
}
function link(el, item) {
  el.href = item.url;
  el.target = "_blank";
  el.rel = "noopener noreferrer";
}
const feed = $("#feed");
let articles = [],
  shown = 0,
  paused = reduced;
function append() {
  const end = Math.min(shown + 24, articles.length);
  for (; shown < end; shown++) {
    const item = articles[shown];
    const card = add(feed, "article");
    card.dataset.rank = String(shown + 1).padStart(2, "0");
    const meta = add(card, "div", "", "meta");
    add(meta, "strong", item.source).dir = "auto";
    add(
      meta,
      "time",
      bn(item.date, { day: "numeric", month: "short", ...time }),
    ).dateTime = item.date;
    const heading = add(card, "h2");
    heading.dir = "auto";
    link(add(heading, "a", item.title), item);
    const actions = add(card, "div", "", "actions");
    link(add(actions, "a", "পুরো খবর"), item);
    for (const [key, label] of [
      ["bookmark", "পড়ার তালিকা"],
      ["sound", "শিরোনাম শুনুন"],
      ["copy", "লিংক কপি"],
      ["share", "শেয়ার করুন"],
    ]) {
      const btn = add(actions, "button");
      icon(btn, key);
      btn.title = label;
      btn.setAttribute("aria-label", label);
      if (key === "bookmark") {
        btn.setAttribute(
          "aria-pressed",
          String(saved.some((i) => i.url === item.url)),
        );
        btn.onclick = () => toggleSave(item, btn);
        continue;
      }
      btn.onclick = () =>
        key === "sound" ? speak(btn, item.title) : send(item, key === "share");
    }
  }
  $("#more").hidden = shown === articles.length;
  $("#more").textContent =
    "আরও খবর দেখুন (" + (articles.length - shown).toLocaleString("bn-BD") + ")";
  progress();
}
$("#more").onclick = () => {
  const start = shown;
  append();
  feed.children[start].querySelector("a").focus({ preventScroll: true });
};
let motion;
function headline() {
  motion?.cancel();
  const ticker = $("#ticker");
  const isBreaking = (item) => /^(ব্রেকিং নিউজ|breaking news)/i.test(item.title);
  const headlines = [...articles]
    .sort((a, b) => Number(isBreaking(b)) - Number(isBreaking(a)))
    .slice(0, 12);
  $("#strip strong").textContent =
    headlines.length && headlines.every(isBreaking) ? "ব্রেকিং" : "শিরোনাম";
  ticker.scrollLeft = 0;
  ticker.replaceChildren();
  if (!articles.length) return;
  const track = add(ticker, "div", "", "stream");
  const group = add(track, "div", "", "batch");
  for (const item of headlines) {
    const a = add(group, "a", item.title);
    if (isBreaking(item)) a.className = "urgent";
    a.dir = "auto";
    link(a, item);
  }
  const distance = group.getBoundingClientRect().width;
  if (!distance) return;
  for (let i = 0; i < Math.ceil(ticker.clientWidth / distance); i++) {
    const clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    track.append(clone);
  }
  motion = track.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-" + distance + "px)" },
    ],
    {
      duration: (distance / 56) * 1000,
      iterations: Infinity,
      easing: "linear",
    },
  );
  syncMotion();
}
function syncMotion() {
  const t = $("#ticker");
  if (!motion) return;
  if (
    paused ||
    document.hidden ||
    t.matches(":focus-within") ||
    (matchMedia("(hover:hover)").matches && t.matches(":hover"))
  )
    motion.pause();
  else motion.play();
}
for (const ev of ["mouseenter", "mouseleave", "focusin", "focusout"])
  $("#ticker").addEventListener(ev, () => requestAnimationFrame(syncMotion));
document.addEventListener("visibilitychange", syncMotion);
let resizeTimer;
new ResizeObserver(() => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(headline, 120);
}).observe($("#ticker"));
document.fonts.ready.then(headline);
function pauseIcon() {
  icon($("#pause"), paused ? "play" : "pause");
  $("#pause").setAttribute(
    "aria-label",
    paused ? "শিরোনাম চালান" : "শিরোনাম থামান",
  );
}
pauseIcon();
$("#pause").onclick = () => {
  paused = !paused;
  pauseIcon();
  syncMotion();
};
function normalize(rows) {
  const seen = new Set(),
    items = [];
  for (const row of rows) {
    const parts = (row.title || "").trim().split(" - ");
    const source =
      row.source || (parts.length > 1 ? parts.at(-1) : "Google News");
    if (parts.length > 1 && parts.at(-1) === source) parts.pop();
    const title = parts.join(" - ").trim();
    const date = new Date(row.pubDate);
    if (
      !title ||
      !Number.isFinite(+date) ||
      seen.has(title) ||
      !/^https?:\/\//i.test(row.link)
    )
      continue;
    seen.add(title);
    items.push({
      title,
      source,
      date: date.toISOString(),
      url: row.link,
      tags: row.tags || [],
    });
  }
  return items;
}
async function request(prefix, url, signal) {
  const res = await fetch(prefix + encodeURIComponent(url), { signal });
  if (!res.ok) throw Error("HTTP " + res.status);
  let rows;
  if (prefix.includes("rss2json")) {
    const json = await res.json();
    if (json.status !== "ok") throw Error("Feed unavailable");
    rows = json.items.map((item) => ({
      ...item,
      pubDate: /Z$|[+-]\d{2}:?\d{2}$/.test(item.pubDate)
        ? item.pubDate
        : item.pubDate.replace(" ", "T") + "Z",
    }));
  } else {
    const xml = prefix.includes("allorigins")
      ? (await res.json()).contents
      : await res.text();
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (!doc.querySelector("channel")) throw Error("Invalid RSS");
    rows = Array.from(doc.querySelectorAll("item"), (el) =>
      Object.fromEntries(
        ["title", "link", "pubDate", "source"].map((k) => [
          k,
          el.querySelector(k)?.textContent,
        ]),
      ),
    );
  }
  const items = normalize(rows);
  if (!items.length && (rows.length || !query)) throw Error("Invalid entries");
  return items;
}
const proxies = [
  "https://api.rss2json.com/v1/api.json?rss_url=",
  "https://api.codetabs.com/v1/proxy?quest=",
  "https://api.allorigins.win/get?url=",
];
async function retrieve(url, signal) {
  // Use an equivalent national feed if search requests meet a provider limit.
  const attempts = proxies.map(async (prefix, i) => {
    if (i) await new Promise((resolve) => setTimeout(resolve, 900 * i));
    if (signal.aborted) throw Error("Cancelled");
    const rows = await request(prefix, url, signal);
    if (!rows.length && !query) throw Error("Empty feed");
    return rows;
  });
  if (category === "national" && !query) {
    attempts.push(
      (async () => {
        await new Promise((resolve) => setTimeout(resolve, 2200));
        if (signal.aborted) throw Error("Cancelled");
        return request(
          proxies[0],
          "https://news.google.com/rss/headlines/section/geo/BD?hl=bn&gl=BD&ceid=BD:bn",
          signal,
        );
      })(),
    );
  }
  return Promise.any(attempts);
}
const labels = {
  general: "সকল সংবাদ",
  national: "জাতীয়",
  politics: "রাজনীতি",
  world: "বিশ্ব",
  business: "ব্যবসা",
  sports: "খেলা",
  technology: "প্রযুক্তি",
  entertainment: "বিনোদন",
  education: "শিক্ষা",
  health: "স্বাস্থ্য",
  science: "বিজ্ঞান",
  lifestyle: "জীবনযাপন",
  jobs: "চাকরি",
  agriculture: "কৃষি",
  crime: "অপরাধ",
};
let active,
  category = "general",
  query = "";
const nav = $("nav"),
  notice = $("#notice");
function menu(open) {
  nav.classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", String(open));
}
$("#menu").onclick = () => menu(!nav.classList.contains("open"));
const locales = [
  [/\p{Script=Bengali}/u, "bn-BD"],
  [/\p{Script=Devanagari}/u, "hi-IN"],
  [/\p{Script=Hiragana}|\p{Script=Katakana}/u, "ja-JP"],
  [/\p{Script=Han}/u, "zh-TW"],
  [/\p{Script=Arabic}/u, "ar-EG"],
  [/\p{Script=Cyrillic}/u, "ru-RU"],
  [/\p{Script=Hangul}/u, "ko-KR"],
  [/\p{Script=Tamil}/u, "ta-IN"],
  [/\p{Script=Thai}/u, "th-TH"],
  [/\p{Script=Hebrew}/u, "he-IL"],
  [/\p{Script=Greek}/u, "el-GR"],
  [/[ñ¿¡]/i, "es-ES"],
  [/[ßüöä]/i, "de-DE"],
  [/[çèêàœ]/i, "fr-FR"],
];
function edition(term) {
  return (
    $("#language").value ||
    locales.find(([re]) => re.test(term))?.[1] ||
    "en-US"
  );
}
function searchUrl(term, locale, rss) {
  const [lang, country] = locale.split("-");
  const code = lang === "zh" ? locale : lang;
  return (
    "https://news.google.com/" +
    (rss ? "rss/" : "") +
    "search?q=" +
    encodeURIComponent(term) +
    "&hl=" +
    code +
    "&gl=" +
    country +
    "&ceid=" +
    country +
    ":" +
    code
  );
}
const words = [
  "সংবাদ খবর news khobor khabar khbr shongbad",
  "রাজধানী rajdhani",
  "গাজীপুর gazipur",
  "খুলনা khulna",
  "সিলেট sylhet",
  "বরিশাল barisal barishal",
  "কুমিল্লা comilla cumilla",
  "বন্যা bonna flood",
  "ভর্তি vorti admission",
  "ফলাফল result folafol",
  "আন্দোলন andolon protest",
  "নারী nari women",
  "প্রধানমন্ত্রী prodhanmontri",
  "বিমান biman flight",
  "টাকা taka money",
  "শেয়ার share stock",
  "পুলিশ police pulish",
  "শিশু shishu children",
  "রোনালদো ronaldo cr7",
  "মহাকাশ nasa space",
  "নিরাপত্তা security nirapotta",
  "বাংলাদেশ bangladesh bangla बांग्लादेश بنغلاديش 孟加拉国 バングラデシュ",
  "ঢাকা dhaka ढाका دكا ダッカ",
  "টোকিও tokyo 東京",
  "জাপান japan 日本",
  "প্যারিস paris パリ",
  "লন্ডন london ロンドン",
  "দিল্লি delhi दिल्ली",
  "ইউরোপ europe ইউরোপীয়",
  "রাশিয়া russia россия",
  "ইউক্রেন ukraine украина",
  "দুবাই dubai دبي",
  "কাতার qatar قطر",
  "বাজার market markets",
  "তেল oil نفط",
  "অস্ট্রেলিয়া australia",
  "ইসরায়েল ইসরাইল israel إسرائيل",
  "কম্পিউটার computer",
  "গুগল google",
  "ফেসবুক facebook",
  "আইফোন iphone",
  "এআই ai",
  "মোবাইল mobile smartphone",
  "ইন্টারনেট internet",
  "বৃষ্টি rain",
  "ব্যাংক bank",
  "পরীক্ষা exam",
  "ট্রাম্প trump",
  "হাসিনা hasina",
  "মোদি modi मोदी",
  "চট্টগ্রাম chattogram chittagong",
  "ভারত india भारत الهند 印度 インド",
  "পাকিস্তান pakistan",
  "খেলা খেলাধুলা sports khela kheladhula",
  "ক্রিকেট cricket kriket criket क्रिकेट كريكيت",
  "ফুটবল football futbol soccer fútbol फुटबॉल サッカー 足球",
  "রাজনীতি politics rajniti",
  "নির্বাচন election nirbachon",
  "শিক্ষা education shikkha",
  "প্রযুক্তি projukti technology tech tecnología technologie تقنية तकनीक",
  "চাকরি চাকরী chakri job jobs",
  "অর্থনীতি economy اقتصاد अर्थव्यवस्था économie economía",
  "স্বাস্থ্য health",
  "আবহাওয়া weather abohawa",
  "আমেরিকা যুক্তরাষ্ট্র usa america",
  "চীন china",
  "বিশ্ব world दुनिया عالم 世界",
  "বিনোদন binodon entertainment",
  "বিজ্ঞান science",
  "কৃষি agriculture",
  "অপরাধ crime",
  "ব্যবসা business",
  "সোনা স্বর্ণ gold",
  "দাম dam price",
  "গাজা gaza",
  "ইরান iran",
  "বিশ্বকাপ worldcup",
  "ইংল্যান্ড england",
  "আর্জেন্টিনা argentina",
  "ব্রাজিল brazil",
  "মেসি messi",
  "রোনালদো ronaldo",
  "বিশ্ববিদ্যালয় university",
  "সরকার government",
];
function fold(s) {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200b-\u200f]/g, "")
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 2534));
}
const groups = words.map((row) => fold(row).split(" "));
const base = "https://raw.githubusercontent.com/ihshamim/bdnewspro/news-cache/";
const counted = (n) => n.toLocaleString("bn-BD");
const input = $("input"),
  period = $("#period"),
  scope = $("#scope"),
  order = $("#order");
const store = (key, obj) => {
  try {
    localStorage.setItem("bd6:" + key, JSON.stringify(obj));
    return true;
  } catch {
    return false;
  }
};
function read(key, d) {
  try {
    return JSON.parse(localStorage.getItem("bd6:" + key)) ?? d;
  } catch {
    return d;
  }
}
let saved = read("saved", []),
  historyList = read("history", []),
  library = false,
  current = null,
  version = 0;
const dayKey = (ms) => new Date(+ms + 21600000).toISOString().slice(0, 10);
const days = Array.from({ length: 7 }, (_, i) =>
  dayKey(Date.now() - i * 86400000),
);
for (const d of days)
  add(
    period,
    "option",
    bn(d + "T00:00:00Z", { day: "numeric", month: "long" }),
  ).value = d;
let manualScope = false;
function choose(id) {
  manualScope = false;
  category = id;
  scope.value = id;
  query = input.value = "";
  library = false;
  menu(false);
  period.value = "";
  load();
}
for (const [id, label] of Object.entries(labels)) {
  const btn = add(nav, "button", label);
  btn.id = id;
  btn.onclick = () => {
    choose(id);
    btn.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  add(scope, "option", id === "general" ? "সব বিভাগ" : label).value = id;
}
function toggleSave(item, btn) {
  const had = saved.some((x) => x.url === item.url);
  const next = had ? saved.filter((x) => x.url !== item.url) : [item, ...saved];
  if (!store("saved", next)) return toast("ব্রাউজারে জায়গা নেই");
  saved = next;
  btn.setAttribute("aria-pressed", String(!had));
  toast(had ? "তালিকা থেকে সরানো হয়েছে" : "পড়ার তালিকায় রাখা হয়েছে");
  if (library) load();
}
$("#library").onclick = () => {
  library = !library;
  category = scope.value = "general";
  query = input.value = period.value = "";
  menu(false);
  load();
};
function view(mode) {
  feed.classList.toggle("compact", mode === "list");
  for (const id of ["grid", "list"])
    $("#" + id).setAttribute("aria-pressed", String(mode === id));
  store("view", mode);
}
for (const id of ["grid", "list"]) $("#" + id).onclick = () => view(id);
view(read("view", "grid"));
$("#dock").onclick = (e) => {
  const op = e.target.closest("button")?.dataset.go;
  if (!op) return;
  scrollTo(0, 0);
  if (op === "home") choose("general");
  if (op === "search") input.focus();
  if (op === "menu") menu(true);
  if (op === "library") $("#library").click();
};
const pool = new Map();
function file(name) {
  const key = name + ":" + Math.floor(Date.now() / 300000);
  if (pool.has(key)) return pool.get(key);
  const req = (async () => {
    const controller = new AbortController(),
      timer = setTimeout(
        () => controller.abort(),
        name === "news.json" ? 6500 : 4200,
      );
    try {
      const res = await fetch(name.startsWith("./") ? name : base + name, {
        signal: controller.signal,
        cache: "no-cache",
      });
      if (!res.ok) throw Error("HTTP " + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  })().catch((err) => {
    pool.delete(key);
    throw err;
  });
  pool.set(key, req);
  if (pool.size > 45) pool.delete(pool.keys().next().value);
  return req;
}
async function batch(id) {
  const b = await file("feeds/" + id + ".json").catch(() => null);
  if (b?.rows?.length) return b;
  const data = await Promise.race([
    file("news.json").catch(() => null),
    new Promise((resolve) => setTimeout(() => resolve(null), 1600)),
  ]);
  if (data?.[id]?.rows?.length) return data[id];
  return (await file("./news.json").catch(() => null))?.[id];
}
const sortTime = (a, b) => Date.parse(b.date) - Date.parse(a.date);
const signature = (s) => fold(s).replace(/[^\p{L}\p{M}\p{N}]/gu, "");
function unique(items) {
  const seen = new Set(),
    links = new Set();
  return items.filter((item) => {
    const key = signature(item.title);
    if (
      !key ||
      seen.has(key) ||
      links.has(item.url) ||
      !/^https?:\/\//i.test(item.url)
    )
      return false;
    seen.add(key);
    links.add(item.url);
    return true;
  });
}
function render(data) {
  stop();
  current = data;
  articles = unique(data.items);
  if (order.value === "latest") articles.sort(sortTime);
  $("#total").textContent = counted(articles.length) + "টি খবর";
  order.hidden = !articles.length;
  shown = 0;
  feed.replaceChildren();
  $("#strip").hidden = !articles.length;
  headline();
  append();
  $("#stamp").textContent = data.at
    ? "আপডেট " + bn(data.at, { day: "numeric", month: "short", ...time })
    : data.label || "";
  if (!articles.length)
    add(
      feed,
      "p",
      library
        ? "পড়ার তালিকা খালি। কার্ডের বুকমার্ক আইকনে চাপুন।"
        : "কোনো মিল পাওয়া যায়নি। অন্য শব্দ, তারিখ বা বিভাগ চেষ্টা করুন।",
      "empty",
    );
}
const tokenize = (s) => fold(s).match(/[\p{L}\p{M}\p{N}]+/gu) || [];
const blocked = new Set(
  "করতে করলেন করল করলো দিলেন দিল বললেন বলেছে নিজের কাছে প্রচুর প্রস্তুতি এটা সেটি হলো গেল হয়ে একটি বিরোধ নিয়ে জন্য এবং থেকে নিয়ে নতুন হচ্ছে আছে কেন কোন তিনি হবে হলো আরও পরে সঙ্গে মধ্যে তার এখন করে করা করেছে ছিল কিভাবে করেন নিজের বলেছেন হচ্ছে তাদের কাছে হচ্ছে আজ খবর বাংলাদেশ একটি"
    .split(" ")
    .map(fold),
);
let popular = [],
  lexicon = new Map();
function topics(items) {
  const counts = new Map();
  for (const a of items) {
    for (const w of new Set(tokenize(a.title))) {
      if (w.length < 4 || blocked.has(w) || !/[\p{L}]/u.test(w)) continue;
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([w]) => w);
}
function chips(el, terms, label) {
  el.replaceChildren();
  el.hidden = !terms.length;
  if (!terms.length) return;
  add(el, "strong", label);
  for (const term of terms)
    add(el, "button", term).onclick = () => runSearch(term);
}
function latest(items) {
  const box = $("#recent");
  box.replaceChildren();
  for (const item of unique(items).sort(sortTime).slice(0, 6)) {
    const a = add(box, "a");
    link(a, item);
    add(a, "time", bn(item.date, { day: "numeric", month: "short", ...time }));
    add(a, "span", item.title).dir = "auto";
  }
  popular = topics(items)
    .filter(
      (w) =>
        alias.has(w) ||
        items.filter((a) => fold(a.title).includes(w)).length > 1,
    )
    .slice(0, 7);
  if (popular.length < 3) popular = topics(items).slice(0, 5);
  chips($("#hot"), popular, "আলোচনায়");
}
async function side() {
  const b = await batch("general");
  if (b?.rows) latest(normalize(b.rows));
  else $("#recent").textContent = "এই মুহূর্তে ফিড পাওয়া যায়নি।";
}
function near(a, b) {
  if (a === b) return true;
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let x = 0,
    y = 0,
    n = 0;
  while (x < a.length && y < b.length) {
    if (a[x] === b[y]) {
      x++;
      y++;
      continue;
    }
    if (++n > 1) return false;
    if (a.length === b.length && a[x] === b[y + 1] && a[x + 1] === b[y]) {
      x += 2;
      y += 2;
      continue;
    }
    if (a.length >= b.length) x++;
    if (b.length >= a.length) y++;
  }
  return n + a.length - x + b.length - y <= 1;
}
const alias = new Map();
for (const group of groups) for (const word of group) alias.set(word, group);
function indexItems(items) {
  const index = new Map();
  for (let i = 0; i < items.length; i++) {
    for (const word of new Set(tokenize(items[i].title))) {
      if (!index.has(word)) index.set(word, []);
      index.get(word).push(i);
    }
  }
  return index;
}
function find(items, term) {
  const tokens = [...new Set(tokenize(term))];
  if (!tokens.length) return [];
  const index = indexItems(items);
  lexicon = index;
  let scores = null;
  for (const token of tokens) {
    const fixed =
      !alias.has(token) && !index.has(token) && token.length >= 4
        ? [...alias.keys()].find(
            (k) => /^[a-z]+$/.test(token) && near(token, k),
          )
        : null;
    const choices = alias.get(token) || alias.get(fixed) || [token];
    const found = new Map();
    function include(w, score) {
      for (const id of index.get(w) || [])
        found.set(id, Math.max(found.get(id) || 0, score));
    }
    for (const key of index.keys()) {
      if (key === token) include(key, 10);
      else if (choices.includes(key)) include(key, 8);
      else if (
        choices.some(
          (ch) =>
            ch.length >= 2 &&
            (/^[a-z0-9]+$/.test(ch)
              ? ch.length >= 4 && key.startsWith(ch)
              : key.includes(ch)),
        )
      )
        include(key, 5);
    }
    if (!found.size && token.length >= 4) {
      const correction = [...alias.keys()].find((key) => near(token, key));
      if (correction) for (const alt of alias.get(correction)) include(alt, 4);
      if (!found.size)
        for (const key of index.keys()) if (near(token, key)) include(key, 2);
    }
    if (scores === null) scores = found;
    else
      for (const [id, value] of scores)
        if (found.has(id)) scores.set(id, value + found.get(id));
        else scores.delete(id);
    if (!scores.size) return [];
  }
  return [...scores]
    .sort(([i, a], [j, b]) => b - a || sortTime(items[i], items[j]))
    .map(([i]) => items[i]);
}
function suggest() {
  const el = $("#suggest"),
    v = fold(input.value.trim());
  el.replaceChildren();
  const candidates = v
    ? [
        ...new Set([
          ...historyList,
          ...popular,
          ...alias.keys(),
          ...lexicon.keys(),
        ]),
      ]
    : historyList;
  const list = v
    ? candidates
        .filter((x) => fold(x).startsWith(v) && fold(x) !== v)
        .slice(0, 5)
    : candidates.slice(0, 5);
  if (v.length >= 4 && !list.length)
    list.push(
      ...candidates
        .filter((k) => fold(k) !== v && near(v, fold(k)))
        .slice(0, 3),
    );
  el.hidden = !list.length;
  for (const text of list)
    add(el, "button", text).onclick = (e) => {
      e.preventDefault();
      runSearch(text);
    };
  if (!v && list.length)
    add(el, "button", "ইতিহাস মুছুন", "clear").onclick = (e) => {
      e.preventDefault();
      historyList = [];
      store("history", []);
      el.hidden = true;
    };
}
input.onfocus = input.oninput = suggest;
$("form").onfocusout = (e) => {
  if (!$("form").contains(e.relatedTarget)) $("#suggest").hidden = true;
};
$("form").onkeydown = (e) => {
  if (e.key === "Escape") $("#suggest").hidden = true;
};
$("#suggest").onmousedown = (e) => e.preventDefault();
function runSearch(text) {
  const fresh = !query;
  query = input.value = text.trim().normalize("NFC");
  if (fresh && query && !period.value && !manualScope) {
    category = scope.value = "general";
    period.value = "";
  }
  if (query) {
    historyList = [query, ...historyList.filter((x) => x !== query)].slice(
      0,
      10,
    );
    store("history", historyList);
  }
  library = false;
  $("#suggest").hidden = true;
  menu(false);
  input.blur();
  load();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  runSearch(input.value);
};
$("#reset").onclick = () => choose("general");
input.addEventListener("search", () => {
  if (!input.value && query) choose("general");
});
$("#language").onchange = () => {
  if (query) load();
};
order.onchange = () => {
  if (current) render(current);
};
scope.onchange = () => {
  manualScope = true;
  category = scope.value;
  load();
};
period.onchange = () => load();
$("#refresh").onclick = () => {
  pool.clear();
  load(true);
  side();
  health();
};
async function health() {
  const box = $("#healthInfo");
  const status = await file("feeds/status.json").catch(() => null);
  box.replaceChildren();
  if (!status?.feeds) {
    box.textContent = "ফিডের অবস্থা পাওয়া যায়নি।";
    return;
  }
  const rows = Object.entries(status.feeds);
  add(
    box,
    "p",
    counted(rows.filter(([, v]) => v.ok).length) +
      " / " +
      counted(rows.length) +
      " উৎস আপডেট হয়েছে",
  );
  for (const [key, v] of rows)
    add(
      box,
      "div",
      (labels[key] || key.replace("edition_", "")) +
        " · " +
        (v.ok ? "সফল" : "বিলম্বিত") +
        " · " +
        (v.at
          ? bn(v.at, { day: "numeric", month: "short", ...time })
          : "অপেক্ষায়"),
    );
}
$("#healthPanel").ontoggle = () => {
  if ($("#healthPanel").open) health();
};
function belongs(item, id, lang) {
  const tags = item.tags || [];
  if (id !== "general" && !tags.includes(id)) return false;
  if (!lang) return true;
  if (lang === "bn-BD")
    return (
      tags.some((tag) => Object.hasOwn(labels, tag)) &&
      /\p{Script=Bengali}/u.test(item.title)
    );
  return (
    tags.includes("edition_" + lang) ||
    (lang === "en-US" && tags.some((t) => /^edition_[A-Z]+$/.test(t)))
  );
}
async function archive(day) {
  const selected = days.includes(day) ? [day] : days;
  const parts = await Promise.all(
    selected.map((d) => file("feeds/archive/" + d + ".json").catch(() => null)),
  );
  const rows = parts.flatMap((part) => part || []);
  if (parts.some((p) => !p) || !rows.length) {
    const data = await file("news.json")
      .catch(() => file("./news.json"))
      .catch(() => ({}));
    for (const [id, b] of Object.entries(data))
      for (const row of b.rows || []) {
        if (
          (!day || selected.includes(dayKey(Date.parse(row.pubDate)))) &&
          Date.now() - Date.parse(row.pubDate) < 7 * 86400000
        )
          rows.push({ ...row, tags: [id] });
      }
  }
  return { rows, partial: parts.some((p) => !p) };
}
function cleanTokens(term) {
  return new Set(tokenize(term).flatMap((w) => alias.get(w) || [w]));
}
function result(data, noticeText = "") {
  render(data);
  notice.textContent = noticeText;
  if (query) {
    const exclude = cleanTokens(query);
    const suggestions = topics(data.items.slice(0, 50))
      .filter((t) => !exclude.has(t))
      .slice(0, 4);
    if (!suggestions.length) suggestions.push(...popular.slice(0, 4));
    chips(
      $("#related"),
      suggestions,
      data.items.length ? "সম্পর্কিত" : "আরও খুঁজুন",
    );
  }
}
async function load(force = false) {
  const ticket = ++version;
  active?.abort();
  const controller = (active = new AbortController());
  const stale = () => version !== ticket;
  stop();
  current = null;
  $("#suggest").hidden = $("#related").hidden = true;
  $("#library").setAttribute("aria-pressed", String(library));
  scope.hidden = period.hidden = library;
  $("#reset").hidden = !query && !period.value && !library;
  $("#external").hidden = !query;
  $("#stamp").textContent = $("#total").textContent = "";
  order.hidden = true;
  for (const btn of nav.children) {
    if (!library && !query && btn.id === category)
      btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  }
  const title = library
    ? "পড়ার তালিকা"
    : query
      ? "অনুসন্ধান “" + query + "”"
      : labels[category];
  $("h1").textContent = title;
  document.title = title + " | বিডি নিউজ প্রো";
  $("#reset").textContent = query ? "অনুসন্ধান মুছুন" : "ফিরে যান";
  articles = [];
  motion?.cancel();
  feed.replaceChildren();
  $("#strip").hidden = $("#more").hidden = true;
  notice.textContent = "";
  if (library) {
    feed.setAttribute("aria-busy", "false");
    return result({ items: saved });
  }
  for (let i = 0; i < 4; i++) add(feed, "div", "", "ghost");
  feed.setAttribute("aria-busy", "true");
  const day = period.value;
  const key = "feed:" + category;
  let timer,
    shownCache = false;
  try {
    if (!query && !day) {
      const cache = read(key, null);
      if (cache?.items?.length && Date.now() - cache.at < 86400000) {
        result(cache);
        shownCache = true;
        if (!force && Date.now() - cache.checked < 180000) return;
      }
      const b = await batch(category);
      if (stale()) return;
      const items = normalize(b?.rows || []);
      if (items.length && (!shownCache || b.at >= cache.at)) {
        const data = { items, at: b.at, checked: Date.now() };
        const old = Date.now() - b.at > 5400000;
        result(
          data,
          old ? "সংরক্ষিত খবর দেখানো হচ্ছে। সর্বশেষ আপডেটের সময় উপরে দেখুন।" : "",
        );
        if (!old) store(key, data);
        return;
      }
      if (shownCache) {
        notice.textContent = "সংরক্ষিত খবর দেখানো হচ্ছে।";
        return;
      }
      timer = setTimeout(() => controller.abort(), 7500);
      const live = await retrieve(
        new URL(categoryUrls[category]).href,
        controller.signal,
      );
      if (!stale()) result({ items: live, at: Date.now() });
      return;
    }
    const locale = edition(query),
      lang = $("#language").value;
    if (query) $("#external").href = searchUrl(query, locale, false);
    notice.textContent = "শিরোনাম খোঁজা হচ্ছে…";
    const collection = await archive(day);
    if (stale()) return;
    const eligible = collection.rows.filter((row) =>
      belongs(row, category, query ? lang : ""),
    );
    let items = normalize(eligible).sort(sortTime);
    if (query) items = find(items, query);
    const label = day === "week" ? "গত ৭ দিন" : day || "ফিড ও আর্কাইভ";
    const warning = collection.partial ? "আর্কাইভের কিছু অংশ পাওয়া যায়নি।" : "";
    if (items.length || !query || day || category !== "general") {
      result({ items, label }, warning);
      return;
    }
    notice.textContent = "আরও উৎসে খোঁজা হচ্ছে…";
    timer = setTimeout(() => controller.abort(), 6500);
    try {
      const more = await retrieve(
        searchUrl(query, locale, true),
        controller.signal,
      );
      if (!stale()) result({ items: more, at: Date.now() });
    } catch {
      if (!stale())
        result(
          { items: [], label },
          "সংরক্ষিত খবরে মিল নেই। লাইভ সার্চ এখন পাওয়া যাচ্ছে না। গুগল নিউজে খুঁজে দেখতে পারেন।",
        );
    }
  } catch {
    if (stale()) return;
    feed.replaceChildren();
    notice.textContent = "সংযোগ পাওয়া যাচ্ছে না। ";
    add(notice, "button", "আবার চেষ্টা করুন").onclick = () => load(true);
  } finally {
    clearTimeout(timer);
    controller.abort();
    if (!stale()) feed.setAttribute("aria-busy", "false");
  }
}
let lastCheck = Date.now();
function updateIfDue() {
  if (document.hidden || Date.now() - lastCheck < 900000) return;
  lastCheck = Date.now();
  pool.clear();
  side();
  if (!library && !query && !period.value && scrollY < 100 && !speaker)
    load(true);
}
setInterval(updateIfDue, 60000);
document.addEventListener("visibilitychange", updateIfDue);
side();
load();
