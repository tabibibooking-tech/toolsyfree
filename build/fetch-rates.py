#!/usr/bin/env python3
"""Refresh the gold and currency snapshot the site reads.

Writes data/rates.json. The pages never call a provider themselves: they read this
file, so a thousand visitors cost the providers nothing. Run by the GitHub Action
in .github/workflows/rates.yml, and safe to run by hand.

Sources, all keyless:
  gold       xaus.com/api/v1/spot?currency=EGP&unit=gram   (fallback api.gold-api.com)
  currencies open.er-api.com/v6/latest/USD                 (fallback fawazahmed0)
"""
import json
import pathlib
import sys
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "rates.json"
PAIRS = ["USD", "EUR", "GBP", "SAR", "AED", "KWD"]
TIMEOUT = 25


def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "ToolsyFree rates bot"})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return json.loads(r.read().decode("utf-8"))


def fetch_fx():
    try:
        d = get_json("https://open.er-api.com/v6/latest/USD")
        rates = d["rates"]
        egp = float(rates["EGP"])
        per_unit = {c: egp / float(rates[c]) for c in PAIRS if c in rates}
        return {
            "source": "open.er-api.com",
            "credit": "Rates By exchangerate-api.com",
            "as_of": d.get("time_last_update_utc"),
            "usd_egp": egp,
            "egp_per_unit": per_unit,
        }
    except Exception as e:
        print(f"er-api failed ({e}); trying fawazahmed0", file=sys.stderr)
    d = get_json("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json")
    u = d["usd"]
    egp = float(u["egp"])
    per_unit = {c: egp / float(u[c.lower()]) for c in PAIRS if c.lower() in u}
    return {
        "source": "fawazahmed0 currency-api",
        "credit": "",
        "as_of": d.get("date"),
        "usd_egp": egp,
        "egp_per_unit": per_unit,
    }


def fetch_gold(fx):
    try:
        d = get_json("https://xaus.com/api/v1/spot?currency=EGP&unit=gram")
        per_gram = float(d["xau"]["price"])
        oz = float(d["spot_usd_oz"])
        return {
            "source": "xaus.com",
            "as_of": None,
            "usd_per_oz": oz,
            "egp_per_gram_24": per_gram,
            "usd_egp": (per_gram / (oz / 31.1034768)) if oz else fx["usd_egp"],
        }
    except Exception as e:
        print(f"xaus failed ({e}); trying api.gold-api.com", file=sys.stderr)
    d = get_json("https://api.gold-api.com/price/XAU")
    oz = float(d["price"])
    per_gram_usd = oz / 31.1034768
    return {
        "source": "api.gold-api.com",
        "as_of": d.get("updatedAt"),
        "usd_per_oz": oz,
        "egp_per_gram_24": per_gram_usd * fx["usd_egp"],
        "usd_egp": fx["usd_egp"],
    }


def main():
    fx = fetch_fx()
    gold = fetch_gold(fx)
    if not gold["egp_per_gram_24"] or gold["egp_per_gram_24"] <= 0:
        sys.exit("no usable gold price; leaving the old snapshot in place")
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    out = {
        "generated_at": now,
        "gold": {
            "source": gold["source"],
            "source_time": gold["as_of"],
            "usd_per_oz": round(gold["usd_per_oz"], 2),
            "egp_per_gram_24": round(gold["egp_per_gram_24"], 2),
            "usd_egp": round(gold["usd_egp"], 4),
        },
        "fx": {
            "source": fx["source"],
            "credit": fx["credit"],
            "as_of": fx["as_of"],
            "usd_egp": round(fx["usd_egp"], 4),
            "egp_per_unit": {k: round(v, 4) for k, v in fx["egp_per_unit"].items()},
        },
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{now} gold 24k {out['gold']['egp_per_gram_24']} EGP/g "
          f"(spot ${out['gold']['usd_per_oz']}/oz), USD {out['fx']['egp_per_unit'].get('USD')} EGP")


if __name__ == "__main__":
    main()
