/* حاسبة كتلة الجسم BMI — منظمة الصحة العالمية */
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
    var digits = d === undefined ? 1 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  // BMI = الوزن بالكيلوجرام ÷ مربع الطول بالمتر
  function computeBmi(weightKg, heightCm) {
    if (!isFinite(weightKg) || weightKg <= 0) return null;
    if (!isFinite(heightCm) || heightCm <= 0) return null;
    var m = heightCm / 100;
    var bmi = weightKg / (m * m);
    var category, key;
    if (bmi < 18.5) { category = 'Underweight'; key = 'under'; }
    else if (bmi < 25) { category = 'Normal weight'; key = 'normal'; }
    else if (bmi < 30) { category = 'Overweight'; key = 'over'; }
    else if (bmi < 35) { category = 'Class I obesity'; key = 'ob1'; }
    else if (bmi < 40) { category = 'Class II obesity'; key = 'ob2'; }
    else { category = 'Class III obesity'; key = 'ob3'; }
    // الوزن الذي يعطي BMI 18.5 و24.9 لنفس الطول
    return {
      bmi: bmi, category: category, key: key,
      minHealthy: 18.5 * m * m, maxHealthy: 24.9 * m * m,
      toHealthy: bmi < 18.5 ? (18.5 * m * m) - weightKg : (bmi > 24.9 ? weightKg - (24.9 * m * m) : 0)
    };
  }

  if (typeof window !== 'undefined') window.TFBmi = { compute: computeBmi, num: num };

  var out = document.getElementById('bmiResult');
  if (!out) return;
  var wEl = document.getElementById('bmiWeight');
  var hEl = document.getElementById('bmiHeight');

  function run() {
    var w = num(wEl.value), h = num(hEl.value);
    if (!wEl.value.trim() || !hEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Type the weight and height to see the result.';
      return;
    }
    if (isNaN(w) || w <= 0 || isNaN(h) || h <= 0) {
      out.className = 'result err';
      out.textContent = 'The weight and height have to be numbers above zero.';
      return;
    }
    var r = computeBmi(w, h);
    var html = '<span class="kv" style="border:0;padding:0"><span>Body mass index</span></span>' +
      '<span class="big">' + fmt(r.bmi, 1) + '</span>' +
      '<div class="kv"><span>Category</span><b>' + r.category + '</b></div>' +
      '<div class="kv"><span>Healthy weight for your height</span><b>' + fmt(r.minHealthy, 1) + ' – ' + fmt(r.maxHealthy, 1) + ' kg</b></div>';
    if (r.toHealthy > 0.5) {
      html += '<div class="kv"><span>' + (r.key === 'under' ? 'Gain' : 'Lose') + '</span><b>' + fmt(r.toHealthy, 1) + ' kg to reach the healthy range</b></div>';
    }
    html += '<p class="note">' + 'The sum: weight ÷ (height in metres)². Categories follow the World Health Organization. ' +
      'It does not separate muscle from fat, and it does not apply to children, pregnancy or athletes.' +
      '</p>';
    out.className = 'result ok';
    out.innerHTML = html;
  }
  [wEl, hEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
})();
