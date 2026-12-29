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
      ["sound", "শিরোনাম শুনুন"],
      ["copy", "লিংক কপি"],
      ["share", "শেয়ার করুন"],
    ]) {
      const btn = add(actions, "button");
      icon(btn, key);
      btn.title = label;
      btn.setAttribute("aria-label", label);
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
  ticker.scrollLeft = 0;
  ticker.replaceChildren();
  if (!articles.length) return;
  const track = add(ticker, "div", "", "stream");
  const group = add(track, "div", "", "batch");
  for (const item of articles.slice(0, 12)) {
    const a = add(group, "a", item.title);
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
function render(data) {
  stop();
  currentData = data;
  articles = unique(data.items);
  if ($("#order").value === "latest")
    articles.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  $("#total").textContent = articles.length.toLocaleString("bn-BD") + "টি খবর";
  $("#order").hidden = !articles.length;
  shown = 0;
  feed.replaceChildren();
  $("#strip").hidden = !articles.length;
  headline();
  append();
  $("#stamp").textContent =
    "আপডেট " + bn(data.at, { day: "numeric", month: "short", ...time });
}
function normalize(rows) {
  const seen = new Set(),
    items = [];
  for (const row of rows) {
    const parts = (row.title || "").trim().split(" - ");
    const source = parts.length > 1 ? parts.pop() : row.source || "Google News";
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
    items.push({ title, source, date: date.toISOString(), url: row.link });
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
for (const [id, label] of Object.entries(labels)) {
  const btn = add(nav, "button", label);
  btn.id = id;
  btn.onclick = () => {
    category = id;
    query = $("input").value = "";
    menu(false);
    load();
    btn.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  query = $("input").value.trim().normalize("NFC");
  menu(false);
  load();
};
$("#refresh").onclick = () => load(true);
let snapshot,
  snapshotTime = 0;
async function readSnapshot(path) {
  const res = await fetch(path, {
    signal: AbortSignal.timeout(6500),
    cache: "no-cache",
  });
  if (!res.ok) throw Error("No snapshot");
  const content = await res.json();
  if (!content.general?.rows?.length) throw Error("Invalid feed");
  return content;
}
function getSnapshot() {
  if (!snapshot || Date.now() - snapshotTime > 300000) {
    snapshotTime = Date.now();
    snapshot = readSnapshot(
      "https://raw.githubusercontent.com/ihshamim/bdnewspro/news-cache/news.json",
    )
      .catch(() => readSnapshot("./news.json"))
      .catch(() => {
        snapshot = null;
        return {};
      });
  }
  return snapshot;
}
function fromSnapshot(data, id, term) {
  const block = data[id];
  if (!block?.rows?.length) return null;
  let rows = block.rows;
  if (term) {
    rows = Object.values(data)
      .flatMap((b) => b.rows)
      .filter((row) => row.title.toLowerCase().includes(term.toLowerCase()));
  }
  const items = normalize(rows);
  return items.length ? { at: block.at, items } : null;
}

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
  "খেলা খেলাধুলা sports",
  "ক্রিকেট cricket क्रिकेट كريكيت",
  "ফুটবল football soccer fútbol फुटबॉल サッカー 足球",
  "রাজনীতি politics",
  "নির্বাচন election",
  "শিক্ষা education",
  "প্রযুক্তি technology tech tecnología technologie تقنية तकनीक",
  "চাকরি job jobs",
  "অর্থনীতি economy اقتصاد अर्थव्यवस्था économie economía",
  "স্বাস্থ্য health",
  "আবহাওয়া weather",
  "আমেরিকা যুক্তরাষ্ট্র usa america",
  "চীন china",
  "বিশ্ব world दुनिया عالم 世界",
  "বিনোদন entertainment",
  "বিজ্ঞান science",
  "কৃষি agriculture",
  "অপরাধ crime",
  "ব্যবসা business",
  "সোনা স্বর্ণ gold",
  "দাম price",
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
function localMatches(data, term) {
  const tokens = fold(term).match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  if (!tokens.length) return [];
  const sets = tokens.map((t) => groups.find((g) => g.includes(t)) || [t]);
  return normalize(
    Object.values(data)
      .flatMap((b) => b.rows || [])
      .filter((row) => {
        const title = fold(
          row.source && row.title.endsWith(" - " + row.source)
            ? row.title.slice(0, -row.source.length - 3)
            : row.title.replace(/ - [^-]+$/, ""),
        );
        return sets.every((set) =>
          set.some((w) =>
            /^[a-z0-9]+$/.test(w)
              ? title.split(/[^a-z0-9]+/).includes(w)
              : title.includes(w),
          ),
        );
      }),
  ).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
function unique(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = fold(item.title).replace(/[^\p{L}\p{M}\p{N}]/gu, "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
async function searchNews(term, controller) {
  const locale = edition(term);
  const external = $("#external");
  external.href = searchUrl(term, locale, false);
  external.hidden = false;
  $("#reset").hidden = false;
  const local = getSnapshot().then((data) => {
    const preferred = data["edition_" + locale];
    if ($("#language").value) {
      const filtered = Object.fromEntries(
        Object.entries(data).filter(([k]) =>
          locale === "bn-BD"
            ? !k.startsWith("edition_")
            : locale === "en-US"
              ? k === "edition_en-US" || /^edition_[A-Z]+$/.test(k)
              : k === "edition_" + locale,
        ),
      );
      return localMatches(filtered, term);
    }
    const result = localMatches(data, term);
    return preferred
      ? unique([...localMatches({ preferred }, term), ...result])
      : result;
  });
  const deadline = setTimeout(() => controller.abort(), 7500);
  let remote = [],
    matches = [],
    complete = false;
  const done = () => active !== controller;
  const show = () => {
    if (done()) return;
    const combined = unique([...remote, ...matches]);
    if (combined.length) {
      notice.textContent = "";
      render({ items: combined, at: Date.now() });
      $("#stamp").textContent = remote.length ? "অনুসন্ধানের ফল" : "সংরক্ষিত খবর";
    }
  };
  try {
    const online = retrieve(searchUrl(term, locale, true), controller.signal)
      .then((items) => {
        remote = items;
        complete = true;
        show();
      })
      .catch(() => {});
    await Promise.all([
      online,
      local.then((items) => {
        matches = items;
        if (matches.length) show();
      }),
    ]);
    if (done()) return;

    if (!articles.length) feed.replaceChildren();
    notice.textContent = articles.length
      ? complete
        ? ""
        : "সংরক্ষিত শিরোনাম থেকে ফল দেখানো হচ্ছে।"
      : complete
        ? "কোনো মিল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।"
        : "লাইভ অনুসন্ধান পাওয়া যাচ্ছে না। সরাসরি গুগল নিউজে খুঁজতে পারেন।";
    if (!complete)
      add(notice, "button", "আবার চেষ্টা করুন").onclick = () => load(true);
  } finally {
    clearTimeout(deadline);
    controller.abort();
    if (!done()) feed.setAttribute("aria-busy", "false");
  }
}
$("#reset").onclick = () => {
  query = $("input").value = "";
  load();
};
$("input").addEventListener("search", () => {
  if (!$("input").value && query) $("#reset").click();
});
$("#language").onchange = () => {
  if (query && $("input").value.trim() === query) load();
};
$("#order").onchange = () => {
  if (articles.length) render(currentData);
};
let currentData;

async function load(force = false) {
  active?.abort();
  const controller = (active = new AbortController());
  stop();
  for (const el of nav.children) {
    if (!query && el.id === category) el.setAttribute("aria-current", "true");
    else el.removeAttribute("aria-current");
  }
  const title = query ? "অনুসন্ধান “" + query + "”" : labels[category];
  $("h1").textContent = title;
  document.title = title + " | বিডি নিউজ প্রো";
  $("#external").hidden = $("#reset").hidden = true;
  $("#total").textContent = "";
  $("#order").hidden = true;
  const url = new URL(categoryUrls[category]).href;
  feed.setAttribute("aria-busy", "false");
  const key = "bdnp:v4:" + category;
  let cache;
  try {
    if (!query) cache = JSON.parse(localStorage.getItem(key));
  } catch {}
  notice.textContent = "";
  if (cache?.items?.length && Date.now() - cache.at < 86400000) {
    render(cache);
    if (!force && Date.now() - cache.at < 300000) return;
  } else {
    articles = [];
    $("#stamp").textContent = "";
    $("#strip").hidden = $("#more").hidden = true;
    feed.replaceChildren();
    for (let i = 0; i < 6; i++) add(feed, "div", "", "ghost");
  }
  feed.setAttribute("aria-busy", "true");
  notice.textContent = articles.length ? "নতুন খবর খোঁজা হচ্ছে…" : "খবর লোড হচ্ছে…";
  if (query) return searchNews(query, controller);
  if (force) snapshot = null;
  const saved = getSnapshot();
  if (!query) {
    const data = fromSnapshot(await saved, category, "");
    if (active !== controller) return;
    if (
      data &&
      (!articles.length ||
        data.at > cache.at ||
        (data.at === cache.at && data.items.length > articles.length))
    ) {
      render(data);
      if (Date.now() - data.at < 5400000) {
        notice.textContent = "";
        feed.setAttribute("aria-busy", "false");
        try {
          localStorage.setItem(key, JSON.stringify(data));
        } catch {}
        return;
      }
      notice.textContent = "সংরক্ষিত খবর দেখানো হচ্ছে। নতুন খবর খোঁজা হচ্ছে…";
    }
  }
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const items = await retrieve(url, controller.signal);
    if (active !== controller) return;
    const data = { items: unique([...items, ...articles]), at: Date.now() };
    render(data);
    notice.textContent = items.length
      ? ""
      : "কোনো খবর পাওয়া যায়নি। অন্য শব্দ বা বিভাগ চেষ্টা করুন।";
    if (!query && items.length)
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {}
  } catch {
    if (active !== controller) return;
    const fallback = fromSnapshot(await saved, category, query);
    if (active !== controller) return;
    if (!articles.length && fallback) render(fallback);
    if (!articles.length) feed.replaceChildren();
    notice.textContent = articles.length
      ? "সংরক্ষিত খবর দেখানো হচ্ছে। উপরে আপডেটের সময় দেখুন।"
      : "খবর লোড করা যায়নি। ";
    add(notice, "button", "আবার চেষ্টা করুন").onclick = () => load(true);
  } finally {
    clearTimeout(timeout);
    controller.abort();
    if (active === controller) feed.setAttribute("aria-busy", "false");
  }
}
load();
