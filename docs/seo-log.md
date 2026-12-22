# SEO log: one line per week

`docs/seo-playbook.md` asks for five numbers every week: indexed pages, impressions, clicks, and the best query with its position. Four weeks of that shows whether the articles or the tool pages are doing the work.

Search Console is **not verified yet**. Week 0 of the playbook needs the owner's Google account: add the URL-prefix property, drop Google's verification file at the repo root, then submit `sitemap.xml`. Until that exists there are no impressions or clicks to read, so the first rows below are honest about it instead of inventing numbers.

| Week | Date | Indexed | Impressions | Clicks | Best query + position | What changed that week |
|---|---|---|---|---|---|---|
| 1 | 2026-12-12 | unknown (no Search Console) | — | — | — | Two articles published in Arabic with English twins (5 new URLs, sitemap 41 → 46). 17 page titles cut to under 60 characters. English site given an articles hub and an Articles link in every nav and footer. |
| 2 | 2026-12-15 | unknown | — | — | — | Two articles in Arabic and English: a logo shrunk without losing transparency, and a PDF too big for email. Four new URLs, sitemap 82 to 86. |
| 3 | 2026-12-22 | property verified, 1 indexed page of 87 | — | — | — | Two articles in Arabic and English on merging scanned pages and on CV page order. Four new URLs, sitemap 87 to 91. customs-phone.html added to the sitemap. Search Console now shows the real bottleneck: Google cannot fetch /sitemap.xml on any of the three properties (Couldn't fetch since 15 Dec), so almost nothing is discovered. Requested a recrawl of the homepage, the only indexed page, to get the internal links followed. |

## What is measurable without Search Console

- **Sitemap URL count.** 91 after this week. Every URL resolves to a real file; the checker that verifies this lives in the weekly routine.
- **Live status.** Every page returns 200 on GitHub Pages.
- **Referrer counter.** `assets/hits.js` writes `slug__channel` keys to a free hit counter. It shows which channel sent a visitor, not how many people searched. Read it when a distribution post goes out.

## Referrer counter snapshot (2026-12-12, 01:32 EET)

`assets/hits.js` writes one key per page and channel to a free counter, so these are visits, not searches. "direct" means no referrer, or a referrer the script does not recognise. My own checks today are inside these numbers, so read them as a rough shape, not a measurement.

| Page | Channel | Visits |
|---|---|---|
| home | direct | 14 |
| tools/merge-pdf | direct | 7 |
| tools/percentage | direct | 3 |
| en/tools/compress-image | direct | 3 |
| articles | direct | 2 |
| tools/compress-image | internal | 1 |
| tools/qr-code | direct | 1 |

Two things this already says: every visit so far is direct or internal, so no search engine has sent anyone yet, and the merge-PDF page is the most opened tool page after the home page.

## Blocked on the owner

1. **Search Console numbers.** A Google verification file is now in the repo root (`googled190480f36fa1e9a.html`), so the property is probably verified, but the impressions and clicks can only be read by whoever holds the account. Bing Webmaster Tools imports the property in one click once that is done. Until the numbers are read, steps 1 to 3 of the playbook stay guesswork.
2. **A distribution post.** Playbook step 5 asks for one post a week where Arabic speakers ask questions. That is a public message in the owner's name, so it needs his words or his go-ahead before it goes out.
