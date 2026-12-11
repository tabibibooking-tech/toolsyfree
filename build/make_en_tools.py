#!/usr/bin/env python3
"""Generate English copies of the six tool scripts from the Arabic originals.

The logic is copied byte for byte; only the user-visible strings change. Run this
again after editing any file in assets/tools/ so the two languages never drift:

    python3 build/make_en_tools.py
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "tools"
DST = SRC / "en"

# Longest source string first: short fragments such as " من " must not fire
# before the longer sentences that contain them.
EN = {
    "percentage.js": [
        ("اكتب النسبة والرقم لتظهر النتيجة.", "Type a percentage and a number to see the result."),
        ("اكتب الجزء والرقم الكلي (الرقم الكلي لا يكون صفراً).", "Type the part and the whole. The whole cannot be zero."),
        ("اكتب القيمة القديمة والجديدة (القديمة لا تكون صفراً).", "Type the old and the new value. The old value cannot be zero."),
        ("الباقي بعد الخصم", "Left after the discount"),
        ("نوع التغيير", "Type of change"),
        ("مقدار التغيير", "Amount of change"),
        ("الحساب", "Calculation"),
        ("بدون تغيير", "no change"),
        ("انخفاض", "decrease"),
        ("زيادة", "increase"),
    ],
    "word-counter.js": [
        ("الحروف (بدون مسافات)", "Characters (no spaces)"),
        ("الحروف (مع المسافات)", "Characters (with spaces)"),
        ("وقت القراءة التقريبي", "Approximate reading time"),
        ("الكلمات", "Words"),
        ("الفقرات", "Paragraphs"),
        ("الجمل", "Sentences"),
        ("الأسطر", "Lines"),
        (" دقيقة", " min"),
    ],
    "age-calculator.js": [
        ("إجمالي الشهور (تقديري)", "Total months (approx.)"),
        ("تاريخ الميلاد يجب أن يكون في الماضي.", "The date of birth has to be in the past."),
        ("اختر تاريخ ميلادك أولاً.", "Pick your date of birth first."),
        ("عيد الميلاد القادم", "Next birthday"),
        ("إجمالي الأسابيع", "Total weeks"),
        ("إجمالي الأيام", "Total days"),
        ("اليوم! كل سنة وإنت طيب", "Today. Happy birthday!"),
        (" سنة و", " years, "),
        (" شهر و", " months, "),
        (" يوم", " days"),
        ("بعد ", "in "),
    ],
    "qr-code.js": [
        ("تعذّر تحميل مكتبة إنشاء الرمز. أعد تحميل الصفحة وحاول مرة أخرى.", "The QR library did not load. Reload the page and try again."),
        ("النص طويل جداً ليدخل في رمز QR واحد. قصّره، أو اختر مستوى تصحيح أقل (L).", "The text is too long for one QR code. Shorten it, or choose a lower error-correction level (L)."),
        ("الرمز جاهز. اختبره بكاميرا الهاتف قبل الطباعة أو النشر.", "The code is ready. Test it with a phone camera before you print or publish it."),
        ("اكتب رابطاً أو نصاً أولاً ليظهر الرمز.", "Type a link or some text to see the code."),
        (" حرفاً • الإصدار: ", " characters • Version: "),
        (" • عدد الوحدات: ", " • Modules: "),
        (" • الصورة: ", " • Image: "),
        ("المحتوى: ", "Content: "),
        (" بكسل", " px"),
    ],
    "compress-image.js": [
        (" الملف الأصلي أصغر من النسخة المعاد ترميزها، لذلك تحصل عليه كما هو. جرّب WebP أو صغّر الأبعاد للحصول على حجم أصغر.", " The original file is smaller than the re-encoded copy, so you get it unchanged. Try WebP or smaller dimensions for a smaller file."),
        (" لم نصل إلى الحجم المستهدف؛ هذا أقرب حجم أمكن الوصول إليه بأبعاد ", " The target was not reached; this is the closest size, at "),
        (" جرّب صيغة JPG أو WebP للوصول إلى حجم أصغر بجودة أفضل.", " Try JPG or WebP for a smaller file with better quality."),
        (" لم يكن الوصول إلى الحجم المستهدف ممكناً بالجودة وحدها، فتم تصغير الأبعاد أيضاً.", " Quality alone could not reach the target, so the image was scaled down as well."),
        (" الشفافية تم تحويلها إلى خلفية بيضاء لأن JPEG لا يدعم الشفافية.", " Transparency became a white background because JPEG has no transparency."),
        ("صيغة PNG لا تستخدم الجودة؛ يتم الضغط بتصغير الأبعاد.", "PNG has no quality setting, so the file is compressed by shrinking it."),
        ("تعذّر الوصول إلى هذا الحجم. جرّب حجماً أكبر أو صيغة JPG.", "That size could not be reached. Try a larger target or JPG."),
        ("المتصفح لم يستطع إنشاء الصورة. جرّب صيغة أخرى.", "The browser could not produce the image. Try another format."),
        ("اكتب الحجم المطلوب بالكيلوبايت.", "Enter the target size in kilobytes."),
        ("تعذّر قراءة هذه الصورة. جرّب صورة أخرى.", "This image could not be read. Try another one."),
        ("حدث خطأ أثناء الضغط. جرّب صورة أخرى.", "Something went wrong while compressing. Try another image."),
        ("اختر ملف صورة (JPG أو PNG أو WebP).", "Choose an image file (JPG, PNG or WebP)."),
        ("تنزيل الصورة المضغوطة", "Download the compressed image"),
        ("جارٍ قراءة الصورة…", "Reading the image…"),
        ("جارٍ المعالجة…", "Working…"),
        ("الحجم الأصلي", "Original size"),
        ("الحجم الجديد", "New size"),
        ("الأبعاد", "Dimensions"),
        ("الصيغة", "Format"),
        (" كيلوبايت", " KB"),
        (" ميجابايت", " MB"),
        (" بايت", " bytes"),
        (" بكسل", " px"),
    ],
    "merge-pdf.js": [
        ("لم يتم اختيار ملفات بعد. اختر ملفين أو أكثر، أو صورة وملف PDF.", "No files chosen yet. Pick two or more files, or an image and a PDF."),
        ("لم يتم اختيار ملفات بعد. اختر ملفين أو أكثر.", "No files chosen yet. Pick two or more files."),
        ("أضف ملفاً واحداً آخر على الأقل ليتم الدمج.", "Add at least one more file to merge."),
        ("الترتيب الحالي: ", "Current order: "),
        (" ملفات. اضغط دمج وتنزيل.", " files. Press Merge and download."),
        ("تعذّر قراءة الملف \"", "The file \""),
        ("\". قد يكون محمياً بكلمة سر أو تالفاً. أخرجه من القائمة وحاول مرة أخرى.", "\" could not be read. It may be password-protected or damaged. Remove it from the list and try again."),
        ("تعذّر قراءة \"", "Could not read \""),
        ("\". صيغة HEIC لا يقرأها هذا المتصفح. حوّل الصورة إلى JPG من تطبيق الصور أو من إعدادات الكاميرا، ثم أعد المحاولة.", "\". This browser cannot read HEIC. Convert the photo to JPG in your photos app or camera settings, then try again."),
        ("تعذّر قراءة الصورة \"", "Could not read the image \""),
        ("\". جرّب صورة أخرى بصيغة JPG أو PNG.", "\". Try another image in JPG or PNG."),
        ("عدد الصفحات في الملف المدمج", "Pages in the merged file"),
        ("منها صفحات صور", "Of those, image pages"),
        ("تنزيل الملف المدمج", "Download the merged file"),
        ("تعذّر دمج الملفات. تأكد أنها ملفات PDF سليمة أو صور مدعومة.", "The files could not be merged. Check that they are valid PDFs or supported images."),
        ("أداة PDF لم تُحمّل. أعد تحميل الصفحة وحاول مرة أخرى.", "The PDF tool did not load. Reload the page and try again."),
        ("اختر ملفين على الأقل: PDF أو صور.", "Choose at least two files: PDFs or images."),
        (". الأنواع المدعومة: PDF، JPG، PNG، WebP، وHEIC إذا كان متصفحك يقرأه.", ". Supported types: PDF, JPG, PNG, WebP, and HEIC where your browser can read it."),
        ("لم نُضف: ", "Not added: "),
        ("? 'PDF' : 'صورة'", "? 'PDF' : 'image'"),
        ("حذف من القائمة", "Remove from the list"),
        ("حذف ", "Remove "),
        (" من القائمة", " from the list"),
        ("تحريك لأعلى", "Move up"),
        ("تحريك لأسفل", "Move down"),
        ("تحريك ", "Move "),
        (" لأعلى", " up"),
        (" لأسفل", " down"),
        ("جارٍ الدمج… (", "Merging… ("),
        ("جارٍ الدمج…", "Merging…"),
        (" من ", " of "),
        ("، ", ", "),
        (" كيلوبايت", " KB"),
        (" ميجابايت", " MB"),
        (" بايت", " bytes"),
    ],
}

ARABIC = re.compile(r"[\u0600-\u06FF]")
failed = False
for name, pairs in EN.items():
    text = (SRC / name).read_text(encoding="utf-8")
    for ar, en in pairs:
        if ar not in text:
            print(f"MISSING in {name}: {ar!r}")
            failed = True
        text = text.replace(ar, en)
    (DST / name).write_text(text, encoding="utf-8")
    left = [
        (i + 1, line.strip()[:90])
        for i, line in enumerate(text.splitlines())
        if ARABIC.search(line) and not line.strip().startswith(("*", "/*", "//"))
    ]
    print(f"{name}: {len(pairs)} strings, {len(left)} lines with Arabic left")
    for ln, snippet in left:
        print(f"   line {ln}: {snippet}")

if failed:
    sys.exit("some source strings were not found; nothing else was written")
print("done")
