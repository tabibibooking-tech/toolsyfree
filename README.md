# ToolsyFree — corrected site (drop-in replacement)

This folder is the fixed version of the ToolsyFree site. It keeps the same design, colours and Arabic copy, fixes the bugs, and gives every tool its own page and its own URL.

Nothing here was pushed to your repository. Copy the files in and commit when you are ready.

---

## English

### What was broken and what changed

1. **The whole page script was dead.** The served `index.html` had a literal `\n` (backslash + n) inside the JavaScript on the last line, so the browser failed to parse the entire `<script>` block. That killed all six tools, the search box, the share buttons and the footer year. In this version the JavaScript lives in real `.js` files, so that class of error cannot come back.
2. **Image compression turned transparent PNGs black and never resized.** The old code drew the image straight onto a canvas and exported JPEG, which fills transparent areas with black. Now:
   - transparency is kept when you export PNG or WebP;
   - when you export JPG the image is composited on **white** first, never black;
   - there is a real resize (max width / max height);
   - there is a **target file size** mode in kilobytes (quality is searched automatically, and if quality alone cannot reach the target the image is scaled down and the result says so);
   - photos taken on a phone are rotated correctly (EXIF orientation is respected);
   - the tool never hands back a file bigger than the original.
3. **QR and merge-PDF failed on the first click** because their libraries were downloaded after the click. Both libraries are now bundled inside the site and loaded with the page, so the tools are ready before the click. The QR code is also generated as you type.
4. **No favicon, weak page metadata.** Added `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, and a unique Arabic `<title>`, description, canonical URL, Open Graph tags and structured data on every page.
5. **Growth fix: one URL per tool.** The six tools were six buttons on one URL. Each now has its own page with its own Arabic heading, its own description, how-to steps, FAQ and links to the other tools:
   - `/tools/compress-image.html` — ضغط الصور
   - `/tools/word-counter.html` — عداد الكلمات
   - `/tools/percentage.html` — حاسبة النسبة المئوية
   - `/tools/age-calculator.html` — حاسبة العمر
   - `/tools/qr-code.html` — مولد QR Code
   - `/tools/merge-pdf.html` — دمج ملفات PDF

Two extra fixes that matter for an Arabic audience: the QR encoder now writes real UTF-8, so Arabic text scans correctly (the old library wrote raw char codes and Arabic came out garbled), and the percentage calculator accepts Arabic-Indic digits (٠١٢٣).

### Files: which replaces which

| File in this folder | Put it at | Replaces |
|---|---|---|
| `index.html` | repo root | the old `index.html` |
| `about.html` | repo root | the old `about.html` |
| `privacy.html` | repo root | the old `privacy.html` |
| `guides.html` | repo root | the old `guides.html` |
| `404.html` | repo root | new (GitHub Pages shows it for missing pages) |
| `robots.txt` | repo root | the old `robots.txt` |
| `sitemap.xml` | repo root | the old `sitemap.xml` |
| `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` | repo root | new |
| `assets/` (style, scripts, `assets/vendor/` libraries, `assets/tools/` per-tool scripts) | repo root, new folder | new |
| `tools/` (the six tool pages) | repo root, new folder | new |

The old site was one self-contained `index.html`; this version moves the shared CSS and JavaScript into `assets/`. That is the only structural change, and it is what makes six pages possible without copying the same code six times.

### How to publish on GitHub Pages

1. Open the repository `tabibibooking-tech/toolsyfree`.
2. Upload/replace the files so the repository root contains `index.html`, `about.html`, `privacy.html`, `guides.html`, `404.html`, `robots.txt`, `sitemap.xml`, the three icon files, plus the folders `assets/` and `tools/`.
3. Commit to `main`. Pages rebuilds by itself (Settings → Pages → Deploy from branch → `main` / `/ (root)`).
4. After it deploys, open the site and hard-refresh once (`Ctrl+F5`, or clear the site data on mobile) because browsers cache the old page for up to 10 minutes.
5. In Google Search Console, submit `https://tabibibooking-tech.github.io/toolsyfree/sitemap.xml` so the six new URLs get crawled.

