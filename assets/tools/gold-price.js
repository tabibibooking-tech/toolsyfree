/* سعر الذهب عالمياً بالجنيه — يقرأ اللقطة المحفوظة في data/rates.json ولا يتصل بأي مصدر خارجي */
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

  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    var digits = d === undefined ? 2 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  // أسعار العيارات من سعر الجرام الخالص (24)
  function karats(perGram24) {
    if (!isFinite(perGram24) || perGram24 <= 0) return null;
    return {
      k24: perGram24,
      k21: perGram24 * 21 / 24,
      k18: perGram24 * 18 / 24,
      k14: perGram24 * 14 / 24
    };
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
    window.TFGold = { karats: karats, ageText: ageText, num: num };
  }

  var box = document.getElementById('goldLive');
  if (!box) return;

  var stampEl = document.getElementById('goldStamp');
  var noteEl = document.getElementById('goldStale');

  function render(data) {
    var g = data && data.gold;
    if (!g || !isFinite(g.egp_per_gram_24) || g.egp_per_gram_24 <= 0) throw new Error('no data');
    var k = karats(g.egp_per_gram_24);
    var rows = [
      ['عيار 24', k.k24, 'الذهب الخالص'],
      ['عيار 21', k.k21, 'الأكثر تداولاً في مصر'],
      ['عيار 18', k.k18, 'المشغولات والقطع الخفيفة'],
      ['عيار 14', k.k14, 'نادر، بعض المشغولات']
    ];
    var html = '';
    rows.forEach(function (r) {
      html += '<div class="kv"><span>' + r[0] + ' <small style="color:var(--muted)">' + r[2] + '</small></span><b>' +
        fmt(r[1], 0) + ' جنيه / جرام</b></div>';
    });
    html += '<div class="kv"><span>سعر الأونصة عالمياً</span><b>$' + fmt(g.usd_per_oz, 2) + '</b></div>';
    if (g.usd_egp) html += '<div class="kv"><span>سعر الدولار المستخدم</span><b>' + fmt(g.usd_egp, 2) + ' جنيه</b></div>';
    box.className = 'result ok';
    box.innerHTML = '<span class="kv" style="border:0;padding:0"><span>سعر الجرام بالجنيه (سعر عالمي محوّل)</span></span>' +
      '<span class="big">' + fmt(k.k21, 0) + '</span>' +
      '<p class="note" style="margin-top:0">عيار 21 — الرقم اللي الناس بتسأل عنه</p>' + html;

    if (stampEl) {
      var when = new Date(Date.parse(data.generated_at));
      var txt = isNaN(when.getTime()) ? 'وقت غير معروف' :
        when.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' });
      stampEl.textContent = 'آخر تحديث: ' + txt + ' — ' + ageText(data.generated_at) +
        (g.source ? ' — المصدر: ' + g.source : '');
    }
    if (noteEl) {
      var age = (Date.now() - Date.parse(data.generated_at)) / 3600000;
      if (isFinite(age) && age > 6) {
        noteEl.classList.remove('hidden');
        noteEl.textContent = 'الأسعار قديمة: آخر تحديث ' + ageText(data.generated_at) + '. الأرقام دي مش لحظية، راجعها قبل أي قرار.';
      } else {
        noteEl.classList.add('hidden');
      }
    }
  }

  function fail() {
    box.className = 'result err';
    box.innerHTML = '<b>تعذّر تحميل الأسعار الآن.</b><p class="note">ده سعر مرجعي بيتحدث تلقائياً. جرّب تحديث الصفحة بعد شوية، أو راجع سعر المتجر قبل أي شراء.</p>';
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
