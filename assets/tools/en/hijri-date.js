/* Hijri date converter — the arithmetic Islamic calendar (30-year cycle) against the Gregorian calendar */
(function () {
  'use strict';
  var EPOCH = 1948439.5; /* 1 Muharram 1 AH in Julian day number */

  function num(v) {
    if (v === null || v === undefined) return NaN;
    var s = String(v).trim();
    if (!s) return NaN;
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
         .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
         .replace(/[\u066B]/g, '.').replace(/[,\u060C\u066C\s]/g, '');
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  /* Julian day number from a Gregorian date */
  function gregorianToJD(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function jdToGregorian(jd) {
    jd = Math.floor(jd) + 0.5;
    var Z = Math.floor(jd + 0.5);
    var A = Z;
    if (Z >= 2299161) { var alpha = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + alpha - Math.floor(alpha / 4); }
    var B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    var day = B - D - Math.floor(30.6001 * E);
    var month = (E < 14) ? E - 1 : E - 13;
    var year = (month > 2) ? C - 4716 : C - 4715;
    return { y: year, m: month, d: day };
  }

  /* Hijri to Julian day number: months average 29.5 days, the lunar year 354 days,
     and a 30-year cycle holds 11 leap years, a leap year being one where (11*year + 14) mod 30 is under 11 */
  function islamicToJD(hy, hm, hd) {
    return hd + Math.ceil(29.5 * (hm - 1)) + (hy - 1) * 354 + Math.floor((3 + 11 * hy) / 30) + EPOCH - 1;
  }
  function jdToIslamic(jd) {
    jd = Math.floor(jd) + 0.5;
    var year = Math.floor((30 * (jd - EPOCH) + 10646) / 10631);
    var month = Math.min(12, Math.ceil((jd - (29 + islamicToJD(year, 1, 1))) / 29.5) + 1);
    var day = Math.floor(jd - islamicToJD(year, month, 1)) + 1;
    return { hy: year, hm: month, hd: day };
  }

  function islamicMonthLength(hy, hm) {
    /* Month 12 must compare against the next year's 1 Muharram, since the leap term is evaluated per year */
    var next = (hm === 12) ? islamicToJD(hy + 1, 1, 1) : islamicToJD(hy, hm + 1, 1);
    return Math.round(next - islamicToJD(hy, hm, 1));
  }
  function isIslamicLeap(hy) { return ((11 * hy + 14) % 30) < 11; }

  var MONTHS_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var MONTHS_EN = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
  var DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function weekdayFromJD(jd) { return Math.floor(jd + 1.5) % 7; }

  function gregorianToHijri(y, m, d) {
    var jd = gregorianToJD(y, m, d);
    var h = jdToIslamic(jd);
    h.weekday = weekdayFromJD(jd);
    h.jd = jd;
    return h;
  }
  function hijriToGregorian(hy, hm, hd) {
    var jd = islamicToJD(hy, hm, hd);
    var g = jdToGregorian(jd);
    g.weekday = weekdayFromJD(jd);
    g.jd = jd;
    return g;
  }

  if (typeof window !== 'undefined') {
    window.TGHijri = {
      gregorianToHijri: gregorianToHijri,
      hijriToGregorian: hijriToGregorian,
      islamicMonthLength: islamicMonthLength,
      isIslamicLeap: isIslamicLeap,
      MONTHS_AR: MONTHS_AR, MONTHS_EN: MONTHS_EN, DAYS_AR: DAYS_AR, DAYS_EN: DAYS_EN,
      num: num
    };
  }

  var gDay = document.getElementById('hjGDay');
  if (!gDay) return;
  var gMon = document.getElementById('hjGMon'), gYear = document.getElementById('hjGYear');
  var hDay = document.getElementById('hjHDay'), hMon = document.getElementById('hjHMon'), hYear = document.getElementById('hjHYear');
  var gOut = document.getElementById('hjGResult'), hOut = document.getElementById('hjHResult');
  var todayBtn = document.getElementById('hjToday');

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function runGregorian() {
    var d = num(gDay.value), m = num(gMon.value), y = num(gYear.value);
    if (isNaN(d) || isNaN(m) || isNaN(y)) { gOut.className = 'result'; gOut.textContent = 'Enter the Gregorian day, month and year.'; return; }
    if (y < 1900 || y > 2100) { gOut.className = 'result err'; gOut.textContent = 'The Gregorian year has to be between 1900 and 2100.'; return; }
    if (m < 1 || m > 12) { gOut.className = 'result err'; gOut.textContent = 'The Gregorian month runs from 1 to 12.'; return; }
    var dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
    if (d < 1 || d > dim) { gOut.className = 'result err'; gOut.textContent = 'Month ' + m + ' of ' + y + ' has ' + dim + ' days.'; return; }
    var h = gregorianToHijri(y, m, d);
    var len = islamicMonthLength(h.hy, h.hm);
    gOut.className = 'result ok';
    gOut.innerHTML = '<span class="kv" style="border:0;padding:0"><span>Hijri date</span></span>' +
      '<span class="big">' + h.hd + ' ' + MONTHS_AR[h.hm - 1] + ' ' + h.hy + ' AH</span>' +
      '<div class="kv"><span>Weekday</span><b>' + DAYS_EN[h.weekday] + '</b></div>' +
      '<div class="kv"><span>Length of that Hijri month</span><b>' + len + ' days</b></div>' +
      '<div class="kv"><span>Hijri leap year?</span><b>' + (isIslamicLeap(h.hy) ? 'Yes (355 days)' : 'No (354 days)') + '</b></div>' +
      '<p class="note">This is the arithmetic Islamic calendar: months of 29 or 30 days in a 30-year cycle with 11 leap years. Official month starts follow the sighting of the crescent, so the official date can differ by a day.</p>';
  }

  function runHijri() {
    var d = num(hDay.value), m = num(hMon.value), y = num(hYear.value);
    if (isNaN(d) || isNaN(m) || isNaN(y)) { hOut.className = 'result'; hOut.textContent = 'Enter the Hijri day, month and year.'; return; }
    if (y < 1320 || y > 1520) { hOut.className = 'result err'; hOut.textContent = 'The Hijri year has to be between 1320 and 1520.'; return; }
    if (m < 1 || m > 12) { hOut.className = 'result err'; hOut.textContent = 'The Hijri month runs from 1 to 12.'; return; }
    var len = islamicMonthLength(y, m);
    if (d < 1 || d > len) { hOut.className = 'result err'; hOut.textContent = MONTHS_EN[m - 1] + ' ' + y + ' has ' + len + ' days in the arithmetic calendar.'; return; }
    var g = hijriToGregorian(y, m, d);
    hOut.className = 'result ok';
    hOut.innerHTML = '<span class="kv" style="border:0;padding:0"><span>Gregorian date</span></span>' +
      '<span class="big"><span dir="ltr">' + g.d + ' / ' + g.m + ' / ' + g.y + '</span></span>' +
      '<div class="kv"><span>Weekday</span><b>' + DAYS_EN[g.weekday] + '</b></div>' +
      '<div class="kv"><span>Full form</span><b><span dir="ltr">' + g.y + '-' + pad(g.m) + '-' + pad(g.d) + '</span></b></div>' +
      '<p class="note">Arithmetic Islamic calendar: the result can differ by a day from the official calendar, whose month starts follow the crescent sighting.</p>';
  }

  function setToday() {
    var t = new Date();
    gDay.value = t.getDate(); gMon.value = t.getMonth() + 1; gYear.value = t.getFullYear();
    runGregorian();
  }

  [gDay, gMon, gYear].forEach(function (el) { el.addEventListener('input', runGregorian); el.addEventListener('change', runGregorian); });
  [hDay, hMon, hYear].forEach(function (el) { el.addEventListener('input', runHijri); el.addEventListener('change', runHijri); });
  if (todayBtn) todayBtn.addEventListener('click', setToday);

  if (!gDay.value) setToday(); else runGregorian();
  runHijri();
})();
