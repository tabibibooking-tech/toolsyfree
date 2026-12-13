/* محول HbA1c بين النسبة المئوية و mmol/mol */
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

  // المعادلة المرجعية: mmol/mol = (النسبة − 2.15) × 10.929
  function toMmol(pct) {
    if (!isFinite(pct) || pct <= 2.15 || pct > 25) return null;
    return (pct - 2.15) * 10.929;
  }
  function toPercent(mmol) {
    if (!isFinite(mmol) || mmol < 0 || mmol > 200) return null;
    return mmol / 10.929 + 2.15;
  }

  if (typeof window !== 'undefined') window.TFHba1c = { toMmol: toMmol, toPercent: toPercent, num: num };

  function category(pct) {
    if (pct < 5.7) return 'Normal';
    if (pct < 6.5) return 'Prediabetes range';
    return 'Diabetes range';
  }

  var r1 = document.getElementById('hba1cResult');
  if (r1) {
    var pctEl = document.getElementById('hba1cPct');
    var run1 = function () {
      var pct = num(pctEl.value);
      if (!pctEl.value.trim()) { r1.className = 'result'; r1.textContent = 'Type the percentage.'; return; }
      if (isNaN(pct) || pct <= 2.15 || pct > 25) {
        r1.className = 'result err';
        r1.textContent = 'The percentage has to be between 2.16 and 25.';
        return;
      }
      var mmol = toMmol(pct);
      r1.className = 'result ok';
      r1.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>In mmol/mol</span></span>' +
        '<span class="big">' + fmt(mmol, 0) + ' mmol/mol</span>' +
        '<div class="kv"><span>As a percentage</span><b>' + fmt(pct, 1) + '%</b></div>' +
        '<div class="kv"><span>Category</span><b>' + category(pct) + '</b></div>' +
        '<p class="note">' + 'The sum: (percentage − 2.15) × 10.929.</p>';
    };
    pctEl.addEventListener('input', run1); pctEl.addEventListener('change', run1); run1();
  }

  var r2 = document.getElementById('hba1cMmolResult');
  if (r2) {
    var mmolEl = document.getElementById('hba1cMmol');
    var run2 = function () {
      var mmol = num(mmolEl.value);
      if (!mmolEl.value.trim()) { r2.className = 'result'; r2.textContent = 'Type the value in mmol/mol.'; return; }
      if (isNaN(mmol) || mmol < 0 || mmol > 200) {
        r2.className = 'result err';
        r2.textContent = 'The value has to be between 0 and 200.';
        return;
      }
      var pct = toPercent(mmol);
      r2.className = 'result ok';
      r2.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>As a percentage</span></span>' +
        '<span class="big">' + fmt(pct, 1) + '%</span>' +
        '<div class="kv"><span>In mmol/mol</span><b>' + fmt(mmol, 0) + ' mmol/mol</b></div>' +
        '<div class="kv"><span>Category</span><b>' + category(pct) + '</b></div>' +
        '<p class="note">' + 'The sum: (mmol/mol ÷ 10.929) + 2.15.</p>';
    };
    mmolEl.addEventListener('input', run2); mmolEl.addEventListener('change', run2); run2();
  }
})();
