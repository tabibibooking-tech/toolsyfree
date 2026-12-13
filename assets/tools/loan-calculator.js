/* حاسبة القسط الشهري — الفائدة المتناقصة (القسط الثابت) والفائدة الثابتة للمقارنة */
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

  // قسط شهري بنظام الفائدة المتناقصة: M = P·i / (1 − (1+i)^−n)
  function computeLoan(amount, annualPct, months, downPayment) {
    if (!isFinite(amount) || amount <= 0) return null;
    if (!isFinite(annualPct) || annualPct < 0) return null;
    if (!isFinite(months) || months <= 0) return null;
    var down = (downPayment === null || downPayment === undefined || downPayment === '') ? 0 : downPayment;
    if (!isFinite(down) || down < 0 || down >= amount) return null;

    var principal = amount - down;
    var i = annualPct / 100 / 12;
    var monthly = i === 0 ? principal / months : principal * i / (1 - Math.pow(1 + i, -months));
    var total = monthly * months;
    var interest = total - principal;

    // الفائدة الثابتة (flat) التي تعرضها بنوك كثيرة: الفائدة على المبلغ الأصلي لكل سنة
    var flatInterest = principal * (annualPct / 100) * (months / 12);
    var flatTotal = principal + flatInterest;
    var flatMonthly = flatTotal / months;

    return {
      principal: principal, down: down, months: months, annual: annualPct,
      monthly: monthly, total: total, interest: interest,
      flatMonthly: flatMonthly, flatTotal: flatTotal, flatInterest: flatInterest
    };
  }

  if (typeof window !== 'undefined') {
    window.TFLoan = { compute: computeLoan, num: num };
  }

  var out = document.getElementById('lResult');
  if (!out) return;

  var amountEl = document.getElementById('lAmount');
  var rateEl = document.getElementById('lRate');
  var termEl = document.getElementById('lTerm');
  var unitEl = document.getElementById('lUnit');
  var downEl = document.getElementById('lDown');

  function run() {
    var amount = num(amountEl.value);
    var rate = rateEl.value.trim() === '' ? 0 : num(rateEl.value);
    var term = num(termEl.value);
    var months = unitEl && unitEl.value === 'months' ? term : term * 12;
    var down = downEl && downEl.value.trim() !== '' ? num(downEl.value) : 0;

    if (!amountEl.value.trim() || !termEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'اكتب المبلغ والمدة ليظهر القسط الشهري.';
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      out.className = 'result err';
      out.textContent = 'المبلغ لازم يكون رقماً أكبر من صفر.';
      return;
    }
    if (isNaN(rate) || rate < 0) {
      out.className = 'result err';
      out.textContent = 'معدل الفائدة السنوي لازم يكون رقماً موجباً، أو اتركه فارغاً لقرض بدون فائدة.';
      return;
    }
    if (isNaN(term) || term <= 0 || isNaN(months) || months <= 0) {
      out.className = 'result err';
      out.textContent = 'المدة لازم تكون أكبر من صفر.';
      return;
    }
    if (isNaN(down) || down < 0 || down >= amount) {
      out.className = 'result err';
      out.textContent = 'الدفعة المقدمة أقل من المبلغ وأكبر من صفر.';
      return;
    }

    var res = computeLoan(amount, rate, months, down);
    if (!res) {
      out.className = 'result err';
      out.textContent = 'تعذّر الحساب بهذه الأرقام.';
      return;
    }

    var html = '<span class="kv" style="border:0;padding:0"><span>القسط الشهري (فائدة متناقصة)</span></span>' +
      '<span class="big">' + fmt(res.monthly) + '</span>' +
      '<div class="kv"><span>المبلغ الممول بعد الدفعة المقدمة</span><b>' + fmt(res.principal) + '</b></div>' +
      '<div class="kv"><span>إجمالي المدفوعات</span><b>' + fmt(res.total) + '</b></div>' +
      '<div class="kv"><span>إجمالي الفائدة</span><b>' + fmt(res.interest) + '</b></div>' +
      '<div class="kv"><span>عدد الأقساط</span><b>' + res.months + '</b></div>';

    if (res.annual > 0) {
      html += '<p class="note">' + 'بنظام الفائدة الثابتة (flat) الذي تعرضه بنوك كثيرة: القسط ' + fmt(res.flatMonthly) +
        '، وإجمالي الفائدة ' + fmt(res.flatInterest) + '. ' +
        'الفائدة الثابتة تُحسب على المبلغ كله طول المدة، فالإجمالي أعلى من المتناقصة. ' +
        'اسأل البنك أي النظامين يقصد.</p>';
    } else {
      html += '<p class="note">بدون فائدة: المبلغ مقسوم على عدد الأقساط فقط.</p>';
    }

    out.className = 'result ok';
    out.innerHTML = html;
  }

  [amountEl, rateEl, termEl, unitEl, downEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', run);
    el.addEventListener('change', run);
  });
  run();
})();
