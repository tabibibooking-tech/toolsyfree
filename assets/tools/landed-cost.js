/* حاسبة التكلفة النهائية للاستيراد — كل بند ظاهر، والتكلفة للوحدة في الآخر */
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

  // البضاعة + الشحن + التأمين = CIF، ثم الجمارك على CIF، والضريبة على (CIF + الجمارك)
  function computeLanded(goods, shipping, insurance, dutyPct, vatPct, fees, quantity) {
    if (!isFinite(goods) || goods <= 0) return null;
    if (!isFinite(shipping) || shipping < 0) return null;
    if (!isFinite(insurance) || insurance < 0) return null;
    if (!isFinite(dutyPct) || dutyPct < 0) return null;
    if (!isFinite(vatPct) || vatPct < 0) return null;
    if (!isFinite(fees) || fees < 0) return null;
    if (!isFinite(quantity) || quantity <= 0) return null;

    var cif = goods + shipping + insurance;
    var duty = cif * dutyPct / 100;
    var vatBase = cif + duty;
    var vat = vatBase * vatPct / 100;
    var total = cif + duty + vat + fees;
    return {
      goods: goods, shipping: shipping, insurance: insurance,
      cif: cif, duty: duty, vatBase: vatBase, vat: vat, fees: fees,
      total: total, quantity: quantity,
      perUnit: total / quantity,
      goodsPerUnit: goods / quantity,
      overheadPct: (total - goods) / goods * 100
    };
  }

  if (typeof window !== 'undefined') {
    window.TFLanded = { compute: computeLanded, num: num };
  }

  var out = document.getElementById('lcResult');
  if (!out) return;

  var ids = ['lcGoods', 'lcShip', 'lcIns', 'lcDuty', 'lcVat', 'lcFees', 'lcQty'];
  var el = {};
  ids.forEach(function (id) { el[id] = document.getElementById(id); });

  function run() {
    var goods = num(el.lcGoods.value);
    var ship = el.lcShip.value.trim() === '' ? 0 : num(el.lcShip.value);
    var ins = el.lcIns.value.trim() === '' ? 0 : num(el.lcIns.value);
    var dutyPct = el.lcDuty.value.trim() === '' ? 0 : num(el.lcDuty.value);
    var vatPct = el.lcVat.value.trim() === '' ? 14 : num(el.lcVat.value);
    var fees = el.lcFees.value.trim() === '' ? 0 : num(el.lcFees.value);
    var qty = el.lcQty.value.trim() === '' ? 1 : num(el.lcQty.value);

    if (!el.lcGoods.value.trim()) {
      out.className = 'result';
      out.textContent = 'اكتب قيمة البضاعة لتبدأ الحساب.';
      return;
    }
    if (isNaN(goods) || goods <= 0) {
      out.className = 'result err';
      out.textContent = 'قيمة البضاعة لازم تكون أكبر من صفر.';
      return;
    }
    if ([ship, ins, dutyPct, vatPct, fees, qty].some(function (v) { return isNaN(v) || v < 0; })) {
      out.className = 'result err';
      out.textContent = 'راجع الأرقام: كلها موجبة، والكمية أكبر من صفر.';
      return;
    }
    if (qty <= 0) {
      out.className = 'result err';
      out.textContent = 'الكمية لازم تكون أكبر من صفر.';
      return;
    }

    var r = computeLanded(goods, ship, ins, dutyPct, vatPct, fees, qty);
    if (!r) {
      out.className = 'result err';
      out.textContent = 'تعذّر الحساب بهذه الأرقام.';
      return;
    }

    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>التكلفة النهائية للوحدة</span></span>' +
      '<span class="big">' + fmt(r.perUnit) + '</span>' +
      '<div class="kv"><span>قيمة البضاعة</span><b>' + fmt(r.goods) + '</b></div>' +
      '<div class="kv"><span>الشحن</span><b>' + fmt(r.shipping) + '</b></div>' +
      '<div class="kv"><span>التأمين</span><b>' + fmt(r.insurance) + '</b></div>' +
      '<div class="kv"><span>قيمة CIF (بضاعة + شحن + تأمين)</span><b>' + fmt(r.cif) + '</b></div>' +
      '<div class="kv"><span>الجمارك (' + fmt(dutyPct).replace('.00', '') + '% من CIF)</span><b>' + fmt(r.duty) + '</b></div>' +
      '<div class="kv"><span>وعاء الضريبة (CIF + جمارك)</span><b>' + fmt(r.vatBase) + '</b></div>' +
      '<div class="kv"><span>ضريبة القيمة المضافة (' + fmt(vatPct).replace('.00', '') + '%)</span><b>' + fmt(r.vat) + '</b></div>' +
      '<div class="kv"><span>تخليص ومصاريف أخرى</span><b>' + fmt(r.fees) + '</b></div>' +
      '<div class="kv"><span>التكلفة الإجمالية</span><b>' + fmt(r.total) + '</b></div>' +
      '<div class="kv"><span>الكمية</span><b>' + fmt(r.quantity).replace('.00', '') + '</b></div>' +
      '<div class="kv"><span>تكلفة البضاعة للوحدة</span><b>' + fmt(r.goodsPerUnit) + '</b></div>' +
      '<div class="kv"><span>المصاريف فوق قيمة البضاعة</span><b>' + fmt(r.overheadPct).replace('.00', '') + '٪</b></div>' +
      '<p class="note">' + 'الترتيب مهم: الجمارك على CIF، والضريبة على CIF + الجمارك. ' +
      'ضريبة القيمة المضافة على الاستيراد قابلة للخصم لو كنت مسجلاً في الضريبة، فمتضفهاش في تكلفة البضاعة لو هتخصمها.</p>';
  }

  ids.forEach(function (id) {
    if (!el[id]) return;
    el[id].addEventListener('input', run);
    el[id].addEventListener('change', run);
  });
  run();
})();
