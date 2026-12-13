/* حاسبة سعر المتر — سعر المتر من السعر الكلي، والسعر الكلي من سعر المتر، ومقارنة وحدتين */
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

  var FT2 = 10.7639104167; // 1 m² = 10.7639 ft²

  // سعر المتر المربع من السعر الكلي والمساحة
  function pricePerMeter(price, area) {
    if (!isFinite(price) || price < 0) return null;
    if (!isFinite(area) || area <= 0) return null;
    var perM2 = price / area;
    return { price: price, area: area, perM2: perM2, perFt2: perM2 / FT2 };
  }

  // السعر الكلي من سعر المتر والمساحة
  function totalFromPerMeter(perM2, area) {
    if (!isFinite(perM2) || perM2 < 0) return null;
    if (!isFinite(area) || area < 0) return null;
    return { perM2: perM2, area: area, total: perM2 * area };
  }

  // المساحة من السعر الكلي وسعر المتر
  function areaFromTotal(price, perM2) {
    if (!isFinite(price) || price < 0) return null;
    if (!isFinite(perM2) || perM2 <= 0) return null;
    return { price: price, perM2: perM2, area: price / perM2 };
  }

  // مقارنة وحدتين على سعر المتر
  function compareUnits(aPrice, aArea, bPrice, bArea) {
    var a = pricePerMeter(aPrice, aArea);
    var b = pricePerMeter(bPrice, bArea);
    if (!a || !b) return null;
    var cheaper = a.perM2 === b.perM2 ? 'same' : (a.perM2 < b.perM2 ? 'a' : 'b');
    var diffPct = Math.abs(a.perM2 - b.perM2) / Math.min(a.perM2, b.perM2) * 100;
    return { a: a, b: b, cheaper: cheaper, diffPct: diffPct };
  }

  if (typeof window !== 'undefined') {
    window.TFMeter = {
      perMeter: pricePerMeter, total: totalFromPerMeter, area: areaFromTotal,
      compare: compareUnits, num: num, FT2: FT2
    };
  }

  var r1 = document.getElementById('mResult');
  if (r1) {
    var priceEl = document.getElementById('mPrice');
    var areaEl = document.getElementById('mArea');

    var run1 = function () {
      var price = num(priceEl.value);
      var area = num(areaEl.value);
      if (!priceEl.value.trim() || !areaEl.value.trim()) {
        r1.className = 'result';
        r1.textContent = 'اكتب السعر الكلي والمساحة لتظهر النتيجة.';
        return;
      }
      if (isNaN(price) || price < 0) {
        r1.className = 'result err';
        r1.textContent = 'السعر لازم يكون رقماً موجباً.';
        return;
      }
      if (isNaN(area) || area <= 0) {
        r1.className = 'result err';
        r1.textContent = 'المساحة لازم تكون أكبر من صفر.';
        return;
      }
      var res = pricePerMeter(price, area);
      r1.className = 'result ok';
      r1.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>سعر المتر المربع</span></span>' +
        '<span class="big">' + fmt(res.perM2) + '</span>' +
        '<div class="kv"><span>السعر الكلي</span><b>' + fmt(res.price) + '</b></div>' +
        '<div class="kv"><span>المساحة</span><b>' + fmt(res.area) + ' م²</b></div>' +
        '<div class="kv"><span>سعر القدم المربع</span><b>' + fmt(res.perFt2) + '</b></div>' +
        '<p class="note">' + 'القسمة وليس الضرب: ' + fmt(res.price) + ' ÷ ' + fmt(res.area) + ' م². ' +
        'لو الإعلان بالقدم المربع، المتر = ' + fmt(FT2) + ' قدم².</p>';
    };

    [priceEl, areaEl].forEach(function (el) {
      el.addEventListener('input', run1);
      el.addEventListener('change', run1);
    });
    run1();
  }

  var r2 = document.getElementById('mTotalResult');
  if (r2) {
    var perEl = document.getElementById('mPer');
    var area2El = document.getElementById('mArea2');

    var run2 = function () {
      var per = num(perEl.value);
      var area = num(area2El.value);
      if (!perEl.value.trim() || !area2El.value.trim()) {
        r2.className = 'result';
        r2.textContent = 'اكتب سعر المتر والمساحة.';
        return;
      }
      if (isNaN(per) || per < 0 || isNaN(area) || area <= 0) {
        r2.className = 'result err';
        r2.textContent = 'سعر المتر والمساحة لازم يكونوا أرقاماً موجبة.';
        return;
      }
      var res = totalFromPerMeter(per, area);
      r2.className = 'result ok';
      r2.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>السعر الكلي</span></span>' +
        '<span class="big">' + fmt(res.total) + '</span>' +
        '<div class="kv"><span>سعر المتر</span><b>' + fmt(res.perM2) + '</b></div>' +
        '<div class="kv"><span>المساحة</span><b>' + fmt(res.area) + ' م²</b></div>';
    };

    [perEl, area2El].forEach(function (el) {
      el.addEventListener('input', run2);
      el.addEventListener('change', run2);
    });
    run2();
  }

  var r3 = document.getElementById('mAreaResult');
  if (r3) {
    var price3El = document.getElementById('mPrice3');
    var per3El = document.getElementById('mPer3');

    var run3 = function () {
      var price = num(price3El.value);
      var per = num(per3El.value);
      if (!price3El.value.trim() || !per3El.value.trim()) {
        r3.className = 'result';
        r3.textContent = 'اكتب السعر الكلي وسعر المتر.';
        return;
      }
      if (isNaN(price) || price < 0 || isNaN(per) || per <= 0) {
        r3.className = 'result err';
        r3.textContent = 'السعر وسعر المتر لازم يكونوا أرقاماً موجبة، وسعر المتر أكبر من صفر.';
        return;
      }
      var res = areaFromTotal(price, per);
      r3.className = 'result ok';
      r3.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>المساحة</span></span>' +
        '<span class="big">' + fmt(res.area) + ' م²</span>' +
        '<div class="kv"><span>السعر الكلي</span><b>' + fmt(res.price) + '</b></div>' +
        '<div class="kv"><span>سعر المتر</span><b>' + fmt(res.perM2) + '</b></div>';
    };

    [price3El, per3El].forEach(function (el) {
      el.addEventListener('input', run3);
      el.addEventListener('change', run3);
    });
    run3();
  }

  var r4 = document.getElementById('mCmpResult');
  if (r4) {
    var ids = ['aPrice', 'aArea', 'bPrice', 'bArea'];
    var els = ids.map(function (id) { return document.getElementById(id); });

    var run4 = function () {
      var aP = num(els[0].value), aA = num(els[1].value), bP = num(els[2].value), bA = num(els[3].value);
      if (!els[0].value.trim() || !els[1].value.trim() || !els[2].value.trim() || !els[3].value.trim()) {
        r4.className = 'result';
        r4.textContent = 'اكتب السعر والمساحة للوحدتين.';
        return;
      }
      if ([aP, aA, bP, bA].some(function (v) { return isNaN(v); }) || aA <= 0 || bA <= 0) {
        r4.className = 'result err';
        r4.textContent = 'كل الأرقام لازم تكون موجبة، والمساحة أكبر من صفر.';
        return;
      }
      var res = compareUnits(aP, aA, bP, bA);
      var label = res.cheaper === 'a' ? 'الوحدة الأولى' : res.cheaper === 'b' ? 'الوحدة التانية' : 'الوحدتين';
      var tail = res.cheaper === 'same'
        ? 'سعر المتر متساوي في الوحدتين.'
        : label + ' أرخص للمتر بفرق ' + fmt(res.diffPct).replace('.00', '') + '٪.';
      r4.className = 'result ok';
      r4.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>الأرخص للمتر</span></span>' +
        '<span class="big">' + (res.cheaper === 'a' ? fmt(res.a.perM2) : res.cheaper === 'b' ? fmt(res.b.perM2) : fmt(res.a.perM2)) + '</span>' +
        '<div class="kv"><span>الوحدة الأولى</span><b>' + fmt(res.a.perM2) + ' / م²</b></div>' +
        '<div class="kv"><span>الوحدة التانية</span><b>' + fmt(res.b.perM2) + ' / م²</b></div>' +
        '<p class="note">' + tail + ' المقارنة بسعر المتر، وليست بالسعر الكلي.</p>';
    };

    els.forEach(function (el) {
      el.addEventListener('input', run4);
      el.addEventListener('change', run4);
    });
    run4();
  }
})();
