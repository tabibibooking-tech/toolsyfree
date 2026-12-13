/* حاسبة ضريبة القيمة المضافة — شامل أو غير شامل، بمعدلات مصر والخليج أو نسبة يدوية */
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

  // الحساب نفسه، منفصل عن الصفحة حتى يُختبر وحده
  function computeVat(amount, ratePct, inclusive) {
    if (!isFinite(amount) || amount < 0) return null;
    if (!isFinite(ratePct) || ratePct < 0) return null;
    var r = ratePct / 100;
    var net, vat, total;
    if (inclusive) {
      total = amount;
      net = total / (1 + r);
      vat = total - net;
    } else {
      net = amount;
      vat = net * r;
      total = net + vat;
    }
    return { net: net, vat: vat, total: total, rate: ratePct, inclusive: !!inclusive };
  }

  if (typeof window !== 'undefined') {
    window.TFVat = { compute: computeVat, num: num };
  }

  var amountEl = document.getElementById('vatAmount');
  var rateEl = document.getElementById('vatRate');
  var customWrap = document.getElementById('vatCustomWrap');
  var customEl = document.getElementById('vatCustom');
  var out = document.getElementById('vatResult');
  if (!amountEl || !rateEl || !out) return;

  function currentRate() {
    if (rateEl.value === 'custom') {
      var c = num(customEl.value);
      return isFinite(c) ? c : NaN;
    }
    return num(rateEl.value);
  }

  function currentMode() {
    var r = document.querySelector('input[name="vatmode"]:checked');
    return r && r.value === 'inclusive' ? 'inclusive' : 'exclusive';
  }

  function run() {
    if (customWrap) customWrap.classList.toggle('hidden', rateEl.value !== 'custom');
    var amount = num(amountEl.value);
    var rate = currentRate();
    var inclusive = currentMode() === 'inclusive';

    if (!amountEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Type an amount to see the VAT and the total.';
      return;
    }
    if (isNaN(amount) || amount < 0) {
      out.className = 'result err';
      out.textContent = 'The amount has to be a positive number.';
      return;
    }
    if (isNaN(rate) || rate < 0) {
      out.className = 'result err';
      out.textContent = 'Type a valid VAT rate, such as 14.';
      return;
    }

    var res = computeVat(amount, rate, inclusive);
    if (!res) {
      out.className = 'result err';
      out.textContent = 'That could not be calculated with these numbers.';
      return;
    }

    var bigLabel = inclusive ? 'Amount before VAT' : 'Total including VAT';
    var big = inclusive ? res.net : res.total;
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>' + bigLabel + '</span></span>' +
      '<span class="big">' + fmt(big) + '</span>' +
      '<div class="kv"><span>Amount before VAT</span><b>' + fmt(res.net) + '</b></div>' +
      '<div class="kv"><span>VAT amount (' + fmt(res.rate).replace('.00', '') + '%)</span><b>' + fmt(res.vat) + '</b></div>' +
      '<div class="kv"><span>Total including VAT</span><b>' + fmt(res.total) + '</b></div>' +
      '<p class="note">' + (inclusive
        ? 'VAT taken out of a VAT-inclusive amount: before VAT = ' + fmt(res.total) + ' ÷ ' + fmt(1 + res.rate / 100) + '.'
        : 'VAT added to a net amount: VAT = ' + fmt(res.net) + ' × ' + fmt(res.rate).replace('.00', '') + '%.') + '</p>';
  }

  ['input', 'change'].forEach(function (ev) {
    amountEl.addEventListener(ev, run);
    rateEl.addEventListener(ev, run);
    if (customEl) customEl.addEventListener(ev, run);
  });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="vatmode"]'), function (r) {
    r.addEventListener('change', run);
  });
  run();
})();
