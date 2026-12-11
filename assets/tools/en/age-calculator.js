/* حاسبة العمر */
(function () {
  'use strict';
  var birth = document.getElementById('birth');
  if (!birth) return;
  var asof = document.getElementById('asof');
  var out = document.getElementById('ageResult');

  function parse(v) {
    if (!v) return null;
    var p = v.split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function dayDiff(a, b) {
    var A = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var B = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((B - A) / 86400000);
  }
  function ymd(from, to) {
    var y = to.getFullYear() - from.getFullYear();
    var m = to.getMonth() - from.getMonth();
    var d = to.getDate() - from.getDate();
    if (d < 0) {
      m -= 1;
      d += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    }
    if (m < 0) { y -= 1; m += 12; }
    return { y: y, m: m, d: d };
  }
  function nextBirthday(b, today) {
    var y = today.getFullYear();
    var cand = new Date(y, b.getMonth(), b.getDate());
    // 29 February in a non-leap year falls on 1 March
    if (b.getMonth() === 1 && b.getDate() === 29 && cand.getMonth() === 2) cand = new Date(y, 2, 1);
    if (dayDiff(today, cand) < 0) {
      var ny = y + 1;
      cand = new Date(ny, b.getMonth(), b.getDate());
      if (b.getMonth() === 1 && b.getDate() === 29 && cand.getMonth() === 2) cand = new Date(ny, 2, 1);
    }
    return cand;
  }

  function run() {
    var b = parse(birth.value);
    var today = asof && asof.value ? parse(asof.value) : new Date();
    if (!b) {
      out.className = 'result';
      out.textContent = 'Pick your date of birth first.';
      return;
    }
    if (b > today) {
      out.className = 'result err';
      out.textContent = 'The date of birth has to be in the past.';
      return;
    }
    var diff = ymd(b, today);
    var days = dayDiff(b, today);
    var nb = nextBirthday(b, today);
    var toBday = dayDiff(today, nb);

    out.className = 'result ok';
    out.innerHTML =
      '<span class="big">' + diff.y + ' years, ' + diff.m + ' months, ' + diff.d + ' days</span>' +
      '<div class="kv"><span>Total days</span><b>' + days.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Total weeks</span><b>' + Math.floor(days / 7).toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Total months (approx.)</span><b>' + (diff.y * 12 + diff.m).toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Next birthday</span><b>' +
        (toBday === 0 ? 'Today. Happy birthday!' : 'in ' + toBday.toLocaleString('en-US') + ' days') + '</b></div>';
  }

  birth.addEventListener('input', run);
  if (asof) asof.addEventListener('input', run);
  run();
})();
