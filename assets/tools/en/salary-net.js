/* Egyptian net salary calculator — payroll tax and social insurance */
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
    var digits = d === undefined ? 0 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }
  function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }

  /* Per-year rules: min and max contributory wage, employee share, personal exemption.
     2026: 2,700 to 16,700 EGP, employee share 11% (Social Insurance Law 148 of 2019).
     2027: 3,200 to 19,300 EGP, share 11.5% after the 1% old-age increase announced by NOSI on 22 Dec 2026. */
  var PRESETS = {
    y2026: { label: '2026', minWage: 2700, maxWage: 16700, employeeRate: 0.11, exemption: 20000 },
    y2027: { label: '2027', minWage: 3200, maxWage: 19300, employeeRate: 0.115, exemption: 20000 }
  };

  /* Article 8 schedule, Income Tax Law 91 of 2005 as amended by Law 7 of 2024.
     Each item: [band ceiling, rate]. The exempt band collapses once annual net income passes 600,000. */
  function scheduleFor(netAnnual) {
    if (netAnnual <= 600000) return [[40000, 0], [55000, 0.10], [70000, 0.15], [200000, 0.20], [400000, 0.225], [Infinity, 0.25]];
    if (netAnnual <= 700000) return [[55000, 0.10], [70000, 0.15], [200000, 0.20], [400000, 0.225], [Infinity, 0.25]];
    if (netAnnual <= 800000) return [[70000, 0.15], [200000, 0.20], [400000, 0.225], [Infinity, 0.25]];
    if (netAnnual <= 900000) return [[200000, 0.20], [400000, 0.225], [Infinity, 0.25]];
    if (netAnnual <= 1200000) return [[400000, 0.225], [Infinity, 0.25]];
    return [[1200000, 0.25], [Infinity, 0.275]];
  }

  function taxOn(netAnnual) {
    if (!isFinite(netAnnual) || netAnnual <= 0) return { tax: 0, rows: [] };
    var slices = scheduleFor(netAnnual), prev = 0, tax = 0, rows = [];
    for (var i = 0; i < slices.length; i++) {
      var cap = slices[i][0], rate = slices[i][1];
      var top = Math.min(netAnnual, cap);
      if (top > prev) {
        var amount = top - prev;
        rows.push({ from: prev, to: top, rate: rate, amount: amount, tax: amount * rate });
        tax += amount * rate;
      }
      prev = cap;
      if (netAnnual <= cap) break;
    }
    return { tax: tax, rows: rows };
  }

  /* grossMonthly: monthly gross salary
     nonInsuranceMonthly: monthly allowances outside the contributory wage
     minWage/maxWage/employeeRate/exemption: the year's rules, editable by the user */
  function compute(o) {
    var gross = o.grossMonthly;
    if (!isFinite(gross) || gross <= 0) return null;
    var nonIns = isFinite(o.nonInsuranceMonthly) ? Math.max(0, o.nonInsuranceMonthly) : 0;
    var insSubject = Math.max(0, gross - nonIns);
    var base = clamp(insSubject, o.minWage, o.maxWage);
    var insuranceMonthly = base * o.employeeRate;
    var annualGross = gross * 12;
    var annualInsurance = insuranceMonthly * 12;
    var beforeExemption = annualGross - annualInsurance;
    var afterExemption = Math.max(0, beforeExemption - o.exemption);
    var rounded = Math.floor(afterExemption / 10) * 10;
    var t = taxOn(rounded);
    var monthlyTax = t.tax / 12;
    var monthlyNet = gross - insuranceMonthly - monthlyTax;
    return {
      grossMonthly: gross,
      insuranceBase: base,
      insuranceMonthly: insuranceMonthly,
      annualGross: annualGross,
      annualInsurance: annualInsurance,
      exemption: o.exemption,
      taxableAnnual: rounded,
      annualTax: t.tax,
      monthlyTax: monthlyTax,
      monthlyNet: monthlyNet,
      annualNet: monthlyNet * 12,
      effectiveRate: annualGross > 0 ? t.tax / annualGross : 0,
      rows: t.rows
    };
  }

  if (typeof window !== 'undefined') window.TFSalary = { compute: compute, taxOn: taxOn, scheduleFor: scheduleFor, PRESETS: PRESETS, num: num, fmt: fmt };

  var out = document.getElementById('salResult');
  if (!out) return;
  var gEl = document.getElementById('salGross');
  var aEl = document.getElementById('salAllow');
  var pEl = document.getElementById('salPeriod');
  var eEl = document.getElementById('salExempt');
  var rEl = document.getElementById('salRate');
  var minEl = document.getElementById('salMin');
  var maxEl = document.getElementById('salMax');

  function applyPreset() {
    var p = PRESETS[pEl.value] || PRESETS.y2026;
    minEl.value = p.minWage; maxEl.value = p.maxWage;
    rEl.value = (p.employeeRate * 100).toFixed(1);
    eEl.value = p.exemption;
  }

  function run() {
    if (!gEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'Enter your monthly gross salary to see the result.';
      return;
    }
    var gross = num(gEl.value);
    if (isNaN(gross) || gross <= 0) {
      out.className = 'result err';
      out.textContent = 'The salary has to be a number greater than zero.';
      return;
    }
    if (gross > 1000000) {
      out.className = 'result err';
      out.textContent = 'That is unusually large for a monthly salary. Check the number.';
      return;
    }
    var allow = aEl.value.trim() ? num(aEl.value) : 0;
    if (isNaN(allow) || allow < 0 || allow > gross) {
      out.className = 'result err';
      out.textContent = 'Non-insured allowances have to be zero or less than the salary.';
      return;
    }
    var o = {
      grossMonthly: gross,
      nonInsuranceMonthly: allow,
      minWage: num(minEl.value),
      maxWage: num(maxEl.value),
      employeeRate: num(rEl.value) / 100,
      exemption: num(eEl.value)
    };
    if (!isFinite(o.minWage) || !isFinite(o.maxWage) || o.minWage < 0 || o.maxWage <= 0 || o.maxWage < o.minWage) {
      out.className = 'result err';
      out.textContent = 'The contributory wage limits are not valid: the maximum must be above the minimum.';
      return;
    }
    if (!isFinite(o.employeeRate) || o.employeeRate <= 0 || o.employeeRate > 0.5) {
      out.className = 'result err';
      out.textContent = 'The insurance rate has to be between 0 and 50%.';
      return;
    }
    if (!isFinite(o.exemption) || o.exemption < 0) {
      out.className = 'result err';
      out.textContent = 'The personal exemption has to be zero or more.';
      return;
    }
    var r = compute(o);
    var rows = r.rows.map(function (x) {
      return '<tr><td dir="ltr">' + fmt(x.from) + ' – ' + fmt(x.to) + '</td><td>' + (x.rate * 100) + '%</td><td dir="ltr">' + fmt(x.tax, 2) + '</td></tr>';
    }).join('');
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Monthly net salary</span></span>' +
      '<span class="big"><span dir="ltr">' + fmt(r.monthlyNet, 2) + '</span> EGP</span>' +
      '<div class="kv"><span>Monthly social insurance</span><b><span dir="ltr">' + fmt(r.insuranceMonthly, 2) + '</span> EGP</b></div>' +
      '<div class="kv"><span>Monthly payroll tax</span><b><span dir="ltr">' + fmt(r.monthlyTax, 2) + '</span> EGP</b></div>' +
      '<div class="kv"><span>Contributory wage used</span><b><span dir="ltr">' + fmt(r.insuranceBase, 2) + '</span> EGP</b></div>' +
      '<div class="kv"><span>Annual net (12 months)</span><b><span dir="ltr">' + fmt(r.annualNet, 2) + '</span> EGP</b></div>' +
      '<div class="kv"><span>Annual tax</span><b><span dir="ltr">' + fmt(r.annualTax, 2) + '</span> EGP</b></div>' +
      '<div class="kv"><span>Annual taxable income</span><b><span dir="ltr">' + fmt(r.taxableAnnual) + '</span> EGP</b></div>' +
      '<div class="kv"><span>Effective tax rate on gross</span><b><span dir="ltr">' + (r.effectiveRate * 100).toFixed(1) + '%</span></b></div>' +
      (rows ? '<table class="tbl" style="width:100%;margin-top:12px;font-size:14px"><thead><tr><th>Band (EGP)</th><th>Rate</th><th>Tax</th></tr></thead><tbody>' + rows + '</tbody></table>' : '') +
      '<p class="note">An estimate for a salaried employee on the same gross for 12 months. Bands come from Article 8 of Income Tax Law 91 of 2005 as amended by Law 7 of 2024, ' +
      'and the contributory wage limits and employee share from Social Insurance Law 148 of 2019. ' +
      'Your employer may treat allowances or bonuses differently, and the final figure is your payroll accountant\'s call.</p>';
  }

  [gEl, aEl, eEl, rEl, minEl, maxEl].forEach(function (el) { el.addEventListener('input', run); });
  pEl.addEventListener('change', function () { applyPreset(); run(); });
  applyPreset();
  run();
})();
