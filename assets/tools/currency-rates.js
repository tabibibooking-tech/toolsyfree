/* أسعار العملات مقابل الجنيه — يقرأ اللقطة المحفوظة في data/rates.json */
(function () {
  'use strict';

  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    var digits = d === undefined ? 2 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function ageText(iso, now) {
    var t = Date.parse(iso);
    if (isNaN(t)) return '';
    var mins = Math.max(0, Math.round(((now || Date.now()) - t) / 60000));
    if (mins < 2) return 'قبل لحظات';
    if (mins < 60) return 'منذ ' + mins + ' دقيقة';
    var hours = Math.round(mins / 60);
    if (hours < 24) return 'منذ ' + hours + ' ساعة';
    return 'منذ ' + Math.round(hours / 24) + ' يوم';
  }

  if (typeof window !== 'undefined') {
    window.TFRates = { ageText: ageText };
  }

  var box = document.getElementById('ratesLive');
  if (!box) return;
  var stampEl = document.getElementById('ratesStamp');
  var noteEl = document.getElementById('ratesStale');

  var ORDER = [
    ['USD', 'دولار أمريكي', '$'],
    ['EUR', 'يورو', '€'],
    ['GBP', 'جنيه إسترليني', '£'],
    ['SAR', 'ريال سعودي', 'SAR'],
    ['AED', 'درهم إماراتي', 'AED'],
    ['KWD', 'دينار كويتي', 'KWD']
  ];

  function render(data) {
    var fx = data && data.fx;
    if (!fx || !fx.egp_per_unit) throw new Error('no data');
    var rates = fx.egp_per_unit;
    var rows = '';
    var shown = 0;
    ORDER.forEach(function (c) {
      var v = rates[c[0]];
      if (!isFinite(v) || v <= 0) return;
      shown++;
      rows += '<div class="kv"><span>' + c[1] + ' (' + c[0] + ')</span><b>' + fmt(v, 2) + ' جنيه</b></div>';
      rows += '<div class="kv" style="border-bottom:1px dashed #d9def0"><span style="color:var(--muted)">1 جنيه =</span><b style="color:var(--muted)">' +
        fmt(1 / v, 4) + ' ' + c[0] + '</b></div>';
    });
    if (!shown) throw new Error('no rates');

    box.className = 'result ok';
    box.innerHTML = '<span class="kv" style="border:0;padding:0"><span>كم جنيه يساوي كل عملة</span></span>' + rows;

    if (stampEl) {
      var when = new Date(Date.parse(data.generated_at));
      var txt = isNaN(when.getTime()) ? 'وقت غير معروف' :
        when.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' });
      stampEl.textContent = 'آخر تحديث: ' + txt + ' — ' + ageText(data.generated_at) +
        (data.fx && data.fx.source ? ' — المصدر: ' + data.fx.source : '');
    }
    if (noteEl) {
      var age = (Date.now() - Date.parse(data.generated_at)) / 3600000;
      if (isFinite(age) && age > 24) {
        noteEl.classList.remove('hidden');
        noteEl.textContent = 'الأسعار قديمة: آخر تحديث ' + ageText(data.generated_at) + '. سعر البنك أو الصراف اليوم قد يكون مختلف.';
      } else {
        noteEl.classList.add('hidden');
      }
    }
  }

  function fail() {
    box.className = 'result err';
    box.innerHTML = '<b>تعذّر تحميل الأسعار الآن.</b><p class="note">الأرقام بتتحدث تلقائياً. جرّب تحديث الصفحة بعد شوية.</p>';
    if (stampEl) stampEl.textContent = 'لا يوجد تحديث متاح';
  }

  var url = box.getAttribute('data-src') || '../data/rates.json';
  // كسر أي كاش على الحافة: الملف بيتحدث مرتين يومياً، ولازم الرقم اللي يظهر يكون آخر نسخة
  url += (url.indexOf('?') === -1 ? '?' : '&') + 'v=' + Date.now();
  fetch(url, { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(render)
    .catch(fail);
})();
