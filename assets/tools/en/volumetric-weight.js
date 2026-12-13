/* حاسبة الوزن الحجمي — الوزن الذي يُحسب عليه الشحن، مقارنة بالوزن الفعلي */
(function () {
  'use strict';

  function num(v) {
    if (v === null || v === undefined) return NaN;
    var s = String(v).trim();
    if (!s) return NaN;
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
         .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
         .replace(/[\u066B]/g, '.')
         .replace(/[,\u060C\u066C\s]/g, '');
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  function fmt(n) {
    if (!isFinite(n)) return '—';
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // الوزن الحجمي = الطول × العرض × الارتفاع ÷ المعامل، والوزن المحتسب = الأكبر بينه وبين الفعلي
  function computeVolumetric(l, w, h, weightPerBox, boxes, divisor) {
    if (![l, w, h, weightPerBox, boxes, divisor].every(function (v) { return isFinite(v); })) return null;
    if (l <= 0 || w <= 0 || h <= 0 || weightPerBox < 0 || boxes <= 0 || divisor <= 0) return null;
    var volumetricPerBox = (l * w * h) / divisor;
    var actualTotal = weightPerBox * boxes;
    var volumetricTotal = volumetricPerBox * boxes;
    var chargeablePerBox = Math.max(weightPerBox, volumetricPerBox);
    return {
      cbmPerBox: (l * w * h) / 1000000,
      volumetricPerBox: volumetricPerBox,
      volumetricTotal: volumetricTotal,
      actualTotal: actualTotal,
      chargeablePerBox: chargeablePerBox,
      chargeableTotal: chargeablePerBox * boxes,
      basis: volumetricPerBox > weightPerBox ? 'volumetric' : (volumetricPerBox < weightPerBox ? 'actual' : 'same'),
      diffPct: weightPerBox > 0 ? Math.abs(volumetricPerBox - weightPerBox) / weightPerBox * 100 : null
    };
  }

  if (typeof window !== 'undefined') {
    window.TFVolumetric = { compute: computeVolumetric, num: num };
  }

  var out = document.getElementById('vwResult');
  if (!out) return;

  var lEl = document.getElementById('vwL');
  var wEl = document.getElementById('vwW');
  var hEl = document.getElementById('vwH');
  var kgEl = document.getElementById('vwKg');
  var boxEl = document.getElementById('vwBoxes');
  var divEl = document.getElementById('vwDivisor');
  var customWrap = document.getElementById('vwCustomWrap');
  var customEl = document.getElementById('vwCustom');

  function divisor() {
    if (divEl.value === 'custom') {
      var c = num(customEl.value);
      return isFinite(c) && c > 0 ? c : NaN;
    }
    return num(divEl.value);
  }

  function run() {
    if (customWrap) customWrap.classList.toggle('hidden', divEl.value !== 'custom');
    var l = num(lEl.value), w = num(wEl.value), h = num(hEl.value);
    var kg = kgEl.value.trim() === '' ? 0 : num(kgEl.value);
    var boxes = boxEl.value.trim() === '' ? 1 : num(boxEl.value);
    var d = divisor();

    if (!lEl.value.trim() || !wEl.value.trim() || !hEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Type the box dimensions in centimetres.';
      return;
    }
    if ([l, w, h].some(function (v) { return isNaN(v) || v <= 0; })) {
      out.className = 'result err';
      out.textContent = 'The dimensions have to be numbers above zero.';
      return;
    }
    if (isNaN(kg) || kg < 0 || isNaN(boxes) || boxes <= 0) {
      out.className = 'result err';
      out.textContent = 'The weight and the box count have to be positive numbers.';
      return;
    }
    if (isNaN(d) || d <= 0) {
      out.className = 'result err';
      out.textContent = 'Type a valid volumetric divisor, such as 6000.';
      return;
    }

    var r = computeVolumetric(l, w, h, kg, boxes, d);
    if (!r) {
      out.className = 'result err';
      out.textContent = 'That could not be calculated with these numbers.';
      return;
    }

    var label = r.basis === 'volumetric' ? 'The volumetric weight is larger, and that is what you pay for'
      : r.basis === 'actual' ? 'The actual weight is larger, and that is what you pay for'
      : 'The two weights are equal';

    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Chargeable weight for the shipment</span></span>' +
      '<span class="big">' + fmt(r.chargeableTotal) + ' kg</span>' +
      '<div class="kv"><span>Volumetric weight per box</span><b>' + fmt(r.volumetricPerBox) + ' kg</b></div>' +
      '<div class="kv"><span>Actual weight per box</span><b>' + fmt(kg) + ' kg</b></div>' +
      '<div class="kv"><span>Chargeable weight per box</span><b>' + fmt(r.chargeablePerBox) + ' kg</b></div>' +
      '<div class="kv"><span>Number of boxes</span><b>' + fmt(boxes).replace('.00', '') + '</b></div>' +
      '<div class="kv"><span>Volume per box</span><b>' + fmt(r.cbmPerBox) + ' m³</b></div>' +
      '<div class="kv"><span>Total volume</span><b>' + fmt(r.cbmPerBox * boxes) + ' m³</b></div>' +
      (r.diffPct === null ? '' : '<div class="kv"><span>Volumetric against actual</span><b>' + fmt(r.diffPct).replace('.00', '') + '%</b></div>') +
      '<p class="note">' + label + '. The divisor depends on the carrier: ' +
      '6000 for air freight, 5000 for express couriers, 1000 for sea freight (one cubic metre is 1000 kg). ' +
      'Ask the carrier which divisor it uses before you rely on this.</p>';
  }

  [lEl, wEl, hEl, kgEl, boxEl, divEl, customEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', run);
    el.addEventListener('change', run);
  });
  run();
})();
