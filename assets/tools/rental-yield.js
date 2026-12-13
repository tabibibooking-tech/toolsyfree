/* حاسبة عائد الإيجار — العائد الإجمالي والصافي، وسنوات استرداد السعر */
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

  // العائد الإجمالي = الإيجار السنوي ÷ السعر، والصافي = (الإيجار الفعلي − المصاريف) ÷ السعر
  function computeYield(price, monthlyRent, vacancyMonths, annualCosts) {
    if (!isFinite(price) || price <= 0) return null;
    if (!isFinite(monthlyRent) || monthlyRent < 0) return null;
    var vacancy = (vacancyMonths === null || vacancyMonths === undefined || vacancyMonths === '') ? 0 : vacancyMonths;
    if (!isFinite(vacancy) || vacancy < 0 || vacancy > 12) return null;
    var costs = (annualCosts === null || annualCosts === undefined || annualCosts === '') ? 0 : annualCosts;
    if (!isFinite(costs) || costs < 0) return null;

    var annualGross = monthlyRent * 12;
    var collected = monthlyRent * (12 - vacancy);
    var net = collected - costs;
    var grossYield = annualGross / price * 100;
    var netYield = net / price * 100;
    var paybackYears = net > 0 ? price / net : null;

    return {
      price: price, monthlyRent: monthlyRent, vacancy: vacancy, costs: costs,
      annualGross: annualGross, collected: collected, net: net,
      grossYield: grossYield, netYield: netYield, paybackYears: paybackYears
    };
  }

  if (typeof window !== 'undefined') {
    window.TFYield = { compute: computeYield, num: num };
  }

  var out = document.getElementById('yResult');
  if (!out) return;

  var priceEl = document.getElementById('yPrice');
  var rentEl = document.getElementById('yRent');
  var vacancyEl = document.getElementById('yVacancy');
  var costsEl = document.getElementById('yCosts');

  function run() {
    var price = num(priceEl.value);
    var rent = num(rentEl.value);
    var vacancyRaw = vacancyEl.value.trim();
    var costsRaw = costsEl.value.trim();
    var vacancy = vacancyRaw === '' ? 0 : num(vacancyRaw);
    var costs = costsRaw === '' ? 0 : num(costsRaw);

    if (!priceEl.value.trim() || !rentEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'اكتب سعر العقار والإيجار الشهري ليظهر العائد.';
      return;
    }
    if (isNaN(price) || price <= 0) {
      out.className = 'result err';
      out.textContent = 'سعر العقار لازم يكون أكبر من صفر.';
      return;
    }
    if (isNaN(rent) || rent < 0) {
      out.className = 'result err';
      out.textContent = 'الإيجار الشهري لازم يكون رقماً موجباً.';
      return;
    }
    if (isNaN(vacancy) || vacancy < 0 || vacancy > 12) {
      out.className = 'result err';
      out.textContent = 'شهور الفراغ بين 0 و12.';
      return;
    }
    if (isNaN(costs) || costs < 0) {
      out.className = 'result err';
      out.textContent = 'المصاريف السنوية لازم تكون رقماً موجباً أو فارغة.';
      return;
    }

    var res = computeYield(price, rent, vacancy, costs);
    var html = '<span class="kv" style="border:0;padding:0"><span>العائد الصافي السنوي</span></span>' +
      '<span class="big">' + fmt(res.netYield).replace('.00', '') + '٪</span>' +
      '<div class="kv"><span>العائد الإجمالي</span><b>' + fmt(res.grossYield).replace('.00', '') + '٪</b></div>' +
      '<div class="kv"><span>الإيجار السنوي</span><b>' + fmt(res.annualGross) + '</b></div>' +
      '<div class="kv"><span>المحصّل بعد شهور الفراغ</span><b>' + fmt(res.collected) + '</b></div>' +
      '<div class="kv"><span>الصافي بعد المصاريف</span><b>' + fmt(res.net) + '</b></div>';

    if (res.paybackYears) {
      html += '<div class="kv"><span>سنوات لاسترداد السعر</span><b>' + fmt(res.paybackYears) + '</b></div>';
    } else {
      html += '<p class="note">' + 'الصافي صفر أو أقل، فلا توجد سنوات استرداد. راجع الإيجار والمصاريف.</p>';
    }

    html += '<p class="note">' + 'العائد الإجمالي = الإيجار السنوي ÷ السعر. ' +
      'الصافي يخصم شهور الفراغ والمصاريف، وده الرقم اللي يهمك فعلاً.</p>';

    out.className = 'result ok';
    out.innerHTML = html;
  }

  [priceEl, rentEl, vacancyEl, costsEl].forEach(function (el) {
    el.addEventListener('input', run);
    el.addEventListener('change', run);
  });
  run();
})();
