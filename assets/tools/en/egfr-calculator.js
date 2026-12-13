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
    if (egfr >= 90) return 'G1 — normal or high';
    if (egfr >= 60) return 'G2 — mildly reduced';
    if (egfr >= 45) return 'G3a — mild to moderate drop';
    if (egfr >= 30) return 'G3b — moderate to severe drop';
    if (egfr >= 15) return 'G4 — severely reduced';
    return 'G5 — kidney failure';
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
      out.textContent = 'Type the age and the creatinine.';
      return;
    }
    if (isNaN(age) || age < 18 || age > 120) {
      out.className = 'result err';
      out.textContent = 'The equation is for adults 18 and over. Check the age.';
      return;
    }
    if (isNaN(cr) || cr <= 0) {
      out.className = 'result err';
      out.textContent = 'Creatinine has to be a number above zero.';
      return;
    }
    var mgDl = unitEl.value === 'umol' ? cr / 88.4 : cr;
    var v = ckdEpi2021(sexEl.value, age, mgDl);
    if (v === null) { out.className = 'result err'; out.textContent = 'That could not be calculated with these numbers.'; return; }
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Estimated filtration rate</span></span>' +
      '<span class="big">' + fmt(v, 0) + ' mL/min/1.73m²</span>' +
      '<div class="kv"><span>Stage</span><b>' + stage(v) + '</b></div>' +
      '<div class="kv"><span>Creatinine used</span><b>' + fmt(mgDl, 2) + ' mg/dL</b></div>' +
      '<p class="note">' + 'Uses the CKD-EPI 2021 equation without a race factor, for adults only. ' +
      'The result is an estimate and needs a second test at least three months later before any diagnosis of chronic kidney disease. ' +
      'It does not apply to pregnancy, children, or unusual muscle mass.</p>';
  }
  [ageEl, crEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  [sexEl, unitEl].forEach(function (el) { el.addEventListener('change', run); });
  run();
})();
