/* حاسبة معدل الترشيح الكلوي التقديري — CKD-EPI 2021 */
(function () {
  'use strict';
  function num(v) {
    if (v === null || v === undefined) return NaN;
    var s = String(v).trim();
    if (!s) return NaN;
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
         .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
         .replace(/[\u066B]/g, '.').replace(/[,\u060C\u066C\s]/g, '');
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    var digits = d === undefined ? 0 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  // CKD-EPI 2021 (بدون عامل العرق):
  // 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^العمر × 1.012 للإناث
  function ckdEpi2021(sex, age, scrMgDl) {
    if (!isFinite(age) || age < 18 || age > 120) return null;
    if (!isFinite(scrMgDl) || scrMgDl <= 0) return null;
    var female = sex === 'female';
    var k = female ? 0.7 : 0.9;
    var a = female ? -0.241 : -0.302;
    var ratio = scrMgDl / k;
    var egfr = 142 * Math.pow(Math.min(ratio, 1), a) * Math.pow(Math.max(ratio, 1), -1.200) * Math.pow(0.9938, age);
    if (female) egfr *= 1.012;
    return egfr;
  }

  function stage(egfr) {
    if (egfr >= 90) return 'G1 — طبيعي أو مرتفع';
    if (egfr >= 60) return 'G2 — انخفاض بسيط';
    if (egfr >= 45) return 'G3a — انخفاض خفيف إلى متوسط';
    if (egfr >= 30) return 'G3b — انخفاض متوسط إلى شديد';
    if (egfr >= 15) return 'G4 — انخفاض شديد';
    return 'G5 — فشل كلوي';
  }

  if (typeof window !== 'undefined') window.TFEgfr = { compute: ckdEpi2021, stage: stage, num: num };

  var out = document.getElementById('egfrResult');
  if (!out) return;
  var sexEl = document.getElementById('egfrSex');
  var ageEl = document.getElementById('egfrAge');
  var crEl = document.getElementById('egfrCreatinine');
  var unitEl = document.getElementById('egfrUnit');

  function run() {
    var age = num(ageEl.value);
    var cr = num(crEl.value);
    if (!ageEl.value.trim() || !crEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'اكتب العمر والكرياتينين.';
      return;
    }
    if (isNaN(age) || age < 18 || age > 120) {
      out.className = 'result err';
      out.textContent = 'المعادلة للبالغين من 18 سنة. راجع العمر.';
      return;
    }
    if (isNaN(cr) || cr <= 0) {
      out.className = 'result err';
      out.textContent = 'الكرياتينين لازم يكون رقماً أكبر من صفر.';
      return;
    }
    var mgDl = unitEl.value === 'umol' ? cr / 88.4 : cr;
    var v = ckdEpi2021(sexEl.value, age, mgDl);
    if (v === null) { out.className = 'result err'; out.textContent = 'تعذّر الحساب بهذه الأرقام.'; return; }
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>معدل الترشيح التقديري</span></span>' +
      '<span class="big">' + fmt(v, 0) + ' mL/min/1.73m²</span>' +
      '<div class="kv"><span>المرحلة</span><b>' + stage(v) + '</b></div>' +
      '<div class="kv"><span>الكرياتينين المستخدم</span><b>' + fmt(mgDl, 2) + ' mg/dL</b></div>' +
      '<p class="note">' + 'بمعادلة CKD-EPI 2021 بدون عامل العرق، للبالغين فقط. ' +
      'النتيجة تقديرية، وتحتاج تأكيداً بتحليل ثانٍ بعد 3 شهور على الأقل قبل تشخيص مرض كلوي مزمن. ' +
      'لا تصلح للحوامل ولا للأطفال ولا لكتلة عضلية غير معتادة.</p>';
  }
  [ageEl, crEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  [sexEl, unitEl].forEach(function (el) { el.addEventListener('change', run); });
  run();
})();