If the site ever moves to its own domain, update the `<link rel="canonical">` and `og:url` values in the HTML files and the URLs in `sitemap.xml` and `robots.txt`. Internal links are relative, so they keep working.

### Test locally before uploading

From this folder run:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` directly as a file also works.

### What was tested here

Every page was loaded in a real Chrome and checked: console clean (no errors, no warnings, no failed requests), Arabic `lang`/`dir`, title, description, favicon, footer year, no horizontal overflow at 390 px wide.

Each tool was clicked through end to end:

- **Image compression** — transparent PNG stays transparent (alpha kept, verified pixel by pixel); the same image exported as JPG gets a white background, not black; a 3000×2000 photo resized to 800 px wide came out 800×533; target-size mode hit 59 KB when asked for 60 KB; a real download was clicked and saved.
- **QR** — the Arabic code was decoded back from the generated image and returned the exact input text; PNG and SVG both download; text that is too long shows a clear message instead of breaking.
- **Merge PDF** — 1-page + 3-page PDFs produced a 4-page file with the right page order; reordering the files changed the page order in the output; a broken PDF is reported by name instead of failing silently.
- **Word counter, percentage, age** — checked against known answers (20% of 1500 = 300; 30 of 200 = 15%; 200→250 = +25%; born 2006-04-06, age on 2026-12-10 = 20 years, 8 months, 4 days).
- **Links** — every internal link returns 200; `favicon.*`, `robots.txt`, `sitemap.xml` all load.

Not tested: Safari and Firefox (only Chrome was available here), and printing from a real printer. The QR SVG is the print-safe file for that.

---

## بالعربي

### إيه اللي كان بايظ وإيه اللي اتغير

1. **سكريبت الصفحة كله كان واقف.** في `index.html` المنشور كان فيه `\n` مكتوب حرفياً (شرطة مايلة ونون) جوه الجافاسكريبت، فالمتصفح كان بيفشل في قراءة السكريبت كله. النتيجة إن الأدوات الستة وبحث الصفحة وأزرار المشاركة وسنة الفوتر كلهم مش شغالين. في النسخة دي الكود بقى في ملفات `.js` حقيقية، فالغلط ده مش هيتكرر.
2. **ضغط الصور كان بيحوّل الشفافية لأسود ومش بيصغّر الأبعاد.** دلوقتي:
   - الشفافية بتفضل موجودة لو اخترت PNG أو WebP؛
   - لو اخترت JPG الصورة بتتركب على خلفية **بيضاء** مش سوداء؛
   - فيه تصغير حقيقي للأبعاد (أقصى عرض / أقصى ارتفاع)؛
   - فيه خيار **حجم مستهدف بالكيلوبايت**، والأداة بتدوّر على الجودة لوحدها، ولو مش كفاية بتصغّر الأبعاد وتقولك إنها عملت كده؛
   - الصور المقلوبة من الموبايل بتظهر في اتجاهها الصح؛
   - الأداة مش بتديك ملف أكبر من الأصلي.
3. **QR ودمج PDF كانوا بيفشلوا في أول ضغطة** لأن المكتبات كانت بتتحمل بعد الضغط. المكتبات بقت جوه الموقع وبتتحمل مع الصفحة، فالادوات جاهزة قبل ما تضغط. وكمان رمز QR بيتولد وإنت بتكتب.
4. **مفيش فافيكون ووصف الصفحات ضعيف.** اتضاف `favicon.ico` و`favicon.svg` و`apple-touch-icon.png`، وكل صفحة بقى ليها عنوان ووصف عربي خاص بيها، مع canonical وOpen Graph وبيانات منظمة.
5. **التطوير الأهم: صفحة مستقلة لكل أداة.** الأدوات الستة كانوا أزرار في صفحة واحدة. دلوقتي كل أداة ليها رابط خاص وheading ووصف وخطوات وFAQ ولينكات لباقي الأدوات.

حاجتين مهمين للجمهور العربي: مولد QR بقى بيكتب UTF-8 صح، فالنص العربي بيتقرأ صح لما تمسحه بالكاميرا (المكتبة القديمة كانت بتطلع عربي مشوّه)؛ وحاسبة النسبة المئوية بتقبل الأرقام العربية ٠١٢٣.

### الملفات: إيه اللي بيحل محل إيه

- `index.html`, `about.html`, `privacy.html`, `guides.html`, `robots.txt`, `sitemap.xml` → تحل محل نفس الملفات القديمة في جذر الريبو.
- `404.html` + `favicon.ico` + `favicon.svg` + `apple-touch-icon.png` → ملفات جديدة في الجذر.
- مجلد `assets/` (التصميم والسكريبتات ومكتبات QR وPDF) → مجلد جديد في الجذر.
- مجلد `tools/` (صفحات الأدوات الستة) → مجلد جديد في الجذر.

الموقع القديم كان ملف `index.html` واحد فيه كل حاجة. النسخة دي نقلت التصميم والكود المشترك لمجلد `assets/`، وده التغيير الوحيد في الشكل، وهو اللي بيخلي ست صفحات ممكنة من غير تكرار الكود ست مرات.

### النشر على GitHub Pages

1. افتح ريبو `tabibibooking-tech/toolsyfree`.
2. ارفع الملفات بحيث يكون في جذر الريبو: `index.html` و`about.html` و`privacy.html` و`guides.html` و`404.html` و`robots.txt` و`sitemap.xml` وملفات الأيقونات الثلاثة، ومجلدي `assets/` و`tools/`.
3. اعمل commit على `main`. الصفحات هتتبني لوحدها.
4. بعد النشر افتح الموقع واعمل تحديث قوي مرة واحدة (`Ctrl+F5`، أو امسح بيانات الموقع على الموبايل) لأن المتصفح بيحتفظ بالصفحة القديمة لحد ١٠ دقايق.
5. في Google Search Console قدّم `https://tabibibooking-tech.github.io/toolsyfree/sitemap.xml` عشان الروابط الجديدة تتشاف.

