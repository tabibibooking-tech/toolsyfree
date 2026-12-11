# SEO playbook: the weekly routine

**الخلاصة بالعربية:** أول خطوة مجانية وضرورية: تسجيل الموقع في Google Search Console وإرسال `sitemap.xml`. بعده أسبوعياً: مراجعة الاستعلامات التي ظهر لها الموقع في نتائج البحث، تحسين صفحة واحدة أو اثنتين في المراكز 8 إلى 20، نشر مقالين، وربط كل مقال بأداته. النجاح في الشهر الثالث: 100 إلى 300 ظهور أسبوعياً وأول نقرات من استعلامات غير اسم الموقع.

## Week 0: the one thing that must happen first

Search Console is the only free source of truth for what Google sees. Without it there is no measurement at all, and everything below is guessing.

1. Open Google Search Console, add the property `https://tabibibooking-tech.github.io/toolsyfree/` as a **URL prefix** property.
2. Verify it. GitHub Pages cannot serve custom headers, so use the **HTML file** method: download the verification file Google gives, commit it at the repo root, wait for Pages to deploy, then press verify.
3. Submit `https://tabibibooking-tech.github.io/toolsyfree/sitemap.xml` under Sitemaps.
4. Repeat at Bing Webmaster Tools (free, and it can import from Search Console in one click).

Nothing else in this document works until step 1 is done.

## Every week, 30 to 45 minutes

**1. Read the numbers (5 min).** In Search Console → Performance, last 7 days, compare to the previous 7:
- impressions, clicks, average position, CTR;
- the Queries table sorted by impressions: any query in position 8–20 is a page worth improving this week;
- pages with impressions but almost no clicks: the title and description do not match what people want.

**2. Check indexing (5 min).** Pages report: are the new URLs indexed? Anything marked "Crawled – currently not indexed" or "Duplicate, Google chose a different canonical" gets fixed this week, not next. Use URL Inspection on one new page per week.

**3. Improve one page (15 min).** Pick the best query from step 1 and make the page answer it better: add a short section that answers the question in the words people used, add the missing example, add one internal link from the home page or a guide. Do not rewrite the whole page; add what is missing.

**4. Publish two articles (part of the week).** Two per week, Tuesday and Friday, from `docs/editorial-calendar.md`. Each one links to its tool and to one other article.

**5. One distribution action.** Post one thing where Arabic speakers actually ask questions: a Facebook group, an X post, a Telegram channel, a WhatsApp group of colleagues. One place, one post, measured in the hit counter's referrer list. Not a mass post.

**6. Look at the referrer counter (2 min).** `assets/hits.js` records the page and the referring site. Check which channel actually sent people. Do more of that one.

## Every month

- **Prune.** Any page with zero impressions after eight weeks either gets a rewrite or gets merged into a page that works. Do not leave dead weight.
- **Refresh the three best pages.** Add a section, fix a stale number, improve the title. Old pages that earn impressions respond to small edits.
- **Core Web Vitals.** PageSpeed Insights (free) on the home page and one tool page. The site is static and small, so the only usual problem is an unoptimised `og-image.png`.
- **Broken links.** `sitemap.xml` and internal links: one broken internal link per month is normal and cheap to fix.
- **Title check.** Every page's `<title>` should read like something a person would click, and be under about 60 characters where possible.

## What counts as success, at this size

Honest numbers for a GitHub Pages subdomain with no backlinks and no domain of its own. Adjust as data arrives, but do not plan on more.

| When | Indexed pages | Impressions/week | Clicks/week | Also |
|---|---|---|---|---|
| Month 1 | 41 URLs indexed | 0–50 | 0 | All pages indexed, first Arabic queries appear |
| Month 2 | stable | 50–150 | 0–5 | At least 10 Arabic queries with impressions |
| Month 3 | + new articles | 100–300 | 5–15 | One article ranking in the top 20 |
| Month 6 | + 40 articles | 500–1,500 | 20–50 | Two or three pages carrying most of the traffic |

The first real win is not a ranking: it is the first click from a query that is not the site's own name. That tells you the pages are being read, not just listed.

What is **not** a realistic goal in year one: ranking for "compress image" or "merge pdf" in English. Those are contested by sites with thousands of backlinks. Arabic long-tail queries ("تحويل صورة الهوية إلى 200 كيلوبايت") are where a small site can win.

## Never do

- Keyword stuffing, or a page per city to catch "in Cairo" searches. Google's spam policy names doorway pages for exactly this.
- Machine-translated language versions at scale (see `docs/i18n-strategy.md`).
- Buying links, or swapping links for ranking.
- Publishing an article that only repeats what the tool page already says. If it adds nothing, it will not rank and it dilutes the site.

## The five numbers worth writing down each week

Keep them in a plain note. One line per week:

`date | indexed | impressions | clicks | best query + position`

Four weeks of that is enough to see whether the articles or the tool pages are doing the work, which decides where the next month goes.
