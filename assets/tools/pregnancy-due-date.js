/* حاسبة موعد الولادة والعمر الحملِيّ — قاعدة نيجيله */
(function () {
  'use strict';
  var DAY = 86400000;

  function parseDate(v) {
    if (!v) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v).trim());
    if (!m) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  }
  function today() {
    var d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function fmtDate(ts) {
    var d = new Date(ts);
    return d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + '/' + d.getUTCFullYear();
  }

  // قاعدة نيجيله: موعد الولادة = أول يوم من آخر دورة + 280 يوماً
  function dueDate(lmpTs) {
    if (!isFinite(lmpTs)) return null;
    return lmpTs + 280 * DAY;
  }
  function gestationalAge(lmpTs, nowTs) {
    if (!isFinite(lmpTs) || !isFinite(nowTs)) return null;
    var days = Math.floor((nowTs - lmpTs) / DAY);
    return {
      days: days,
      weeks: Math.floor(days / 7),
      restDays: days % 7,
      trimester: days < 14 * 7 ? 1 : (days < 28 * 7 ? 2 : 3)
    };
  }

  if (typeof window !== 'undefined') {
    window.TFPregnancy = { due: dueDate, age: gestationalAge, parseDate: parseDate, fmtDate: fmtDate };
  }

  var out = document.getElementById('pregResult');
  if (!out) return;
  var lmpEl = document.getElementById('pregLmp');

  function run() {
    var lmp = parseDate(lmpEl.value);
    if (!lmpEl.value) { out.className = 'result'; out.textContent = 'اختار أول يوم من آخر دورة شهرية.'; return; }
    if (lmp === null) { out.className = 'result err'; out.textContent = 'التاريخ غير صحيح.'; return; }
    var now = today();
    if (lmp > now) { out.className = 'result err'; out.textContent = 'التاريخ في المستقبل. اختار تاريخ آخر دورة.'; return; }
    var age = gestationalAge(lmp, now);
    if (age.days > 300) {
      out.className = 'result err';
      out.textContent = 'التاريخ أقدم من أي حمل معروف. راجع التاريخ.';
      return;
    }
    var due = dueDate(lmp);
    var left = Math.max(0, Math.round((due - now) / DAY));
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>موعد الولادة المتوقع</span></span>' +
      '<span class="big">' + fmtDate(due) + '</span>' +
      '<div class="kv"><span>العمر الحملِيّ اليوم</span><b>' + age.weeks + ' أسبوع و' + age.restDays + ' يوم</b></div>' +
      '<div class="kv"><span>الثلث</span><b>' + (age.trimester === 1 ? 'الأول' : age.trimester === 2 ? 'الثاني' : 'الثالث') + '</b></div>' +
      '<div class="kv"><span>الأيام المتبقية</span><b>' + left + ' يوم</b></div>' +
      '<p class="note">' + 'بقاعدة نيجيله: آخر دورة + 280 يوماً (40 أسبوعاً). ' +
      'الموعد تقديري، والفحص بالموجات فوق الصوتية في الثلث الأول هو الأدق. ' +
      'الحمل بعد 42 أسبوعاً يحتاج متابعة، وقبل 37 أسبوعاً يُعد مبكراً.</p>';
  }
  lmpEl.addEventListener('change', run);
  lmpEl.addEventListener('input', run);
  run();
})();
