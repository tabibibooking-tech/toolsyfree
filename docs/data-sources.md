# Currency, gold and football: what is actually free

**الخلاصة بالعربية:** العملات: نعم بشرط — مصدر مجاني بلا مفتاح (fawazahmed0 currency-api) لكن التحديث يومي فقط، والسعر الرسمي للدولار يختلف عن سعر السوق في مصر. الذهب: نعم للسعر العالمي (api.gold-api.com بلا مفتاح)، لا لسعر الذهب المحلي في مصر بعياراته. كرة القدم: نعم للنتائج والمواعيد بشرط، لا للنتائج المباشرة لحظة بلحظة، والمسابقة المصرية ليست في الطبقة المجانية.

Tested 2026-12-12 from a normal browser IP, no keys, no accounts. Every result below is what the service actually returned that day, not documentation.

## The architecture constraint that decides everything

The site is static HTML on GitHub Pages. Two consequences:

1. **An API key cannot be kept secret.** Anything in the page's JavaScript is public. So any provider that needs a key must be called from somewhere else.
2. **A per-visitor fetch spends a shared quota.** If every visitor's browser calls the provider with your key, a thousand visitors a day is a thousand requests against a free tier that allows 100.

The zero-spend pattern that solves both: a GitHub Actions cron job (free for public repositories) calls the API with the key stored as a repository secret, writes a small JSON file, and commits it. The site reads that JSON from its own origin. Refreshing hourly for prices and every 15–30 minutes for fixtures costs a few seconds of Actions time per run, and the page stays fast and keeps working if the provider goes down.

## 1. Currency — YES, with conditions

| Source | Key | Currencies | Update | Tested |
|---|---|---|---|---|
| `cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json` | none | ~200 + crypto | daily | returned `"date":"2026-12-10"` |
| `open.er-api.com/v6/latest/USD` | none | 166, incl. EGP | daily | EGP 54.2508, updated 2026-12-11 00:02 UTC |
| `api.frankfurter.dev/v1/latest` | none | ~30 (ECB) | daily | **no EGP**: asked for EGP and EUR, got only EUR |

- **Use:** the fawazahmed0 dataset served by jsDelivr. MIT licence, no key, no attribution requirement, CDN-fast, and it includes EGP and the Gulf currencies.
- **Fallback:** `open.er-api.com`. Free, no key, but its terms require attribution and say the data may be cached and used for conversion while it may not be re-distributed as a dataset. A converter with a visible credit is the intended use; publishing the raw table is not.
- **Limits that matter:** once a day, around 00:00 UTC. That is fine for a converter and wrong for anything claiming to be live. Frankfurter is useless here because the ECB does not publish EGP.
- **The Egypt problem, and it is the big one.** These are official bank rates. The rate Egyptians actually use for savings and imports differs, sometimes a lot. A page titled "سعر الدولار اليوم" showing the bank rate will look wrong to the reader and damage trust. Label it as the official rate, show the date, and say plainly that it is a reference, not a trading or street price.
- **Cost at scale:** zero. The only cost is the Actions run, seconds per hour.

## 2. Gold — YES for global spot, NO for the local karat price

| Source | Key | What it returns | Tested |
|---|---|---|---|
| `api.gold-api.com/price/XAU` | none | spot USD/oz, real time | `3731.42`, updated seconds before the call |
| `api.gold-api.com/symbols` | none | XAU, XAG, XPT, XPD, HG, BTC, ETH | listed |
| `data-asg.goldprice.org/dbXRates/USD` | none | — | **403 Forbidden** |
| `stooq.com/q/l/?s=xauusd&...csv` | none | — | error page, no CSV |

- **Use:** api.gold-api.com. Free, no key, CORS enabled, 6 requests per second, no documented daily cap. It is a small service, so mirror the numbers into the repo rather than calling it from the browser: the site keeps working if the service stops.
- **What can be built honestly:** global gold spot in USD, plus a per-gram figure in EGP computed from the official rate, with the calculation shown.
- **What cannot:** "سعر الذهب اليوم في مصر" with 21k and 24k prices. The local price is spot plus a local premium that moves on its own, driven by demand and by the parallel currency market. There is no free API for it. Scraping a local site is fragile, breaks without warning, and may breach that site's terms. Doing it properly needs a paid feed or a local partner.
- **Cost at scale:** zero, with the same Actions pattern.

## 3. Football — YES for results and fixtures, NO for live scores

| Source | Key | Free tier | Tested |
|---|---|---|---|
| football-data.org | yes (free) | 12 competitions, scores delayed, fixtures, tables, 10 calls/min, free forever | `/v4/competitions` is public (192 listed); per-competition data needs the token |
| openligadb.de | none | German leagues only | returned full 2026/27 Bundesliga data |
| api-football (api-sports.io) | yes (free) | 100 requests/day, all competitions | 403 without a key |
| TheSportsDB | yes | the old free key "3" is **permanently disabled**; new test key "123", premium for real use | message returned by the API |
| scorebat | none | video API **deprecated**, last update April 2026 | warning returned by the API |

- **Use:** football-data.org's free tier for the big European competitions, with the token in an Actions secret and a snapshot every 15–30 minutes. `openligadb` is a genuine no-key option if you want to start today with the Bundesliga only.
- **The gap that matters for this audience:** the free tier's 12 competitions are the top European ones. The Egyptian Premier League is not among them, and that is the league most readers of an Arabic site will look for. Publishing a football section without it answers a question nobody asked.
- **Live scores are out.** Delayed scores on the free tier, and true minute-by-minute data is a paid product on every provider tested. Do not promise "نتائج مباشرة".
- **Cost at scale:** zero on the free tier. The real risk is a provider changing its free limits; keep the last snapshot in the repo so the page degrades to "last updated" instead of breaking.

## Verdicts, one line each

- **Currency: yes, with conditions** — fawazahmed0 currency-api (no key, daily), cached by Actions, labelled as the official rate with its date. Not live, not the street rate.
- **Gold: yes for global spot, no for Egyptian karat prices** — api.gold-api.com (no key), converted at the official rate and labelled as spot. The local shop price needs a paid or scraped source, and I would not build on a scrape.
- **Football: yes for fixtures and results, no for live** — football-data.org free tier (token, 12 competitions, delayed) or openligadb for Germany only. Missing the Egyptian league is a real limitation, not a detail.

## If you build one, build this one first

Currency is the cheapest to ship and the least likely to mislead, provided the label says "official rate, updated daily". Gold is the most searched and the most likely to be wrong in a way readers notice. Football is the most work for the least return until the Egyptian league is available.
