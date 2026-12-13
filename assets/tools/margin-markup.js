/* حاسبة الهامش والزيادة — الفرق بينهما، والسعر من أي منهما */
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

  // من التكلفة وسعر البيع: الربح، الهامش (من سعر البيع)، والزيادة (من التكلفة)
  function computeMargin(cost, price) {
    if (!isFinite(cost) || cost <= 0) return null;
    if (!isFinite(price) || price < 0) return null;
    var profit = price - cost;
    return {
      cost: cost, price: price, profit: profit,
      marginPct: profit / price * 100,
      markupPct: profit / cost * 100
    };
  }

  // السعر من هامش مستهدف: التكلفة ÷ (1 − الهامش)
  function priceFromMargin(cost, marginPct) {
    if (!isFinite(cost) || cost <= 0) return null;
    if (!isFinite(marginPct) || marginPct <= -100 || marginPct >= 100) return null;
    var price = cost / (1 - marginPct / 100);
    return { cost: cost, price: price, profit: price - cost, pct: marginPct };
  }

  // السعر من زيادة مستهدفة: التكلفة × (1 + الزيادة)
  function priceFromMarkup(cost, markupPct) {
    if (!isFinite(cost) || cost <= 0) return null;
    if (!isFinite(markupPct) || markupPct <= -100) return null;
    var price = cost * (1 + markupPct / 100);
    return { cost: cost, price: price, profit: price - cost, pct: markupPct };
  }

  if (typeof window !== 'undefined') {
    window.TFMargin = {
      compute: computeMargin, fromMargin: priceFromMargin, fromMarkup: priceFromMarkup, num: num
    };
  }

  var r1 = document.getElementById('gResult');
  if (r1) {
    var costEl = document.getElementById('gCost');
    var priceEl = document.getElementById('gPrice');

    var run1 = function () {
      var cost = num(costEl.value);
      var price = num(priceEl.value);
      if (!costEl.value.trim() || !priceEl.value.trim()) {
        r1.className = 'result';
        r1.textContent = 'اكتب التكلفة وسعر البيع لتظهر النتيجة.';
        return;
      }
      if (isNaN(cost) || cost <= 0) {
        r1.className = 'result err';
        r1.textContent = 'التكلفة لازم تكون أكبر من صفر.';
        return;
      }
      if (isNaN(price) || price < 0) {
        r1.className = 'result err';
        r1.textContent = 'سعر البيع لازم يكون رقماً موجباً.';
        return;
      }
      var res = computeMargin(cost, price);
      var loss = res.profit < 0;
      r1.className = 'result ' + (loss ? 'err' : 'ok');
      r1.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>' + (loss ? 'خسارة' : 'الربح') + '</span></span>' +
        '<span class="big">' + fmt(res.profit) + '</span>' +
        '<div class="kv"><span>الهامش (من سعر البيع)</span><b>' + fmt(res.marginPct).replace('.00', '') + '٪</b></div>' +
        '<div class="kv"><span>الزيادة (من التكلفة)</span><b>' + fmt(res.markupPct).replace('.00', '') + '٪</b></div>' +
        '<div class="kv"><span>التكلفة</span><b>' + fmt(res.cost) + '</b></div>' +
        '<div class="kv"><span>سعر البيع</span><b>' + fmt(res.price) + '</b></div>' +
        '<p class="note">' + 'الهامش = الربح ÷ سعر البيع، والزيادة = الربح ÷ التكلفة. ' +
        'نفس الربح يعطي رقمين مختلفين، والفرق بينهما هو أشهر خطأ في التسعير.</p>';
    };

    [costEl, priceEl].forEach(function (el) {
      el.addEventListener('input', run1);
      el.addEventListener('change', run1);
    });
    run1();
  }

  var r2 = document.getElementById('gMarginResult');
  if (r2) {
    var cost2El = document.getElementById('gCost2');
    var pct2El = document.getElementById('gMarginPct');

    var run2 = function () {
      var cost = num(cost2El.value);
      var pct = num(pct2El.value);
      if (!cost2El.value.trim() || !pct2El.value.trim()) {
        r2.className = 'result';
        r2.textContent = 'اكتب التكلفة والهامش المطلوب.';
        return;
      }
      if (isNaN(cost) || cost <= 0) {
        r2.className = 'result err';
        r2.textContent = 'التكلفة لازم تكون أكبر من صفر.';
        return;
      }
      if (isNaN(pct) || pct <= -100 || pct >= 100) {
        r2.className = 'result err';
        r2.textContent = 'الهامش أكبر من -100 وأقل من 100.';
        return;
      }
      var res = priceFromMargin(cost, pct);
      r2.className = 'result ok';
      r2.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>سعر البيع للهامش المطلوب</span></span>' +
        '<span class="big">' + fmt(res.price) + '</span>' +
        '<div class="kv"><span>التكلفة</span><b>' + fmt(res.cost) + '</b></div>' +
        '<div class="kv"><span>الربح</span><b>' + fmt(res.profit) + '</b></div>' +
        '<p class="note">' + 'القسمة على (1 − الهامش)، وليس ضرب التكلفة في النسبة: ' +
        fmt(res.cost) + ' ÷ ' + fmt(1 - pct / 100) + '.</p>';
    };

    [cost2El, pct2El].forEach(function (el) {
      el.addEventListener('input', run2);
      el.addEventListener('change', run2);
    });
    run2();
  }

  var r3 = document.getElementById('gMarkupResult');
  if (r3) {
    var cost3El = document.getElementById('gCost3');
    var pct3El = document.getElementById('gMarkupPct');

    var run3 = function () {
      var cost = num(cost3El.value);
      var pct = num(pct3El.value);
      if (!cost3El.value.trim() || !pct3El.value.trim()) {
        r3.className = 'result';
        r3.textContent = 'اكتب التكلفة والزيادة المطلوبة.';
        return;
      }
      if (isNaN(cost) || cost <= 0) {
        r3.className = 'result err';
        r3.textContent = 'التكلفة لازم تكون أكبر من صفر.';
        return;
      }
      if (isNaN(pct) || pct <= -100) {
        r3.className = 'result err';
        r3.textContent = 'الزيادة لازم تكون أكبر من -100.';
        return;
      }
      var res = priceFromMarkup(cost, pct);
      r3.className = 'result ok';
      r3.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>سعر البيع للزيادة المطلوبة</span></span>' +
        '<span class="big">' + fmt(res.price) + '</span>' +
        '<div class="kv"><span>التكلفة</span><b>' + fmt(res.cost) + '</b></div>' +
        '<div class="kv"><span>الربح</span><b>' + fmt(res.profit) + '</b></div>' +
        '<p class="note">' + 'الضرب وليس القسمة: ' + fmt(res.cost) + ' × ' + fmt(1 + pct / 100) + '.</p>';
    };

    [cost3El, pct3El].forEach(function (el) {
      el.addEventListener('input', run3);
      el.addEventListener('change', run3);
    });
    run3();
  }
})();