لو الموقع اتنقل لدومين خاص، غيّر `canonical` و`og:url` في صفحات HTML، والروابط في `sitemap.xml` و`robots.txt`. اللينكات الداخلية كلها نسبية فهتفضل شغالة.

### التجربة قبل الرفع

من جوه المجلد:

```
python3 -m http.server 8000
```

وبعدها افتح `http://localhost:8000/`. فتح `index.html` مباشرة كملف بيشتغل كمان.

### اللي اتجرب فعلاً

كل صفحة اتفتحت في Chrome حقيقي واتأكدنا إن الكونسول نضيف (مفيش أخطاء ولا تحذيرات ولا طلبات فاشلة)، واللغة والاتجاه عربي، والعنوان والوصف والفافيكون وسنة الفوتر موجودين، ومفيش سكرول أفقي على عرض ٣٩٠ بكسل.

وكل أداة اتجربت من الأول للآخر:

- **ضغط الصور**: صورة PNG شفافة فضلت شفافة (اتأكدنا بيكسل بيكسل)؛ نفس الصورة بصيغة JPG طلعت بخلفية بيضا مش سودا؛ صورة ٣٠٠٠×٢٠٠٠ اتصغرت لـ ٨٠٠×٥٣٣؛ وضع الحجم المستهدف جاب ٥٩ كيلوبايت لما طلبنا ٦٠؛ والتنزيل نفسه اتضغط واتحفظ.
- **QR**: الرمز العربي اتفك تاني من الصورة ورجّع نفس النص بالحرف؛ PNG وSVG بينزلوا؛ والنص الطويل بيطلع رسالة واضحة بدل ما الصفحة تتكسر.
- **دمج PDF**: ملف صفحة + ملف ٣ صفحات طلعوا ملف ٤ صفحات بترتيب صح؛ ولما غيّرنا ترتيب الملفات الترتيب اتغير في الناتج؛ والملف التالف بيتم الإبلاغ عنه باسمه.
- **عداد الكلمات والنسبة والعمر**: النتايج اتطابقت مع إجابات معروفة.
- **اللينكات**: كل اللينكات الداخلية بترجع 200، و`favicon` و`robots.txt` و`sitemap.xml` شغالين.

اللي ماتجربش: سفاري وفايرفوكس (كان متاح Chrome بس)، والطباعة على طابعة حقيقية. للطباعة استخدم ملف SVG.
