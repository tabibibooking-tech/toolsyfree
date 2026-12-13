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

  // البضاعة + Shipping + Insurance = CIF، ثم الجمارك على CIF، والضريبة على (CIF + الجمارك)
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
      out.textContent = 'Type the goods value to start.';
      return;
    }
    if (isNaN(goods) || goods <= 0) {
      out.className = 'result err';
      out.textContent = 'The goods value has to be above zero.';
      return;
    }
    if ([ship, ins, dutyPct, vatPct, fees, qty].some(function (v) { return isNaN(v) || v < 0; })) {
      out.className = 'result err';
      out.textContent = 'Check the numbers: all positive, and the quantity above zero.';
      return;
    }
    if (qty <= 0) {
      out.className = 'result err';
      out.textContent = 'The quantity has to be above zero.';
      return;
    }

    var r = computeLanded(goods, ship, ins, dutyPct, vatPct, fees, qty);
    if (!r) {
      out.className = 'result err';
      out.textContent = 'That could not be calculated with these numbers.';
      return;
    }

    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>Final cost per unit</span></span>' +
      '<span class="big">' + fmt(r.perUnit) + '</span>' +
      '<div class="kv"><span>Goods value</span><b>' + fmt(r.goods) + '</b></div>' +
      '<div class="kv"><span>Shipping</span><b>' + fmt(r.shipping) + '</b></div>' +
      '<div class="kv"><span>Insurance</span><b>' + fmt(r.insurance) + '</b></div>' +
      '<div class="kv"><span>CIF value (goods + shipping + insurance)</span><b>' + fmt(r.cif) + '</b></div>' +
      '<div class="kv"><span>Customs duty (' + fmt(dutyPct).replace('.00', '') + '% of CIF)</span><b>' + fmt(r.duty) + '</b></div>' +
      '<div class="kv"><span>VAT base (CIF + duty)</span><b>' + fmt(r.vatBase) + '</b></div>' +
      '<div class="kv"><span>VAT (' + fmt(vatPct).replace('.00', '') + '%)</span><b>' + fmt(r.vat) + '</b></div>' +
      '<div class="kv"><span>Clearance and other fees</span><b>' + fmt(r.fees) + '</b></div>' +
      '<div class="kv"><span>Total cost</span><b>' + fmt(r.total) + '</b></div>' +
      '<div class="kv"><span>Quantity</span><b>' + fmt(r.quantity).replace('.00', '') + '</b></div>' +
      '<div class="kv"><span>Goods cost per unit</span><b>' + fmt(r.goodsPerUnit) + '</b></div>' +
      '<div class="kv"><span>Costs on top of the goods</span><b>' + fmt(r.overheadPct).replace('.00', '') + '%</b></div>' +
      '<p class="note">' + 'Order matters: duty is charged on CIF, and VAT on CIF plus duty. ' +
      'Import VAT is reclaimable if you are VAT-registered, so leave it out of the unit cost when you can claim it back.</p>';
  }

  ids.forEach(function (id) {
    if (!el[id]) return;
    el[id].addEventListener('input', run);
    el[id].addEventListener('change', run);
  });
  run();
})();
