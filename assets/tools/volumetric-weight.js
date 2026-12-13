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
      out.textContent = 'اكتب أبعاد الكرتونة بالسنتيمتر.';
      return;
    }
    if ([l, w, h].some(function (v) { return isNaN(v) || v <= 0; })) {
      out.className = 'result err';
      out.textContent = 'الأبعاد لازم تكون أرقاماً أكبر من صفر.';
      return;
    }
    if (isNaN(kg) || kg < 0 || isNaN(boxes) || boxes <= 0) {
      out.className = 'result err';
      out.textContent = 'الوزن والعدد لازم يكونوا أرقاماً موجبة.';
      return;
    }
    if (isNaN(d) || d <= 0) {
      out.className = 'result err';
      out.textContent = 'اكتب معامل حجم صحيح، مثل 6000.';
      return;
    }

    var r = computeVolumetric(l, w, h, kg, boxes, d);
    if (!r) {
      out.className = 'result err';
      out.textContent = 'تعذّر الحساب بهذه الأرقام.';
      return;
    }

    var label = r.basis === 'volumetric' ? 'الوزن الحجمي أكبر، والشحن يُحسب عليه'
      : r.basis === 'actual' ? 'الوزن الفعلي أكبر، والشحن يُحسب عليه'
      : 'الوزنان متساويان';

    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>الوزن المحتسب للشحنة</span></span>' +
      '<span class="big">' + fmt(r.chargeableTotal) + ' كجم</span>' +
      '<div class="kv"><span>الوزن الحجمي للكرتونة</span><b>' + fmt(r.volumetricPerBox) + ' كجم</b></div>' +
      '<div class="kv"><span>الوزن الفعلي للكرتونة</span><b>' + fmt(kg) + ' كجم</b></div>' +
      '<div class="kv"><span>الوزن المحتسب للكرتونة</span><b>' + fmt(r.chargeablePerBox) + ' كجم</b></div>' +
      '<div class="kv"><span>عدد الكراتين</span><b>' + fmt(boxes).replace('.00', '') + '</b></div>' +
      '<div class="kv"><span>حجم الكرتونة</span><b>' + fmt(r.cbmPerBox) + ' م³</b></div>' +
      '<div class="kv"><span>الحجم الكلي</span><b>' + fmt(r.cbmPerBox * boxes) + ' م³</b></div>' +
      (r.diffPct === null ? '' : '<div class="kv"><span>الفرق بين الحجمي والفعلي</span><b>' + fmt(r.diffPct).replace('.00', '') + '٪</b></div>') +
      '<p class="note">' + label + '. المعامل يختلف حسب الناقل: ' +
      '6000 للشحن الجوي، 5000 لشركات البريد السريع، 1000 للشحن البحري (المتر المكعب = 1000 كجم). ' +
      'اسأل الناقل عن المعامل اللي بيستخدمه قبل ما تحسب.</p>';
  }

  [lEl, wEl, hEl, kgEl, boxEl, divEl, customEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', run);
    el.addEventListener('change', run);
  });
  run();
})();
