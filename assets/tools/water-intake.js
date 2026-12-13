/* حاسبة مياه الجسم اليومية — 35 مل لكل كيلوجرام كخط أساس */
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
    var digits = d === undefined ? 2 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  // 35 مل لكل كجم، مع إضافة 500 مل لكل ساعة تمرين
  function computeWater(weightKg, exerciseMinutes) {
    if (!isFinite(weightKg) || weightKg <= 0) return null;
    var mins = (exerciseMinutes === null || exerciseMinutes === undefined || exerciseMinutes === '') ? 0 : exerciseMinutes;
    if (!isFinite(mins) || mins < 0) return null;
    var baseMl = weightKg * 35;
    var exerciseMl = (mins / 60) * 500;
    var totalMl = baseMl + exerciseMl;
    return {
      baseMl: baseMl, exerciseMl: exerciseMl, totalMl: totalMl,
      liters: totalMl / 1000, glasses: totalMl / 250, cups: totalMl / 240
    };
  }

  if (typeof window !== 'undefined') window.TFWater = { compute: computeWater, num: num };

  var out = document.getElementById('waterResult');
  if (!out) return;
  var wEl = document.getElementById('waterWeight');
  var exEl = document.getElementById('waterExercise');

  function run() {
    var w = num(wEl.value);
    var ex = exEl.value.trim() === '' ? 0 : num(exEl.value);
    if (!wEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'اكتب الوزن لتظهر الكمية.';
      return;
    }
    if (isNaN(w) || w <= 0) {
      out.className = 'result err';
      out.textContent = 'الوزن لازم يكون رقماً أكبر من صفر.';
      return;
    }
    if (isNaN(ex) || ex < 0) {
      out.className = 'result err';
      out.textContent = 'دقائق التمرين لازم تكون رقماً موجباً أو فارغة.';
      return;
    }
    var r = computeWater(w, ex);
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>المياه اليومية التقديرية</span></span>' +
      '<span class="big">' + fmt(r.liters, 2) + ' لتر</span>' +
      '<div class="kv"><span>بالأكواب (250 مل)</span><b>' + fmt(r.glasses, 1) + ' كوب</b></div>' +
      '<div class="kv"><span>الأساس (35 مل × الوزن)</span><b>' + fmt(r.baseMl / 1000, 2) + ' لتر</b></div>' +
      (r.exerciseMl > 0 ? '<div class="kv"><span>إضافة التمرين</span><b>' + fmt(r.exerciseMl / 1000, 2) + ' لتر</b></div>' : '') +
      '<p class="note">' + 'القاعدة: 35 مل لكل كيلوجرام، ونحو 500 مل لكل ساعة تمرين. ' +
      'المياه من الطعام والمشروبات الأخرى تُحسب ضمن الإجمالي. ' +
      'مرضى الكلى والقلب والحوامل يحتاجون توصية من طبيبهم، وقد تكون الكمية أقل أو أكثر.</p>';
  }
  [wEl, exEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
})();
