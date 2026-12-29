"""Collect public headline links for the reader. Keep the previous batch on partial outages."""
import concurrent.futures
import email.utils
import json
import pathlib
import re
import time
import datetime as dt
import urllib.error
import unicodedata
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

urls = dict(re.findall(r'(\w+):\s*"(https://news.google.com/rss[^"]+)"', pathlib.Path('app.js').read_text().split('const $')[0]))
assert len(urls) == 15
# Public editions only. User searches are never persisted by the workflow.
for locale in "en-US hi-IN ar-EG ur-PK es-ES fr-FR de-DE it-IT pt-BR ja-JP ko-KR zh-TW ru-RU tr-TR id-ID ta-IN th-TH".split():
    lang, region = locale.split("-")
    if lang == "zh":
        lang = locale
    urls["edition_"+locale] = f"https://news.google.com/rss?hl={lang}&gl={region}&ceid={region}:{lang}"
for topic in ("WORLD","BUSINESS","TECHNOLOGY","SPORTS","SCIENCE","HEALTH","ENTERTAINMENT"):
    urls["edition_"+topic] = f"https://news.google.com/rss/headlines/section/topic/{topic}?hl=en&gl=US&ceid=US:en"
out = pathlib.Path('news.json')
news = json.loads(out.read_text()) if out.exists() else {}

extra = {
    "nasa": ("https://www.nasa.gov/news-release/feed/", "NASA", "www.nasa.gov"),
    "jpl": ("https://www.jpl.nasa.gov/feeds/news/", "NASA JPL", "www.jpl.nasa.gov"),
}
urls.update({k: v[0] for k, v in extra.items()})
zone = dt.timezone(dt.timedelta(hours=6))
folder = pathlib.Path("feeds")


def write(target, value):
    target.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')))


def parse(xml, key='general'):
    rows = []
    label, host = extra[key][1:] if key in extra else (None, 'news.google.com')
    for item in ET.fromstring(xml).findall('./channel/item'):
        row = {k: item.findtext(k) for k in ('title', 'link', 'pubDate', 'source')}
        if not row['title'] or not row['link']:
            continue
        try:
            url = urllib.parse.urlsplit(row['link'])
            if url.scheme != 'https' or url.hostname != host:
                continue
            published = email.utils.parsedate_to_datetime(row['pubDate'])
            row['pubDate'] = published.astimezone(dt.timezone.utc).isoformat()
        except (TypeError, ValueError, OverflowError):
            continue
        if label:
            row['source'] = label
        rows.append(row)
    if not rows:
        raise ValueError('Missing headlines')
    return dict(at=int(time.time()*1000), rows=rows)


def collect(key):
    url = urllib.parse.quote(urls[key], safe=':/?&=+')
    with urllib.request.urlopen(url, timeout=9) as response:
        return parse(response.read(4000000), key)


def signature(row):
    text = row["title"].removesuffix(" - " + (row.get("source") or ""))
    return re.sub(r'[\s.,!?।:;“”"’‘-]+', '', unicodedata.normalize("NFKC", text).casefold())


def merge(rows):
    result = {}
    for row in rows:
        sig = signature(row)
        if not sig:
            continue
        if sig not in result:
            result[sig] = dict(row)
        elif row.get("tags"):
            existing = result[sig]
            existing["tags"] = sorted(set(existing.get("tags", [])) | set(row["tags"]))
    return list(result.values())


def export(ok):
    folder.mkdir(exist_ok=True)
    archive = folder / "archive"
    archive.mkdir(exist_ok=True)
    today = dt.datetime.now(zone).date()
    days = [(today - dt.timedelta(days=i)).isoformat() for i in range(7)]
    buckets = {day: [] for day in days}
    status = {}
    for key in urls:
        batch = news.get(key, {})
        rows = batch.get("rows", [])
        status[key] = dict(ok=key in ok, at=batch.get('at', 0), count=len(rows))
        tag = "science" if key in extra else key
        for row in rows:
            day = dt.datetime.fromisoformat(row["pubDate"]).astimezone(zone).date().isoformat()
            if day in buckets:
                buckets[day].append(dict(row, tags=[tag, 'edition_en-US'] if key in extra else [key]))
        if key.startswith("edition_") or key in extra or not rows:
            continue
        if key == 'science':
            rows = [*rows, *(r for k in extra for r in news.get(k, {}).get('rows', []))]
        write(folder / (key+'.json'), dict(at=batch['at'], rows=merge(rows)))
    for old in archive.glob('????-??-??.json'):
        if old.stem not in buckets:
            old.unlink()
    sizes = {}
    for day, rows in buckets.items():
        path = archive / (day+'.json')
        if path.exists():
            rows.extend(json.loads(path.read_text()))
        combined = sorted(merge(rows), key=lambda r: r['pubDate'], reverse=True)
        sizes[day] = len(combined)
        write(path, combined)
    write(folder/'status.json', dict(checked=int(time.time()*1000), days=sizes, feeds=status))
    print('Archive:', sizes)
    print('Unavailable this run:', sorted(set(urls)-ok))


def refresh():
    ok = set()
    pending = sorted(urls, key=lambda k: (k in news, news.get(k, {}).get('at', 0)))
    deadline = time.monotonic()+205
    for attempt in range(2):
        if not pending or time.monotonic()>deadline:
            break
        if attempt:
            time.sleep(12)
        retry = []
        with concurrent.futures.ThreadPoolExecutor(2) as pool:
            jobs = {key:pool.submit(collect,key) for key in pending}
            for key, job in jobs.items():
                try:
                    news[key] = job.result()
                    ok.add(key)
                except Exception as exc:
                    print(f'::warning::{key}: {exc}')
                    if isinstance(exc, urllib.error.HTTPError) and exc.code in (400,401,403,404,429):
                        continue
                    retry.append(key)
        pending = retry
    export(ok)
    write(out, news)
    print(f'Updated {len(ok)} of {len(urls)} feeds')
    if not ok:
        raise RuntimeError('All sources failed. Retained previous data.')


if __name__ == '__main__':
    refresh()
