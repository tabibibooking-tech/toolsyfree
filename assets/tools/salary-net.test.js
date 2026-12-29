/* اختبارات حاسبة صافي الراتب — تشغيل: node assets/tools/salary-net.test.js */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'salary-net.js'), 'utf8');
global.window = {};
global.document = { getElementById: () => null };
eval(src);
const S = window.TFSalary;
const P = S.PRESETS.y2026;

let pass = 0, fail = 0;
function chk(name, got, want, tol) {
  const ok = Math.abs(got - want) <= (tol === undefined ? 0.01 : tol);
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + ' -> ' + got.toFixed(2) + ' (want ' + want + ')');
  ok ? pass++ : fail++;
}
function run(gross, allow, preset, over) {
  const p = preset || P;
  return S.compute(Object.assign({
    grossMonthly: gross, nonInsuranceMonthly: allow || 0,
    minWage: p.minWage, maxWage: p.maxWage, employeeRate: p.employeeRate, exemption: p.exemption
  }, over || {}));
}

// ١. مرتب 5,000: التأمينات 11% = 550، والدخل السنوي بعد الإعفاء 33,400 → تحت 40,000 فمفيش ضريبة
chk('5000 insurance', run(5000).insuranceMonthly, 550);
chk('5000 taxable', run(5000).taxableAnnual, 33400);
chk('5000 tax', run(5000).annualTax, 0);
chk('5000 net', run(5000).monthlyNet, 4450);

// ٢. مرتب 10,000: تأمينات 1,100، وعاء 86,800 → 1,500 + 2,250 + 3,360 = 7,110
chk('10000 taxable', run(10000).taxableAnnual, 86800);
chk('10000 annual tax', run(10000).annualTax, 7110);
chk('10000 monthly net', run(10000).monthlyNet, 8307.5);

// ٣. مرتب 30,000: أجر الاشتراك يتقفل على الحد الأقصى 16,700 → تأمينات 1,837
chk('30000 insurance base', run(30000).insuranceBase, 16700);
chk('30000 insurance', run(30000).insuranceMonthly, 1837);
chk('30000 taxable', run(30000).taxableAnnual, 317950);
chk('30000 annual tax', run(30000).annualTax, 56288.75);

// ٤. مرتب 100,000: الوعاء 1,157,950 → 400,000 × 22.5% + الباقي × 25%
chk('100000 taxable', run(100000).taxableAnnual, 1157950);
chk('100000 annual tax', run(100000).annualTax, 279487.5);

// ٥. سقوط الشريحة المعفاة: صافي 650,000 يبدأ من 10% على أول 55,000
const t650 = S.taxOn(650000);
chk('collapse 650k tax', t650.tax, 141250);
chk('collapse 650k first rate', t650.rows[0].rate, 0.10, 0.0001);

// ٦. قواعد 2027: الحد الأقصى 19,300 وحصة العامل 11.5%
const p27 = S.PRESETS.y2027;
chk('2027 base capped', run(20000, 0, p27).insuranceBase, 19300);
chk('2027 insurance', run(20000, 0, p27).insuranceMonthly, 2219.5);

// ٧. بدلات غير خاضعة للتأمين: 12,000 مرتب و2,000 بدل → أجر الاشتراك 10,000
const r7 = run(12000, 2000);
chk('allowance insurance base', r7.insuranceBase, 10000);
chk('allowance insurance', r7.insuranceMonthly, 1100);
chk('allowance annual tax', r7.annualTax, 11910);

// ٨. الحد الأدنى لأجر الاشتراك: مرتب 2,000 يتحسب على 2,700
chk('below-min base', run(2000).insuranceBase, 2700);

// ٩. مدخلات غير صالحة
chk('zero gross is null', run(0) === null ? 1 : 0, 1);
chk('negative gross is null', run(-500) === null ? 1 : 0, 1);

// ١٠. تقريب الوعاء لأقرب عشرة أقل
chk('round down to ten', run(9999).taxableAnnual % 10, 0);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
