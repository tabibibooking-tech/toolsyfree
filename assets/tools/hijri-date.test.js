/* اختبارات محوّل التاريخ الهجري — تشغيل: node assets/tools/hijri-date.test.js */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'hijri-date.js'), 'utf8');
global.window = {};
global.document = { getElementById: () => null };
eval(src);
const H = window.TGHijri;

let pass = 0, fail = 0;
function chk(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + ' -> ' + JSON.stringify(got) + ' (want ' + JSON.stringify(want) + ')');
  ok ? pass++ : fail++;
}

// تواريخ معروفة: غرة رمضان 1445 و1446 مطابقة للتقويم الرسمي
chk('11 Mar 2024', [H.gregorianToHijri(2024, 3, 11).hy, H.gregorianToHijri(2024, 3, 11).hm, H.gregorianToHijri(2024, 3, 11).hd], [1445, 9, 1]);
chk('1 Mar 2025', [H.gregorianToHijri(2025, 3, 1).hy, H.gregorianToHijri(2025, 3, 1).hm, H.gregorianToHijri(2025, 3, 1).hd], [1446, 9, 1]);
chk('18 Feb 2026', [H.gregorianToHijri(2026, 2, 18).hy, H.gregorianToHijri(2026, 2, 18).hm, H.gregorianToHijri(2026, 2, 18).hd], [1447, 9, 1]);

// الرجوع في الاتجاه المعاكس
chk('1445-9-1 back', (() => { const g = H.hijriToGregorian(1445, 9, 1); return [g.y, g.m, g.d]; })(), [2024, 3, 11]);
chk('1446-9-1 back', (() => { const g = H.hijriToGregorian(1446, 9, 1); return [g.y, g.m, g.d]; })(), [2025, 3, 1]);
chk('1447-9-1 back', (() => { const g = H.hijriToGregorian(1447, 9, 1); return [g.y, g.m, g.d]; })(), [2026, 2, 18]);

// الدوران الكامل: أي تاريخ ميلادي يرجع لنفسه
let roundTripOk = 0, roundTripBad = 0;
for (let y = 1950; y <= 2050; y += 7) {
  for (let m = 1; m <= 12; m += 3) {
    for (const d of [1, 15, 28]) {
      const h = H.gregorianToHijri(y, m, d);
      const g = H.hijriToGregorian(h.hy, h.hm, h.hd);
      if (g.y === y && g.m === m && g.d === d) roundTripOk++; else { roundTripBad++; if (roundTripBad < 4) console.log('  round trip broke at', y, m, d, '->', h, '->', g); }
    }
  }
}
chk('round trip failures', roundTripBad, 0);

// طول الشهور: 29 أو 30 فقط، ومجموع السنة 354 أو 355
const lens = Array.from({ length: 12 }, (_, i) => H.islamicMonthLength(1447, i + 1));
chk('1447 month lengths valid', lens.every(l => l === 29 || l === 30), true);
chk('1447 year length', lens.reduce((a, b) => a + b, 0), H.isIslamicLeap(1447) ? 355 : 354);
chk('1447 is leap', H.isIslamicLeap(1447), true);
chk('1448 not leap', H.isIslamicLeap(1448), false);

// السنة الكبيسة هي (11y+14) mod 30 < 11
chk('leap rule 1450', H.isIslamicLeap(1450), ((11 * 1450 + 14) % 30) < 11);

// يوم الأسبوع: 11 مارس 2024 كان الاثنين (1)
chk('weekday 2024-03-11', H.gregorianToHijri(2024, 3, 11).weekday, 1);
chk('weekday 2026-12-29', H.gregorianToHijri(2026, 12, 29).weekday, 2);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
