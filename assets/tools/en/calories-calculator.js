/* حاسبة السعرات اليومية — Mifflin-St Jeor ثم Activity factor */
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

  // Mifflin-St Jeor: 10×الوزن + 6.25×الطول − 5×العمر + 5 (رجل) أو − 161 (امرأة)
  function bmr(sex, weightKg, heightCm, age) {
    if (!isFinite(weightKg) || weightKg <= 0) return null;
    if (!isFinite(heightCm) || heightCm <= 0) return null;
    if (!isFinite(age) || age <= 0 || age > 120) return null;
    var base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return sex === 'female' ? base - 161 : base + 5;
  }

  var FACTORS = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9 };

  function tdee(sex, weightKg, heightCm, age, activity) {
    var b = bmr(sex, weightKg, heightCm, age);
    if (b === null) return null;
    var f = FACTORS[activity] || FACTORS.sedentary;
    var total = b * f;
    return {
      bmr: b, factor: f, tdee: total,
      lose: total - 500, gain: total + 300,
      loseRange: [total - 250, total - 750]
    };
  }

  if (typeof window !== 'undefined') window.TFCalories = { bmr: bmr, tdee: tdee, factors: FACTORS, num: num };

  var out = document.getElementById('calResult');
  if (!out) return;
  var sexEl = document.getElementById('calSex');
  var ageEl = document.getElementById('calAge');
  var wEl = document.getElementById('calWeight');
  var hEl = document.getElementById('calHeight');
  var actEl = document.getElementById('calActivity');

  function run() {
    var sex = sexEl.value;
    var age = num(ageEl.value), w = num(wEl.value), h = num(hEl.value);
    if (!ageEl.value.trim() || !wEl.value.trim() || !hEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Type the age, weight and height to see the result.';
      return;
    }
    if (isNaN(age) || age <= 0 || age > 120 || isNaN(w) || w <= 0 || isNaN(h) || h <= 0) {
      out.className = 'result err';
      out.textContent = 'Check the numbers: age between 1 and 120, weight and height above zero.';
      return;
    }
    var r = tdee(sex, w, h, age, actEl.value);
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Daily calories to hold your weight</span></span>' +
      '<span class="big">' + fmt(r.tdee) + ' kcal</span>' +
      '<div class="kv"><span>Basal metabolic rate (BMR)</span><b>' + fmt(r.bmr) + ' kcal</b></div>' +
      '<div class="kv"><span>Activity factor</span><b>×' + fmt(r.factor, 3) + '</b></div>' +
      '<div class="kv"><span>To lose about half a kilo a week</span><b>' + fmt(r.loseRange[1]) + ' – ' + fmt(r.loseRange[0]) + '</b></div>' +
      '<div class="kv"><span>To gain weight</span><b>' + fmt(r.gain) + ' kcal</b></div>' +
      '<p class="note">' + 'Uses the Mifflin-St Jeor equation, the most accurate estimate for healthy adults. ' +
      'The numbers are estimates that move with muscle and real daily activity. Cutting far below your needs does more harm than good, ' +
      'and pregnant, breastfeeding and younger people need different sums.</p>';
  }
  [ageEl, wEl, hEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  [sexEl, actEl].forEach(function (el) { el.addEventListener('change', run); });
  run();
})();
