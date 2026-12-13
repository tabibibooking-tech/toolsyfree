/* حاسبة العمولة — عمولة الوسيط وتقسيمها بين المندوب والمكتب */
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

  // عمولة الصفقة، ثم نصيب المندوب ونصيب المكتب منها
  function computeCommission(deal, ratePct, sharePct) {
    if (!isFinite(deal) || deal < 0) return null;
    if (!isFinite(ratePct) || ratePct < 0) return null;
    var share = (sharePct === null || sharePct === undefined || sharePct === '') ? 50 : sharePct;
    if (!isFinite(share) || share < 0 || share > 100) return null;
    var commission = deal * ratePct / 100;
    var agentShare = commission * share / 100;
    return {
      deal: deal, rate: ratePct, share: share,
      commission: commission, agentShare: agentShare, officeShare: commission - agentShare
    };
  }

  // لو المندوب عايز يوصل لعمولة معيّنة: قيمة الصفقة المطلوبة
  function dealForCommission(target, ratePct) {
    if (!isFinite(target) || target < 0) return null;
    if (!isFinite(ratePct) || ratePct <= 0) return null;
    return target / (ratePct / 100);
  }

  if (typeof window !== 'undefined') {
    window.TFCommission = { compute: computeCommission, dealFor: dealForCommission, num: num };
  }

  var out = document.getElementById('cResult');
  if (out) {
    var dealEl = document.getElementById('cDeal');
    var rateEl = document.getElementById('cRate');
    var shareEl = document.getElementById('cShare');

    var run = function () {
      var deal = num(dealEl.value);
      var rate = num(rateEl.value);
      var shareRaw = shareEl.value.trim();
      var share = shareRaw === '' ? 50 : num(shareRaw);

      if (!dealEl.value.trim() || !rateEl.value.trim()) {
        out.className = 'result';
        out.textContent = 'اكتب قيمة الصفقة ونسبة العمولة لتظهر النتيجة.';
        return;
      }
      if (isNaN(deal) || deal <= 0) {
        out.className = 'result err';
        out.textContent = 'قيمة الصفقة لازم تكون أكبر من صفر.';
        return;
      }
      if (isNaN(rate) || rate < 0) {
        out.className = 'result err';
        out.textContent = 'نسبة العمولة لازم تكون رقماً موجباً.';
        return;
      }
      if (isNaN(share) || share < 0 || share > 100) {
        out.className = 'result err';
        out.textContent = 'نصيب المندوب بين 0 و100 من العمولة.';
        return;
      }

      var res = computeCommission(deal, rate, share);
      out.className = 'result ok';
      out.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>إجمالي العمولة</span></span>' +
        '<span class="big">' + fmt(res.commission) + '</span>' +
        '<div class="kv"><span>نصيب المندوب (' + fmt(res.share).replace('.00', '') + '%)</span><b>' + fmt(res.agentShare) + '</b></div>' +
        '<div class="kv"><span>نصيب المكتب</span><b>' + fmt(res.officeShare) + '</b></div>' +
        '<div class="kv"><span>قيمة الصفقة</span><b>' + fmt(res.deal) + '</b></div>' +
        '<p class="note">' + 'العمولة = ' + fmt(res.deal) + ' × ' + fmt(res.rate).replace('.00', '') + '٪. ' +
        'ونصيب المندوب = العمولة × نسبة مشاركته، وليس نسبة من قيمة الصفقة.</p>';
    };

    [dealEl, rateEl, shareEl].forEach(function (el) {
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    run();
  }

  var out2 = document.getElementById('cRevResult');
  if (out2) {
    var targetEl = document.getElementById('cTarget');
    var rate2El = document.getElementById('cRate2');

    var run2 = function () {
      var target = num(targetEl.value);
      var rate = num(rate2El.value);

      if (!targetEl.value.trim() || !rate2El.value.trim()) {
        out2.className = 'result';
        out2.textContent = 'اكتب العمولة المطلوبة ونسبة العمولة.';
        return;
      }
      if (isNaN(target) || target <= 0) {
        out2.className = 'result err';
        out2.textContent = 'العمولة المطلوبة لازم تكون أكبر من صفر.';
        return;
      }
      if (isNaN(rate) || rate <= 0) {
        out2.className = 'result err';
        out2.textContent = 'نسبة العمولة لازم تكون أكبر من صفر.';
        return;
      }

      var deal = dealForCommission(target, rate);
      out2.className = 'result ok';
      out2.innerHTML =
        '<span class="kv" style="border:0;padding:0"><span>قيمة الصفقة المطلوبة</span></span>' +
        '<span class="big">' + fmt(deal) + '</span>' +
        '<div class="kv"><span>العمولة المطلوبة</span><b>' + fmt(target) + '</b></div>' +
        '<p class="note">' + 'قسمة العمولة على النسبة، وليس ضربها: ' + fmt(target) + ' ÷ ' + fmt(rate / 100) + '.</p>';
    };

    [targetEl, rate2El].forEach(function (el) {
      el.addEventListener('input', run2);
      el.addEventListener('change', run2);
    });
    run2();
  }
})();
