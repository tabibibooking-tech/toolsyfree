/* حاسبة مساحة سطح الجسم — معادلة Mosteller */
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

  // Mosteller: الجذر التربيعي لـ (الطول × الوزن ÷ 3600)
  function mosteller(heightCm, weightKg) {
    if (!isFinite(heightCm) || heightCm <= 0) return null;
    if (!isFinite(weightKg) || weightKg <= 0) return null;
    return Math.sqrt((heightCm * weightKg) / 3600);
  }
  // Du Bois: 0.007184 × الوزن^0.425 × الطول^0.725
  function duBois(heightCm, weightKg) {
    if (!isFinite(heightCm) || heightCm <= 0) return null;
    if (!isFinite(weightKg) || weightKg <= 0) return null;
    return 0.007184 * Math.pow(weightKg, 0.425) * Math.pow(heightCm, 0.725);
  }

  if (typeof window !== 'undefined') window.TFBsa = { mosteller: mosteller, duBois: duBois, num: num };

  var out = document.getElementById('bsaResult');
  if (!out) return;
  var hEl = document.getElementById('bsaHeight');
  var wEl = document.getElementById('bsaWeight');

  function run() {
    var h = num(hEl.value), w = num(wEl.value);
    if (!hEl.value.trim() || !wEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Type the height and weight to see the result.';
      return;
    }
    if (isNaN(h) || h <= 0 || isNaN(w) || w <= 0) {
      out.className = 'result err';
      out.textContent = 'The height and weight have to be numbers above zero.';
      return;
    }
    var m = mosteller(h, w);
    var d = duBois(h, w);
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Body surface area (Mosteller)</span></span>' +
      '<span class="big">' + fmt(m, 2) + ' m²</span>' +
      '<div class="kv"><span>By the Du Bois equation</span><b>' + fmt(d, 2) + ' m²</b></div>' +
      '<div class="kv"><span>Difference between the two</span><b>' + fmt(Math.abs(m - d), 2) + ' m²</b></div>' +
      '<p class="note">' + 'Mosteller: the square root of (height in cm × weight in kg ÷ 3600). ' +
      'It is a reference used in some dosing and fluids, but the dose itself comes from a doctor or a protocol, never from this tool.</p>';
  }
  [hEl, wEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
})();
