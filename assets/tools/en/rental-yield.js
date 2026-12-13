/* حاسبة عائد الإيجار — Gross yield والصافي، وسنوات استرداد السعر */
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

  // Gross yield = Yearly rent ÷ السعر، والصافي = (الإيجار الفعلي − المصاريف) ÷ السعر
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
      out.textContent = 'Type the property price and the monthly rent to see the yield.';
      return;
    }
    if (isNaN(price) || price <= 0) {
      out.className = 'result err';
      out.textContent = 'The property price has to be above zero.';
      return;
    }
    if (isNaN(rent) || rent < 0) {
      out.className = 'result err';
      out.textContent = 'The monthly rent has to be a positive number.';
      return;
    }
    if (isNaN(vacancy) || vacancy < 0 || vacancy > 12) {
      out.className = 'result err';
      out.textContent = 'Vacant months are between 0 and 12.';
      return;
    }
    if (isNaN(costs) || costs < 0) {
      out.className = 'result err';
      out.textContent = 'Yearly costs have to be a positive number, or empty.';
      return;
    }

    var res = computeYield(price, rent, vacancy, costs);
    var html = '<span class="kv" style="border:0;padding:0"><span>Net yearly yield</span></span>' +
      '<span class="big">' + fmt(res.netYield).replace('.00', '') + '%</span>' +
      '<div class="kv"><span>Gross yield</span><b>' + fmt(res.grossYield).replace('.00', '') + '%</b></div>' +
      '<div class="kv"><span>Yearly rent</span><b>' + fmt(res.annualGross) + '</b></div>' +
      '<div class="kv"><span>Collected after vacant months</span><b>' + fmt(res.collected) + '</b></div>' +
      '<div class="kv"><span>Net after costs</span><b>' + fmt(res.net) + '</b></div>';

    if (res.paybackYears) {
      html += '<div class="kv"><span>Years to recover the price</span><b>' + fmt(res.paybackYears) + '</b></div>';
    } else {
      html += '<p class="note">' + 'The net is zero or less, so there is no payback. Check the rent and the costs.</p>';
    }

    html += '<p class="note">' + 'Gross yield is the yearly rent ÷ the price. ' +
      'The net figure takes out vacant months and costs, and that is the one that matters.</p>';

    out.className = 'result ok';
    out.innerHTML = html;
  }

  [priceEl, rentEl, vacancyEl, costsEl].forEach(function (el) {
    el.addEventListener('input', run);
    el.addEventListener('change', run);
  });
  run();
})();
