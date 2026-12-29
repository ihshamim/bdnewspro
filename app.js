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
  utterance.lang = "bn-BD";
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
  tick = 0,
  paused = reduced;
function append() {
  const end = Math.min(shown + 9, articles.length);
  for (; shown < end; shown++) {
    const item = articles[shown];
    const card = add(feed, "article");
    const meta = add(card, "div", "", "meta");
    add(meta, "strong", item.source);
    add(
      meta,
      "time",
      bn(item.date, { day: "numeric", month: "short", ...time }),
    ).dateTime = item.date;
    link(add(add(card, "h2"), "a", item.title), item);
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
  progress();
}
$("#more").onclick = () => {
  const start = shown;
  append();
  feed.children[start].querySelector("a").focus({ preventScroll: true });
};
function headline() {
  if (!articles.length) return;
  const item = articles[tick++ % Math.min(5, articles.length)];
  $("#ticker").textContent = item.title;
  link($("#ticker"), item);
}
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
};
setInterval(() => {
  if (
    !document.hidden &&
    !paused &&
    !$("#strip").matches(":hover") &&
    document.activeElement !== $("#ticker")
  )
    headline();
}, 7000);
function render(data) {
  stop();
  articles = data.items;
  tick = shown = 0;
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
      pubDate: item.pubDate.replace(" ", "T") + "Z",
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
    return request(prefix, url, signal);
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
  query = $("input").value.trim();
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
  const url = query
    ? "https://news.google.com/rss/search?q=" +
      encodeURIComponent(query) +
      "&hl=bn&gl=BD&ceid=BD:bn"
    : new URL(categoryUrls[category]).href;
  feed.setAttribute("aria-busy", "false");
  const key = "bdnp:v2:" + category;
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
  const saved = getSnapshot();
  if (!query && !force) {
    const data = fromSnapshot(await saved, category, "");
    if (active !== controller) return;
    if (data && (!articles.length || data.at > cache.at)) {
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
    const data = { items, at: Date.now() };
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
