"""Collect public headline links for the reader. Keep the previous batch on partial outages."""
import concurrent.futures
import email.utils
import json
import pathlib
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

urls = dict(re.findall(r'(\w+):\s*"(https://news.google.com/rss[^"]+)"', pathlib.Path('app.js').read_text().split('const $')[0]))
assert len(urls) == 15
out = pathlib.Path('news.json')
news = json.loads(out.read_text()) if out.exists() else {}

def collect(key):
    url = urllib.parse.quote(urls[key], safe=':/?&=+')
    with urllib.request.urlopen(url, timeout=14) as response:
        xml = response.read(4000000)
    return parse(xml)

def parse(xml):
    rows = []
    for item in ET.fromstring(xml).findall('./channel/item'):
        row = {k: item.findtext(k) for k in ('title','link','pubDate','source')}
        if not row['title'] or not (row['link'] or '').startswith('https://news.google.com/'):
            continue
        try:
            row['pubDate'] = email.utils.parsedate_to_datetime(row['pubDate']).isoformat()
        except (TypeError, ValueError):
            continue
        rows.append(row)
        if len(rows) == 24:
            break
    if not rows:
        raise ValueError('Missing headlines')
    return dict(at=int(time.time()*1000), rows=rows)

def refresh():
    count = 0
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        tasks = {key:pool.submit(collect,key) for key in urls}
        for key, task in tasks.items():
            try:
                news[key] = task.result()
                count += 1
            except Exception as exc:
                print(f'::warning::{key}: {exc}')
    if not count:
        raise RuntimeError('No updates')
    out.write_text(json.dumps(news,ensure_ascii=False,separators=(',',':')))
    print(f'Updated {count} of {len(urls)} feeds')

if __name__ == '__main__':
    refresh()
