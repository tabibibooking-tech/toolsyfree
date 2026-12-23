/* Ideal weight calculator — healthy BMI range plus the Devine reference weight */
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

  var LB_PER_KG = 2.2046226218;

  function computeIdeal(heightCm, sex) {
    if (!isFinite(heightCm) || heightCm <= 0) return null;
    var m = heightCm / 100;
    var low = 18.5 * m * m;
    var high = 24.9 * m * m;
    var inchesOver60 = (heightCm - 152.4) / 2.54;
    var devine = null;
    if (heightCm >= 152.4) {
      devine = (sex === 'female' ? 45.5 : 50) + 2.3 * inchesOver60;
    }
    return {
      heightCm: heightCm,
      lowKg: low,
      highKg: high,
      lowLb: low * LB_PER_KG,
      highLb: high * LB_PER_KG,
      devineKg: devine,
      devineLb: devine === null ? null : devine * LB_PER_KG
    };
  }

  if (typeof window !== 'undefined') window.TFIdeal = { compute: computeIdeal, num: num };

  var out = document.getElementById('idealResult');
  if (!out) return;
  var hEl = document.getElementById('idealHeight');
  var sEl = document.getElementById('idealSex');

  function run() {
    if (!hEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Enter your height to see the range.';
      return;
    }
    var h = num(hEl.value);
    if (isNaN(h) || h <= 0) {
      out.className = 'result err';
      out.textContent = 'Height has to be a number above zero.';
      return;
    }
    if (h < 120 || h > 230) {
      out.className = 'result err';
      out.textContent = 'That height is outside the expected range (120 to 230 cm). Check the number.';
      return;
    }
    var r = computeIdeal(h, sEl.value);
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Healthy range at ' + fmt(h, 0) + ' cm</span></span>' +
      '<span class="big">' + fmt(r.lowKg, 1) + ' – ' + fmt(r.highKg, 1) + ' kg</span>' +
      '<div class="kv"><span>In pounds</span><b>' + fmt(r.lowLb, 0) + ' – ' + fmt(r.highLb, 0) + ' lb</b></div>' +
      (r.devineKg === null
        ? '<p class="note">The Devine reference weight is built for heights of 152 cm and up, so only the healthy range is shown.</p>'
        : '<div class="kv"><span>Devine reference weight</span><b>' + fmt(r.devineKg, 1) + ' kg</b></div>') +
      '<p class="note">The healthy range is the weight that puts BMI between 18.5 and 24.9. ' +
      'The Devine number is an old statistical reference, not a personal target. ' +
      'This is general information, not a diagnosis and not a substitute for a doctor.</p>';
  }
  [hEl, sEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
})();
