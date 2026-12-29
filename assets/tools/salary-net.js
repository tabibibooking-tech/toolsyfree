/* حاسبة صافي الراتب في مصر — ضريبة كسب العمل واشتراك التأمينات الاجتماعية */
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

  /* قواعد السنة: الحد الأدنى والأقصى لأجر الاشتراك التأميني، وحصة العامل، والإعفاء الشخصي.
     2026: 2,700 إلى 16,700 جنيه، وحصة العامل 11% (قانون التأمينات 148 لسنة 2019).
     2027: 3,200 إلى 19,300 جنيه، والحصة 11.5% بعد زيادة فرع الشيخوخة 1% (قرار الهيئة القومية للتأمين الاجتماعي، 22 ديسمبر 2026). */
  var PRESETS = {
    y2026: { label: '2026', minWage: 2700, maxWage: 16700, employeeRate: 0.11, exemption: 20000 },
    y2027: { label: '2027', minWage: 3200, maxWage: 19300, employeeRate: 0.115, exemption: 20000 }
  };

  /* جدول المادة 8 من قانون 91 لسنة 2005 بعد تعديله بالقانون 7 لسنة 2024.
     كل عنصر: [نهاية الشريحة، السعر]. الشريحة المعفاة تسقط لما صافي الدخل السنوي يعدي 600 ألف. */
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

  /* grossMonthly: المرتب الإجمالي الشهري
     nonInsuranceMonthly: بدلات شهرية لا تدخل في أجر الاشتراك التأميني
     minWage/maxWage/employeeRate/exemption: قواعد السنة، قابلة للتعديل من المستخدم */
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
      out.textContent = 'اكتب المرتب الإجمالي الشهري لتظهر النتيجة.';
      return;
    }
    var gross = num(gEl.value);
    if (isNaN(gross) || gross <= 0) {
      out.className = 'result err';
      out.textContent = 'المرتب لازم يكون رقماً أكبر من صفر.';
      return;
    }
    if (gross > 1000000) {
      out.className = 'result err';
      out.textContent = 'الرقم كبير بشكل غير معتاد لمرتب شهري. راجع الرقم.';
      return;
    }
    var allow = aEl.value.trim() ? num(aEl.value) : 0;
    if (isNaN(allow) || allow < 0 || allow > gross) {
      out.className = 'result err';
      out.textContent = 'البدلات غير الخاضعة للتأمين لازم تكون صفر أو أقل من المرتب.';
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
      out.textContent = 'حدود أجر الاشتراك غير صحيحة: الحد الأقصى لازم يكون أكبر من الحد الأدنى.';
      return;
    }
    if (!isFinite(o.employeeRate) || o.employeeRate <= 0 || o.employeeRate > 0.5) {
      out.className = 'result err';
      out.textContent = 'نسبة التأمينات لازم تكون بين 0 و50%.';
      return;
    }
    if (!isFinite(o.exemption) || o.exemption < 0) {
      out.className = 'result err';
      out.textContent = 'الإعفاء الشخصي لازم يكون صفراً أو أكثر.';
      return;
    }
    var r = compute(o);
    var rows = r.rows.map(function (x) {
      return '<tr><td dir="ltr">' + fmt(x.from) + ' – ' + fmt(x.to) + '</td><td>' + (x.rate * 100) + '%</td><td dir="ltr">' + fmt(x.tax, 2) + '</td></tr>';
    }).join('');
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>صافي المرتب الشهري</span></span>' +
      '<span class="big"><span dir="ltr">' + fmt(r.monthlyNet, 2) + '</span> جنيه</span>' +
      '<div class="kv"><span>خصم التأمينات الشهري</span><b><span dir="ltr">' + fmt(r.insuranceMonthly, 2) + '</span> جنيه</b></div>' +
      '<div class="kv"><span>ضريبة كسب العمل الشهرية</span><b><span dir="ltr">' + fmt(r.monthlyTax, 2) + '</span> جنيه</b></div>' +
      '<div class="kv"><span>أجر الاشتراك التأميني المستخدم</span><b><span dir="ltr">' + fmt(r.insuranceBase, 2) + '</span> جنيه</b></div>' +
      '<div class="kv"><span>الصافي السنوي (12 شهراً)</span><b><span dir="ltr">' + fmt(r.annualNet, 2) + '</span> جنيه</b></div>' +
      '<div class="kv"><span>الضريبة السنوية</span><b><span dir="ltr">' + fmt(r.annualTax, 2) + '</span> جنيه</b></div>' +
      '<div class="kv"><span>الوعاء الخاضع للضريبة سنوياً</span><b><span dir="ltr">' + fmt(r.taxableAnnual) + '</span> جنيه</b></div>' +
      '<div class="kv"><span>نسبة الضريبة الفعلية من الإجمالي</span><b><span dir="ltr">' + (r.effectiveRate * 100).toFixed(1) + '%</span></b></div>' +
      (rows ? '<table class="tbl" style="width:100%;margin-top:12px;font-size:14px"><thead><tr><th>الشريحة (جنيه)</th><th>السعر</th><th>الضريبة</th></tr></thead><tbody>' + rows + '</tbody></table>' : '') +
      '<p class="note">حساب تقديري لموظف على مرتب ثابت 12 شهراً. الشرائح من المادة 8 من قانون 91 لسنة 2005 بعد تعديله بالقانون 7 لسنة 2024، ' +
      'وحدود أجر الاشتراك وحصة العامل من قانون التأمينات 148 لسنة 2019. ' +
      'جهة العمل قد تحتسب بدلات أو حوافز بطريقة مختلفة، والحساب النهائي مسؤولية محاسبك.</p>';
  }

  [gEl, aEl, eEl, rEl, minEl, maxEl].forEach(function (el) { el.addEventListener('input', run); });
  pEl.addEventListener('change', function () { applyPreset(); run(); });
  applyPreset();
  run();
})();
