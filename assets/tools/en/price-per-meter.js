/* حاسبة Price per metre — Price per metre من Total price، وTotal price من Price per metre، ومقارنة وحدتين */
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

  // Price per square metre من Total price وArea
  function pricePerMeter(price, area) {
    if (!isFinite(price) || price < 0) return null;
    if (!isFinite(area) || area <= 0) return null;
    var perM2 = price / area;
    return { price: price, area: area, perM2: perM2, perFt2: perM2 / FT2 };
  }

  // Total price من Price per metre وArea
  function totalFromPerMeter(perM2, area) {
    if (!isFinite(perM2) || perM2 < 0) return null;
    if (!isFinite(area) || area < 0) return null;
    return { perM2: perM2, area: area, total: perM2 * area };
  }

  // Area من Total price وPrice per metre
  function areaFromTotal(price, perM2) {
    if (!isFinite(price) || price < 0) return null;
    if (!isFinite(perM2) || perM2 <= 0) return null;
    return { price: price, perM2: perM2, area: price / perM2 };
  }

  // مقارنة وحدتين على Price per metre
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
        r1.textContent = 'Type the total price and the area to see the result.';
        return;
      }
      if (isNaN(price) || price < 0) {
        r1.className = 'result err';
        r1.textContent = 'The price has to be a positive number.';
        return;
      }
      if (isNaN(area) || area <= 0) {
        r1.className = 'result err';
        r1.textContent = 'The area has to be above zero.';
        return;
      }
      var res = pricePerMeter(price, area);
      r1.className = 'result ok';
      r1.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>Price per square metre</span></span>' +
        '<span class="big">' + fmt(res.perM2) + '</span>' +
        '<div class="kv"><span>Total price</span><b>' + fmt(res.price) + '</b></div>' +
        '<div class="kv"><span>Area</span><b>' + fmt(res.area) + ' m²</b></div>' +
        '<div class="kv"><span>Price per square foot</span><b>' + fmt(res.perFt2) + '</b></div>' +
        '<p class="note">' + 'Divide, do not multiply: ' + fmt(res.price) + ' ÷ ' + fmt(res.area) + ' m². ' +
        'If the listing is in square feet, one metre is ' + fmt(FT2) + ' sq ft.</p>';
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
        r2.textContent = 'Type the price per metre and the area.';
        return;
      }
      if (isNaN(per) || per < 0 || isNaN(area) || area <= 0) {
        r2.className = 'result err';
        r2.textContent = 'The price per metre and the area have to be positive.';
        return;
      }
      var res = totalFromPerMeter(per, area);
      r2.className = 'result ok';
      r2.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>Total price</span></span>' +
        '<span class="big">' + fmt(res.total) + '</span>' +
        '<div class="kv"><span>Price per metre</span><b>' + fmt(res.perM2) + '</b></div>' +
        '<div class="kv"><span>Area</span><b>' + fmt(res.area) + ' m²</b></div>';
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
        r3.textContent = 'Type the total price and the price per square metre.';
        return;
      }
      if (isNaN(price) || price < 0 || isNaN(per) || per <= 0) {
        r3.className = 'result err';
        r3.textContent = 'The price and the price per metre have to be positive, and the price per metre above zero.';
        return;
      }
      var res = areaFromTotal(price, per);
      r3.className = 'result ok';
      r3.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>Area</span></span>' +
        '<span class="big">' + fmt(res.area) + ' m²</span>' +
        '<div class="kv"><span>Total price</span><b>' + fmt(res.price) + '</b></div>' +
        '<div class="kv"><span>Price per metre</span><b>' + fmt(res.perM2) + '</b></div>';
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
        r4.textContent = 'Type the price and the area for both units.';
        return;
      }
      if ([aP, aA, bP, bA].some(function (v) { return isNaN(v); }) || aA <= 0 || bA <= 0) {
        r4.className = 'result err';
        r4.textContent = 'Every number has to be positive, and the area above zero.';
        return;
      }
      var res = compareUnits(aP, aA, bP, bA);
      var label = res.cheaper === 'a' ? 'First unit' : res.cheaper === 'b' ? 'Second unit' : 'both units';
      var tail = res.cheaper === 'same'
        ? 'The price per metre is the same in both.'
        : label + ' is cheaper per metre by ' + fmt(res.diffPct).replace('.00', '') + '%.';
      r4.className = 'result ok';
      r4.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>Cheaper per metre</span></span>' +
        '<span class="big">' + (res.cheaper === 'a' ? fmt(res.a.perM2) : res.cheaper === 'b' ? fmt(res.b.perM2) : fmt(res.a.perM2)) + '</span>' +
        '<div class="kv"><span>First unit</span><b>' + fmt(res.a.perM2) + ' / m²</b></div>' +
        '<div class="kv"><span>Second unit</span><b>' + fmt(res.b.perM2) + ' / m²</b></div>' +
        '<p class="note">' + tail + ' The comparison is per metre, not on the total price.</p>';
    };

    els.forEach(function (el) {
      el.addEventListener('input', run4);
      el.addEventListener('change', run4);
    });
    run4();
  }
})();
