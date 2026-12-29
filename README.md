<div align="center">
  <img src="mark.svg" width="72" alt="">
  <h1>বিডি নিউজ প্রো</h1>
  <p>বাংলাদেশ ও বিশ্বের বাংলা শিরোনাম এক জায়গায়।</p>
  <p><a href="https://ihshamim.github.io/bdnewspro/"><strong>সংবাদ পড়ুন</strong></a> · <a href="https://github.com/ihshamim/bdnewspro/issues">সমস্যা জানান</a></p>
</div>

## ব্যবহার

১৫টি বিভাগ থেকে খবর বাছুন বা বাংলা শব্দ দিয়ে খুঁজুন। শিরোনামে চাপলে মূল প্রকাশকের খবর নতুন ট্যাবে খুলবে।

| সুবিধা | যেভাবে ব্যবহার করবেন |
| --- | --- |
| বিভাগ | ছোট স্ক্রিনে তালিকা সোয়াইপ করুন বা মেনু খুলুন |
| শিরোনাম | স্পিকার দিয়ে শুনুন। আবার চাপলে থামবে |
| শেয়ার | সরাসরি শেয়ার করুন বা লিংক কপি করুন |
| থিম | সূর্য বা চাঁদ আইকনে চাপুন। পছন্দ এই ব্রাউজারে থাকবে |
| আপডেট | সময়ের পাশের রিফ্রেশ বাটনে চাপুন |

বাংলা কণ্ঠ ও সরাসরি শেয়ারের সুবিধা ডিভাইস এবং ব্রাউজারের ওপর নির্ভর করে।

## Local development

The site uses plain HTML, CSS and JavaScript. No build or API key is required.

```sh
git clone https://github.com/ihshamim/bdnewspro.git
cd bdnewspro
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). Internet access is required for new headlines.

| File | Purpose |
| --- | --- |
| index.html | Bengali page structure, search, metadata |
| style.css | Responsive layout, themes and reduced motion |
| app.js | Categories, RSS requests, caching and reader controls |
| mark.svg, globe.svg | Local brand and lead story artwork |

## Data and privacy

Google News RSS requests go through RSS2JSON, with CodeTabs and AllOrigins as staggered fallbacks. These third parties can receive search terms. Search results are not saved by the app. Category results are reused for five minutes and can be shown for up to 24 hours if a refresh fails. Times use Asia/Dhaka. Provider delays and rate limits can affect freshness.

Headlines belong to their publishers. Google News RSS identifies its feed for personal, non-commercial reading. Review source terms before republishing or commercial use.

## Verification

Check both themes at mobile and desktop widths, switch categories during loading, search in Bengali, open an article and test retry with the network disabled and restored.

Maintained by [IH Shamim](https://github.com/ihshamim).
