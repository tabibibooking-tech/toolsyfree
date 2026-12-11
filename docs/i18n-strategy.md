# Languages: the honest plan

**الخلاصة بالعربية:** الموقع الآن بلغتين: العربية في الجذر، والإنجليزية كاملة في `/en/`. «كل اللغات» ليست هدفاً واقعياً: جوجل يعتبر الترجمة الآلية الجماعية محتوى مُولَّداً بلا قيمة، وكل أداة تتغير تحتاج إعادة ترجمة في كل لغة. السقف العملي 8 إلى 12 لغة مكتوبة بجودة أصلية. الترتيب المقترح بعد العربية والإنجليزية: الفارسية، الفرنسية، التركية، الأردية، الإندونيسية، الإسبانية.

## What exists now

| Language | Path | Pages | State |
|---|---|---|---|
| Arabic | `/` | 1 home, 6 tools, 6 guides, 8 articles, about, privacy | Native. This is where the traffic is. |
| English | `/en/` | 1 home, 6 tools, 6 guides, about, privacy | Written, not machine output. Tool UI strings are translated in the scripts, not just the page text. |

`en.html` now redirects to `/en/`. Every page carries a full hreflang cluster (ar, en, x-default → Arabic).

## Why "every language" is not the target

Two hard limits, both measurable, neither about effort alone:

1. **Google treats bulk machine translation as spam.** Its spam policy names this directly: scaled content abuse includes "scraping feeds... to generate many pages (including through automated transformations like synonymizing, translating, or other obfuscation techniques), where little value is provided to users" (developers.google.com/search/docs/essentials/spam-policies, updated 2026-11-23). Sixty machine-translated copies of the same six tools is the example, not the exception.
2. **Maintenance scales with languages, not with pages.** Change one result message in the image compressor and every language's script needs the same change. With sixty languages, the site is permanently out of sync, and stale translations are worse than missing ones.

A third reason is quieter: these tools are used in a local context. "Maximum 200 KB" on a government portal, the local name of a document, the way a school asks for a child's age. A translator who does not know the market writes words that do not match what people search for.

## What counts as a real page, not sludge

Every language must have, on every page:

- its own URL path (`/en/tools/compress-image.html`), never a query string or a cookie switch;
- a translated `<title>`, meta description, Open Graph tags and JSON-LD `inLanguage`;
- translated interface strings **including the messages the JavaScript writes** (result text, errors, units). A page in English that answers in Arabic is sludge even if the paragraphs are perfect;
- `lang` and `dir` on `<html>` — Arabic, Persian, Urdu and Hebrew are RTL, the rest are LTR;
- a full hreflang cluster pointing at every sibling, plus `x-default` to Arabic;
- in-language internal links: an English page links to English pages, not back into Arabic;
- numbers and dates in the reader's convention (Arabic-Indic digits where expected).

What it must not do: auto-redirect by IP or browser language (Googlebot cannot see the other versions, and a visitor cannot switch back), translate only the home page, or list a language in hreflang that has no page behind it.

## The tier plan

**Tier 1, shipped:** Arabic (root), English (`/en/`).

**Tier 2, next six, in this order.** Chosen on three things: size of the audience, how weak the local competition is, and whether the work already done carries over.

1. **Persian (fa)** — RTL, so the stylesheet and layout work as-is, and the big international tool sites serve it badly. Highest return per hour.
2. **French (fr)** — Morocco, Algeria and Tunisia search these tools in French, not Arabic. This is the Arabic site's second home market, not a foreign one.
3. **Turkish (tr)** — large phone-first audience, and the tools are exactly the ones people search for.
4. **Urdu (ur)** — RTL, large audience, very little well-made local competition.
5. **Indonesian (id)** — one of the largest phone-first markets in the world.
6. **Spanish (es)** — big, but crowded. Worth it only after the five above.

**Tier 3, only if Tier 2 shows traffic:** Portuguese (Brazil), Hindi, German, Russian, Malay, Hebrew. Ceiling of 14.

**The practical limit: 8 to 12 languages done properly.** Each one is about 8,000–10,000 words of real writing plus a translation pass on every tool change. Below 8, the marginal language still brings new readers. Above 12, maintenance eats the gains and thin pages start to look like the pattern Google penalises. Sixty is not a stretch target; it is a different, worse site.

## Adding the next language: the checklist

1. Copy `/en/` to `/<code>/`, then rewrite every string. Do not leave English paragraphs behind.
2. Add the language's strings to `build/make_en_tools.py` (or a sibling file) and generate `assets/tools/<code>/*.js`. The Arabic originals stay untouched, so the live tools cannot break.
3. Set `lang` and `dir` on `<html>` in every page. For RTL, nothing else is needed: the CSS uses logical properties.
4. Add the new language to every existing page's hreflang cluster, and add the existing languages to the new pages. A one-way cluster is ignored.
5. Add the URLs to `sitemap.xml`.
6. Add the language to the switcher in every header, in both directions.
7. Publish at least two articles in that language within the first month, or the section stops growing and starts ageing.

## Cost, honestly

- One full language pass: about 16 pages, roughly 8,000–10,000 words, plus the tool strings.
- Re-check after any tool change: the strings that changed, in every language.
- Articles: the Arabic stream is two a week. A language with no articles is a translated brochure; that is fine for a tool page and not enough to rank for a question.

## What to do with this

Ship Tier 2 in order, one language at a time, each finished before the next starts. Persian and French are the two that pay for themselves fastest. If a Tier 2 language has no impressions in Search Console after eight weeks, stop the series there and put the hours into articles instead.
