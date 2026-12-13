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
      out.textContent = 'Type the weight to see the amount.';
      return;
    }
    if (isNaN(w) || w <= 0) {
      out.className = 'result err';
      out.textContent = 'The weight has to be a number above zero.';
      return;
    }
    if (isNaN(ex) || ex < 0) {
      out.className = 'result err';
      out.textContent = 'Exercise minutes have to be a positive number, or empty.';
      return;
    }
    var r = computeWater(w, ex);
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Estimated daily water</span></span>' +
      '<span class="big">' + fmt(r.liters, 2) + ' L</span>' +
      '<div class="kv"><span>In glasses (250 ml)</span><b>' + fmt(r.glasses, 1) + ' glasses</b></div>' +
      '<div class="kv"><span>Baseline (35 ml × weight)</span><b>' + fmt(r.baseMl / 1000, 2) + ' L</b></div>' +
      (r.exerciseMl > 0 ? '<div class="kv"><span>Exercise addition</span><b>' + fmt(r.exerciseMl / 1000, 2) + ' L</b></div>' : '') +
      '<p class="note">' + 'The rule: 35 ml per kilogram, plus about 500 ml for each hour of exercise. ' +
      'Water in food and other drinks counts towards the total. ' +
      'People with kidney or heart conditions and pregnant women need medical advice, and the amount may be lower or higher.</p>';
  }
  [wEl, exEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
})();
