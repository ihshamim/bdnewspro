<div align="center">
  <a href="https://ihshamim.github.io/bdnewspro/"><img src="share.png" width="100%" alt="বিডি নিউজ প্রো · বাংলাদেশ ও বিশ্বের খবর"></a>
  <p><a href="https://ihshamim.github.io/bdnewspro/"><strong>সংবাদ পড়ুন</strong></a> · <a href="https://github.com/ihshamim/bdnewspro/issues">সমস্যা জানান</a></p>
</div>

## ব্যবহার

১৫টি বিভাগ থেকে খবর বাছুন বা পছন্দের ভাষায় শিরোনাম খুঁজুন। শিরোনামে চাপলে মূল প্রকাশকের খবর নতুন ট্যাবে খুলবে।

| সুবিধা | যেভাবে ব্যবহার করবেন |
| --- | --- |
| বিভাগ | ছোট স্ক্রিনে তালিকা সোয়াইপ করুন বা মেনু খুলুন |
| শিরোনাম | স্পিকার দিয়ে শুনুন। আবার চাপলে থামবে |
| শেয়ার | সরাসরি শেয়ার করুন বা লিংক কপি করুন |
| থিম | সূর্য বা চাঁদ আইকনে চাপুন। পছন্দ এই ব্রাউজারে থাকবে |
| সার্চ | Dhaka, ঢাকা বা khela লিখে দেখুন। তারিখ, ভাষা ও বিভাগ বেছে ফল ছোট করুন |
| আর্কাইভ | সাম্প্রতিক মেনু থেকে গত ৭ দিন বা নির্দিষ্ট তারিখ বাছুন |
| পড়ার তালিকা | কার্ডের বুকমার্কে চাপুন। উপরের বুকমার্ক বোতামে তালিকা খুলুন |
| উৎসের অবস্থা | সর্বশেষ সংবাদ অংশের নিচে সফল ও বিলম্বিত ফিড দেখুন |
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
| [mark.svg](mark.svg) | Scalable BD News Pro logo and favicon |
| [share.png](share.png) | Website and repository social preview |
| [icon-192.png](icon-192.png), [icon-512.png](icon-512.png), site.webmanifest | Home screen icons and web app settings |
| globe.svg | Featured story background |

## Data and privacy

The scheduled GitHub Actions workflow runs at minutes 17 and 47 of each hour. It reads Google News editions and NASA and JPL feeds. Delays and provider rate limits are possible. The news-cache branch contains section files, a status report and seven publication dates in Asia/Dhaka. Failed feeds retain their last successful data. A transient error gets one retry. Rate-limited sources wait until the next run. Archive files expire from the active index, while earlier commits remain in Git history.

Search indexes available headline text in the browser. It supports common Banglish aliases and approximate spellings. Unfiltered searches with no local match can send the query to RSS2JSON, CodeTabs and AllOrigins. Category and date filters use the local index. Article bodies are not indexed. The last ten searches, saved links, preferences and recent category results stay in local browser storage. To clear recent searches, focus the empty search box and choose ইতিহাস মুছুন.

Headlines belong to their publishers. Google News RSS identifies its feed for personal, non-commercial reading. Review source terms before republishing or commercial use.

## Verification

Check both themes at mobile and desktop widths, switch categories during loading, search in Bengali, open an article and test retry with the network disabled and restored.

Maintained by [IH Shamim](https://github.com/ihshamim).
