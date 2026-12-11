/* حاسبة النسبة المئوية — ثلاثة أوضاع */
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
    var abs = Math.abs(n);
    var opts = { maximumFractionDigits: abs >= 1000 ? 2 : 4 };
    return n.toLocaleString('en-US', opts);
  }
  function bind(ids, run) {
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', run);
    });
    run();
  }

  var r1 = document.getElementById('p1res');
  if (r1) bind(['p1a', 'p1b'], function () {
    var pct = num(document.getElementById('p1a').value);
    var total = num(document.getElementById('p1b').value);
    if (isNaN(pct) || isNaN(total)) {
      r1.className = 'result';
      r1.textContent = 'Type a percentage and a number to see the result.';
      return;
    }
    var value = pct / 100 * total;
    r1.className = 'result ok';
    r1.innerHTML = '<span class="big">' + fmt(value) + '</span>' +
      '<div class="kv"><span>Calculation</span><b>' + fmt(pct) + '% × ' + fmt(total) + '</b></div>' +
      '<div class="kv"><span>Left after the discount</span><b>' + fmt(total - value) + '</b></div>';
  });

  var r2 = document.getElementById('p2res');
  if (r2) bind(['p2a', 'p2b'], function () {
    var part = num(document.getElementById('p2a').value);
    var whole = num(document.getElementById('p2b').value);
    if (isNaN(part) || isNaN(whole) || whole === 0) {
      r2.className = 'result';
      r2.textContent = 'Type the part and the whole. The whole cannot be zero.';
      return;
    }
    var pct = part / whole * 100;
    r2.className = 'result ok';
    r2.innerHTML = '<span class="big">' + fmt(pct) + '%</span>' +
      '<div class="kv"><span>Calculation</span><b>' + fmt(part) + ' ÷ ' + fmt(whole) + ' × 100</b></div>';
  });

  var r3 = document.getElementById('p3res');
  if (r3) bind(['p3a', 'p3b'], function () {
    var from = num(document.getElementById('p3a').value);
    var to = num(document.getElementById('p3b').value);
    if (isNaN(from) || isNaN(to) || from === 0) {
      r3.className = 'result';
      r3.textContent = 'Type the old and the new value. The old value cannot be zero.';
      return;
    }
    var diff = to - from;
    var pct = diff / Math.abs(from) * 100;
    var dir = diff > 0 ? 'increase' : diff < 0 ? 'decrease' : 'no change';
    r3.className = 'result ok';
    r3.innerHTML = '<span class="big">' + (pct > 0 ? '+' : '') + fmt(pct) + '%</span>' +
      '<div class="kv"><span>Type of change</span><b>' + dir + '</b></div>' +
      '<div class="kv"><span>Amount of change</span><b>' + (diff > 0 ? '+' : '') + fmt(diff) + '</b></div>';
  });
})();
