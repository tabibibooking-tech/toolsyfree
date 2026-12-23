/* حاسبة الوزن المثالي — المدى الصحي من مؤشر كتلة الجسم، ووزن مرجعي بمعادلة ديفاين */
(function () {
  'use strict';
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
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    var digits = d === undefined ? 1 : d;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  var LB_PER_KG = 2.2046226218;

  /* heightCm: الطول بالسنتيمتر، sex: 'male' | 'female'
     المدى الصحي = وزن يعطي مؤشراً بين 18.5 و24.9
     وزن ديفاين = 50 + 2.3 لكل بوصة فوق 152.4 سم للرجال، و45.5 للنساء */
  function computeIdeal(heightCm, sex) {
    if (!isFinite(heightCm) || heightCm <= 0) return null;
    var m = heightCm / 100;
    var low = 18.5 * m * m;
    var high = 24.9 * m * m;
    var inchesOver60 = (heightCm - 152.4) / 2.54;
    var devine = null;
    if (heightCm >= 152.4) {
      devine = (sex === 'female' ? 45.5 : 50) + 2.3 * inchesOver60;
    }
    return {
      heightCm: heightCm,
      lowKg: low,
      highKg: high,
      lowLb: low * LB_PER_KG,
      highLb: high * LB_PER_KG,
      devineKg: devine,
      devineLb: devine === null ? null : devine * LB_PER_KG
    };
  }

  if (typeof window !== 'undefined') window.TFIdeal = { compute: computeIdeal, num: num };

  var out = document.getElementById('idealResult');
  if (!out) return;
  var hEl = document.getElementById('idealHeight');
  var sEl = document.getElementById('idealSex');

  function run() {
    if (!hEl.value.trim()) {
      out.className = 'result';
      out.textContent = 'اكتب الطول لتظهر النتيجة.';
      return;
    }
    var h = num(hEl.value);
    if (isNaN(h) || h <= 0) {
      out.className = 'result err';
      out.textContent = 'الطول لازم يكون رقماً أكبر من صفر.';
      return;
    }
    if (h < 120 || h > 230) {
      out.className = 'result err';
      out.textContent = 'الطول خارج المدى المتوقع (120 إلى 230 سم). راجع الرقم.';
      return;
    }
    var r = computeIdeal(h, sEl.value);
    out.className = 'result ok';
    out.innerHTML =
      '<span class="kv" style="border:0;padding:0"><span>المدى الصحي لطول ' + fmt(h, 0) + ' سم</span></span>' +
      '<span class="big"><span dir="ltr">' + fmt(r.lowKg, 1) + ' – ' + fmt(r.highKg, 1) + '</span> كجم</span>' +
      '<div class="kv"><span>بالرطل</span><b><span dir="ltr">' + fmt(r.lowLb, 0) + ' – ' + fmt(r.highLb, 0) + '</span> رطل</b></div>' +
      (r.devineKg === null
        ? '<p class="note">معادلة ديفاين المرجعية مبنية لأطوال 152 سم وأكثر، فالأداة تعرض المدى الصحي فقط لطولك.</p>'
        : '<div class="kv"><span>وزن مرجعي (ديفاين)</span><b>' + fmt(r.devineKg, 1) + ' كجم</b></div>') +
      '<p class="note">المدى الصحي هو الوزن الذي يعطي مؤشر كتلة جسم بين 18.5 و24.9. ' +
      'الوزن المرجعي بمعادلة ديفاين رقم إحصائي قديم، وليس هدفاً شخصياً. ' +
      'هذه معلومات عامة وليست تشخيصاً ولا بديلاً عن استشارة الطبيب.</p>';
  }
  [hEl, sEl].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  run();
})();
