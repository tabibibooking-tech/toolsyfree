/* اختبارات حاسبة الوزن المثالي — تشغيل: node assets/tools/ideal-weight.test.js */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ideal-weight.js'), 'utf8');
global.window = {};
global.document = { getElementById: () => null };
eval(src);
const I = window.TFIdeal;

let pass = 0, fail = 0;
function chk(name, got, want, tol) {
  const ok = (got === null && want === null) || (got !== null && want !== null && Math.abs(got - want) <= (tol || 0.01));
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + ' -> ' + (got === null ? 'null' : got.toFixed(3)) + ' (want ' + want + ')');
  ok ? pass++ : fail++;
}

// المدى الصحي = 18.5 و24.9 × مربع الطول بالمتر
chk('175cm healthy low', I.compute(175, 'male').lowKg, 56.66, 0.01);
chk('175cm healthy high', I.compute(175, 'male').highKg, 76.26, 0.01);
chk('160cm healthy low', I.compute(160, 'female').lowKg, 47.36, 0.01);
chk('160cm healthy high', I.compute(160, 'female').highKg, 63.74, 0.01);
chk('190cm healthy low', I.compute(190, 'male').lowKg, 66.79, 0.01);

// ديفاين: رجال 50 + 2.3 لكل بوصة فوق 5 أقدام، نساء 45.5 + 2.3
// 175 سم = 68.897 بوصة، فوق الخمس أقدام بـ 8.897
chk('175cm devine male', I.compute(175, 'male').devineKg, 70.47, 0.02);
chk('175cm devine female', I.compute(175, 'female').devineKg, 65.97, 0.02);
chk('160cm devine female', I.compute(160, 'female').devineKg, 52.38, 0.02);
chk('152.4cm devine male', I.compute(152.4, 'male').devineKg, 50.0, 0.001);
chk('190cm devine male', I.compute(190, 'male').devineKg, 84.05, 0.02);

// أقصر من 5 أقدام: لا نعرض رقم ديفاين
chk('150cm devine null', I.compute(150, 'female').devineKg, null);

// مدخلات غير صالحة
chk('zero height', I.compute(0, 'male'), null);
chk('negative height', I.compute(-170, 'male'), null);
chk('NaN height', I.compute(NaN, 'male'), null);

// الأرقام العربية تُقرأ
chk('arabic-indic digits', I.num('١٧٥'), 175);
chk('arabic decimal separator', I.num('175\u066B5'), 175.5);

// التحويل للرطل
chk('175cm healthy low in lb', I.compute(175, 'male').lowLb, 124.9, 0.2);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
