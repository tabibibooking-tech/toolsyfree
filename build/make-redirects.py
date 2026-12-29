#!/usr/bin/env python3
"""يولّد _redirects لـ Cloudflare Pages من sitemap.xml.

الموقع منشور تحت /toolsyfree/، فكل مسار قصير زي /tools/qr-code لازم يوصل
لمساره الكامل /toolsyfree/tools/qr-code. بنولّد قاعدة صريحة لكل صفحة،
بدون splat: القاعدة العامة اللي بتلتقط كل حاجة عملت لوب قبل كده.

التشغيل: python3 build/make-redirects.py
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITEMAP = ROOT / "sitemap.xml"
OUT = ROOT / "_redirects"
PREFIX = "/toolsyfree/"

HEADER = """# ملف تحويلات Cloudflare Pages — مولّد من sitemap.xml بواسطة build/make-redirects.py
# الموقع منشور داخل /toolsyfree/، وكل مسار قصير بيتحوّل لمساره الكامل بخطوة واحدة.
# ممنوع إضافة قاعدة splat هنا: قاعدة الالتقاط العام عملت لوب قبل كده.
"""


def main() -> int:
    xml = SITEMAP.read_text(encoding="utf-8")
    locs = re.findall(r"<loc>([^<]+)</loc>", xml)
    lines = [HEADER]
    lines.append(f"{'/':<44} {'/toolsyfree/':<44} 301")
    seen = set()
    for url in locs:
        path = url.split("toolsyfree.pages.dev", 1)[-1]
        if not path.startswith(PREFIX):
            continue
        short = "/" + path[len(PREFIX):]
        if short == "/":
            continue
        if short.endswith("/"):
            short = short.rstrip("/")
        if short in seen:
            continue
        seen.add(short)
        target = path.rstrip("/") if path.endswith("/") else path
        # المسار القصير نفسه، ونسخته بـ .html، ونسخته بشرطة أخيرة: كلها لخطوة واحدة
        variants = [short]
        if short.endswith(".html"):
            variants = [short, short[: -len(".html")]]
        else:
            variants = [short, short + ".html", short + "/"]
        for v in variants:
            lines.append(f"{v:<44} {target:<44} 301")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {OUT} with {len(lines) - 2} rules from {len(locs)} sitemap urls")
    return 0


if __name__ == "__main__":
    sys.exit(main())
