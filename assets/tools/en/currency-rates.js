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
    if (mins < 2) return 'just now';
    if (mins < 60) return '' + mins + ' min ago';
    var hours = Math.round(mins / 60);
    if (hours < 24) return '' + hours + ' h ago';
    return '' + Math.round(hours / 24) + ' d ago';
  }

  if (typeof window !== 'undefined') {
    window.TFRates = { ageText: ageText };
  }

  var box = document.getElementById('ratesLive');
  if (!box) return;
  var stampEl = document.getElementById('ratesStamp');
  var noteEl = document.getElementById('ratesStale');

  var ORDER = [
    ['USD', 'US dollar', '$'],
    ['EUR', 'Euro', '€'],
    ['GBP', 'Pound sterling', '£'],
    ['SAR', 'Saudi riyal', 'SAR'],
    ['AED', 'UAE dirham', 'AED'],
    ['KWD', 'Kuwaiti dinar', 'KWD']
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
      rows += '<div class="kv"><span>' + c[1] + ' (' + c[0] + ')</span><b>' + fmt(v, 2) + ' EGP</b></div>';
      rows += '<div class="kv" style="border-bottom:1px dashed #d9def0"><span style="color:var(--muted)">1 EGP =</span><b style="color:var(--muted)">' +
        fmt(1 / v, 4) + ' ' + c[0] + '</b></div>';
    });
    if (!shown) throw new Error('no rates');

    box.className = 'result ok';
    box.innerHTML = '<span class="kv" style="border:0;padding:0"><span>What one unit is worth in Egyptian pounds (EGP)</span></span>' + rows;

    if (stampEl) {
      var when = new Date(Date.parse(data.generated_at));
      var txt = isNaN(when.getTime()) ? 'unknown time' :
        when.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', hour12: false, timeZone: 'Africa/Cairo' });
      stampEl.setAttribute('dir', 'ltr');
      stampEl.style.direction = 'ltr';
      stampEl.style.unicodeBidi = 'plaintext';
      stampEl.textContent = 'Last updated: ' + txt + ' — ' + ageText(data.generated_at) +
        (data.fx && data.fx.source ? ' — source: ' + data.fx.source : '');
    }
    if (noteEl) {
      var age = (Date.now() - Date.parse(data.generated_at)) / 3600000;
      if (isFinite(age) && age > 24) {
        noteEl.classList.remove('hidden');
        noteEl.textContent = 'These prices are old: last updated ' + ageText(data.generated_at) + '. Your bank or exchange office may show a different rate today.';
      } else {
        noteEl.classList.add('hidden');
      }
    }
  }

  function fail() {
    box.className = 'result err';
    box.innerHTML = '<b>The rates could not be loaded.</b><p class="note">They refresh automatically. Reload the page in a moment.</p>';
    if (stampEl) stampEl.textContent = 'No update available';
  }

  var url = box.getAttribute('data-src') || '../data/rates.json';
  // كسر أي كاش على الحافة: الملف بيتحدث مرتين يومياً، ولازم الرقم اللي يظهر يكون آخر نسخة
  url += (url.indexOf('?') === -1 ? '?' : '&') + 'v=' + Date.now();
  fetch(url, { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(render)
    .catch(fail);
})();
