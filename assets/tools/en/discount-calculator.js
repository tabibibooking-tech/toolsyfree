/* حاسبة الخصم — سعر بعد خصم أو خصمين متتاليين، والعكس: من السعر النهائي إلى الأصل */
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

  // خصم واحد أو خصمان متتاليان على نفس السعر
  function computeDiscount(price, d1, d2) {
    if (!isFinite(price) || price < 0) return null;
    if (!isFinite(d1) || d1 < 0 || d1 > 100) return null;
    var second = (d2 === null || d2 === undefined || d2 === '') ? 0 : d2;
    if (!isFinite(second) || second < 0 || second > 100) return null;
    var final = price * (1 - d1 / 100) * (1 - second / 100);
    var saved = price - final;
    var effective = price > 0 ? saved / price * 100 : 0;
    return {
      price: price, first: d1, second: second,
      final: final, saved: saved, effective: effective,
      // لو حُسب الخصمان بالجمع instead of التتابع، وهذا هو الخطأ الشائع
      naiveFinal: price * (1 - (d1 + second) / 100)
    };
  }

  // من Price after the discount إلى السعر الأصلي
  function reverseDiscount(finalPrice, dPct) {
    if (!isFinite(finalPrice) || finalPrice < 0) return null;
    if (!isFinite(dPct) || dPct < 0 || dPct >= 100) return null;
    var original = finalPrice / (1 - dPct / 100);
    return { original: original, final: finalPrice, saved: original - finalPrice, pct: dPct };
  }

  if (typeof window !== 'undefined') {
    window.TFDiscount = { compute: computeDiscount, reverse: reverseDiscount, num: num };
  }

  var r1 = document.getElementById('dResult');
  if (r1) {
    var priceEl = document.getElementById('dPrice');
    var firstEl = document.getElementById('dFirst');
    var secondEl = document.getElementById('dSecond');

    var run1 = function () {
      var price = num(priceEl.value);
      var d1 = num(firstEl.value);
      var secondRaw = secondEl.value.trim();
      var d2 = secondRaw === '' ? 0 : num(secondRaw);

      if (!priceEl.value.trim() || !firstEl.value.trim()) {
        r1.className = 'result';
        r1.textContent = 'Type the price and the discount to see the result.';
        return;
      }
      if (isNaN(price) || price < 0) {
        r1.className = 'result err';
        r1.textContent = 'The price has to be a positive number.';
        return;
      }
      if (isNaN(d1) || d1 < 0 || d1 > 100) {
        r1.className = 'result err';
        r1.textContent = 'The discount is between 0 and 100.';
        return;
      }
      if (secondRaw !== '' && (isNaN(d2) || d2 < 0 || d2 > 100)) {
        r1.className = 'result err';
        r1.textContent = 'The extra discount is between 0 and 100, or leave it empty.';
        return;
      }

      var res = computeDiscount(price, d1, d2);
      if (!res) {
        r1.className = 'result err';
        r1.textContent = 'That could not be calculated with these numbers.';
        return;
      }

      var html = '<span class="kv" style="border:0;padding:0"><span>Price after the discount</span></span>' +
        '<span class="big">' + fmt(res.final) + '</span>' +
        '<div class="kv"><span>Price before the discount</span><b>' + fmt(res.price) + '</b></div>' +
        '<div class="kv"><span>Discount amount</span><b>' + fmt(res.saved) + '</b></div>' +
        '<div class="kv"><span>Real discount</span><b>' + fmt(res.effective).replace('.00', '') + '%</b></div>';

      if (res.second > 0) {
        html += '<p class="note">' + 'Two discounts in a row: ' +
          fmt(res.first).replace('.00', '') + '% then ' + fmt(res.second).replace('.00', '') + '%. ' +
          'Together they add up to ' + fmt(res.first + res.second).replace('.00', '') + '%, but the real discount is ' +
          fmt(res.effective).replace('.00', '') + '%, because the second one comes off the already-discounted price, not the original. ' +
          'Adding them would give ' + fmt(res.naiveFinal) + ' instead of ' + fmt(res.final) + '.</p>';
      }

      r1.className = 'result ok';
      r1.innerHTML = html;
    };

    [priceEl, firstEl, secondEl].forEach(function (el) {
      el.addEventListener('input', run1);
      el.addEventListener('change', run1);
    });
    run1();
  }

  var r2 = document.getElementById('dRevResult');
  if (r2) {
    var finalEl = document.getElementById('dFinal');
    var pctEl = document.getElementById('dPct');

    var run2 = function () {
      var finalPrice = num(finalEl.value);
      var pct = num(pctEl.value);

      if (!finalEl.value.trim() || !pctEl.value.trim()) {
        r2.className = 'result';
        r2.textContent = 'Type the price after the discount and the discount rate.';
        return;
      }
      if (isNaN(finalPrice) || finalPrice < 0) {
        r2.className = 'result err';
        r2.textContent = 'The price has to be a positive number.';
        return;
      }
      if (isNaN(pct) || pct < 0 || pct >= 100) {
        r2.className = 'result err';
        r2.textContent = 'The discount is more than 0 and less than 100.';
        return;
      }

      var res = reverseDiscount(finalPrice, pct);
      r2.className = 'result ok';
      r2.innerHTML = '<span class="kv" style="border:0;padding:0"><span>Original price</span></span>' +
        '<span class="big">' + fmt(res.original) + '</span>' +
        '<div class="kv"><span>Price after the discount</span><b>' + fmt(res.final) + '</b></div>' +
        '<div class="kv"><span>Discount amount</span><b>' + fmt(res.saved) + '</b></div>' +
        '<p class="note">' + 'Divide by (1 − ' + fmt(res.pct).replace('.00', '') + '%), not multiply the price by the rate: ' +
        fmt(res.final) + ' ÷ ' + fmt(1 - res.pct / 100) + '.</p>';
    };

    [finalEl, pctEl].forEach(function (el) {
      el.addEventListener('input', run2);
      el.addEventListener('change', run2);
    });
    run2();
  }
})();
