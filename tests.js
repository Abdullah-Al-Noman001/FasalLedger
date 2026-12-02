/* FasalLedger — tests.js
 * Plain assertions against the pure functions in calc.js (plus i18n
 * dictionary parity and template shape checks). No framework, no build.
 */
(function () {
  'use strict';

  /* Follow the app's saved language if present (read-only, safe). */
  try {
    var raw = localStorage.getItem('fasalledger.v3');
    if (raw) {
      var s = JSON.parse(raw);
      if (s && (s.lang === 'en' || s.lang === 'bn')) I18N.setLang(s.lang);
    }
  } catch (e) { /* ignore */ }

  document.title = I18N.t('tests.title');
  document.documentElement.setAttribute('lang', I18N.getLang());
  I18N.applyStatic(document);

  var t = I18N.t;
  var C = window.Calc, I = window.I18N, T = window.Templates;
  var rows = [];

  function check(name, expected, actual, tol) {
    var pass = tol ? Math.abs(expected - actual) <= tol : expected === actual;
    rows.push({ name: name, expected: expected, actual: actual, pass: pass });
  }

  /* ---- land unit conversion ---- */
  check('১ বিঘা = ৩৩ শতক (ডিফল্ট সেটিং)', 33, C.convertArea(1, 'bigha', 'decimal', 33));
  check('৩৩ শতক = ১ বিঘা', 1, C.convertArea(33, 'decimal', 'bigha', 33));
  check('১.৫ বিঘা = ৪৯.৫ শতক', 49.5, C.convertArea(1.5, 'bigha', 'decimal', 33));
  check('১ একর = ১০০ শতক', 100, C.convertArea(1, 'acre', 'decimal', 33));
  check('১ হেক্টর ≈ ২৪৭.১০৫ শতক', 247.105, C.convertArea(1, 'hectare', 'decimal', 33), 0.01);
  check('১ হেক্টর ≈ ২.৪৭১ একর', 2.47105, C.convertArea(1, 'hectare', 'acre', 33), 0.001);
  check('১ শতক ≈ ০.০০৪০৫ হেক্টর', 0.0040469, C.convertArea(1, 'decimal', 'hectare', 33), 0.0001);
  check('ব্যবহারকারী ১ বিঘা = ৪০ শতক সেট করলে', 40, C.convertArea(1, 'bigha', 'decimal', 40));
  check('৪০ শতক সেটিংয়ে ৪০ শতক = ১ বিঘা', 1, C.convertArea(40, 'decimal', 'bigha', 40));

  /* ---- expenses ---- */
  check('মোট খরচ = যোগফল', 1300, C.totalExpenses([{ amount: 1000 }, { amount: 300 }]));
  check('খাতভিত্তিক খরচ (সার = ৩০০)', 300, C.expensesByCategory([{ category: 'fertilizer', amount: 300 }, { category: 'seed', amount: 120 }]).fertilizer);
  check('অজানা খাত অন্যান্যে যায়', 90, C.expensesByCategory([{ category: 'unknown', amount: 90 }]).other);
  check('প্রতি বিঘায় খরচ = খরচ / বিঘা', 500, C.costPerBigha(1000, 2));

  /* ---- sales / income ---- */
  var sales = [{ kg: 10, price: 25 }, { kg: 2, price: 30 }];
  check('বাস্তব আয় = ১০×২৫ + ২×৩০', 310, C.realizedRevenue(sales));
  check('মোট বিক্রি = ১২ কেজি', 12, C.soldKg(sales));
  check('গড় দাম = ৩১০/১২', 310 / 12, C.avgPricePerKg(sales), 0.001);

  var plot = { areaValue: 1.5, areaUnit: 'bigha', expectedYieldPerBigha: 650, expectedPrice: 26, sales: [{ kg: 100, price: 20 }] };
  check('প্রত্যাশিত ফলন = ৬৫০ × ১.৫', 975, C.expectedYieldKg(plot, 33));
  check('প্রত্যাশিত আয় = ৯৭৫ × ২৬', 25350, C.expectedRevenue(plot, 33));
  check('বাকি ফসল = ৯৭৫ − ১০০', 875, C.unsoldKg(plot, 33));
  check('বাকি ফসলের দাম = ৮৭৫ × ২৬', 22750, C.unsoldValue(plot, 33));
  check('বিক্রি থাকলে আয় বাস্তব বিক্রি থেকে', 2000, C.revenueUsed(plot, 33));
  check('বিক্রি না থাকলে আয় প্রত্যাশিত অনুমান থেকে', 500, C.revenueUsed({ areaValue: 1, areaUnit: 'bigha', expectedYieldPerBigha: 100, expectedPrice: 5, sales: [] }, 33));

  /* ---- break-even & profit ---- */
  check('break-even ফলন = খরচ / দাম', 400, C.breakEvenYieldKg(10000, 25));
  check('break-even দাম = খরচ / ফলন', 20, C.breakEvenPrice(12000, 600));
  check('নিট লাভ = আয় − খরচ', 3000, C.netProfit(15000, 12000));
  check('প্রতি বিঘায় ভাগ', 1500, C.perBigha(3000, 2));
  check('দাম ০ হলে break-even NaN', true, isNaN(C.breakEvenYieldKg(100, 0)));

  /* ---- budget vs actual ---- */
  check('খরচ ৫০% → ঠিক আছে', 'ok', C.budgetLevel(100, 50));
  check('খরচ ৯০% → প্রায় শেষ (warn)', 'warn', C.budgetLevel(100, 90));
  check('খরচ ১০১% → বাজেট ছাড়িয়েছে', 'over', C.budgetLevel(100, 101));
  check('বাজেট ০, খরচ আছে → বাজেট নেই', 'unbudgeted', C.budgetLevel(0, 50));
  var bs = C.budgetStatus({ seed: 100, fertilizer: 200, irrigation: 0, labor: 0, other: 0 }, { seed: 90, fertilizer: 220, irrigation: 0, labor: 0, other: 0 });
  check('বাজেট স্ট্যাটাস: বীজ ৯০/১০০ → warn', 'warn', bs.categories.seed.level);
  check('বাজেট স্ট্যাটাস: সার ২২০/২০০ → over', 'over', bs.categories.fertilizer.level);
  check('বাকি = বাজেট − খরচ (ঋণাত্মক হলে ওভার)', -20, bs.categories.fertilizer.remaining);
  check('মোট বাজেট', 300, bs.total.budget);
  check('মোট খরচ', 310, bs.total.spent);

  /* ---- dadon / credit ---- */
  check('সুদ: ১০,০০০৳ × ১০% × ৩৬৫ দিন = ১,০০০৳', 1000, Math.round(C.accruedInterest(10000, 10, '2023-01-01', '2024-01-01')));
  check('সুদ: মেয়াদের পরে আর বাড়ে না', 11000, C.creditOutstanding([{ amount: 10000, rate: 10, startDate: '2023-01-01', dueDate: '2024-01-01', repaid: 0 }], '2026-06-01').total.outstanding, 0.5);
  var co = C.creditOutstanding([{ amount: 10000, rate: 10, startDate: '2023-01-01', dueDate: '2024-01-01', repaid: 3000 }], '2024-06-01');
  check('মেয়াদ পার হলে সুদ মেয়াদ পর্যন্ত জমে', 1000, Math.round(co.loans[0].interest));
  check('বাকি = (আসল − ফেরত) + সুদ', 8000, Math.round(co.loans[0].outstanding));
  check('মেয়াদ পার হলে overdue = true', true, co.loans[0].overdue);

  /* ---- fertilizer helper ---- */
  var tpl = T.crops.find(function (c) { return c.key === 'rice_aman'; });
  var fp = C.fertilizerPlan(tpl, 2, { urea: 20, tsp: 30, mop: 15 });
  check('ইউরিয়া = ২৮ কেজি/বিঘা × ২ বিঘা', 56, fp.items[0].kg);
  check('ইউরিয়া খরচ = ৫৬ × ২০৳', 1120, fp.items[0].cost);
  check('সারের মোট খরচ', 56 * 20 + 36 * 30 + 24 * 15, fp.total);

  /* ---- what-if ---- */
  check('what-if আয় = ৯৭৫ × ১.১ × ২৬ × ১.১', 975 * 1.1 * 26 * 1.1, C.whatIfRevenue(plot, 33, 1.1, 1.1), 0.01);
  check('what-if নিট = আয় − খরচ (৫০০−৫০০)', 0, C.whatIfNet({ areaValue: 1, areaUnit: 'bigha', expectedYieldPerBigha: 100, expectedPrice: 5 }, 33, 500, 1, 1));
  var grid = C.profitGrid({ areaValue: 1, areaUnit: 'bigha', expectedYieldPerBigha: 100, expectedPrice: 5 }, 33, 500);
  check('ছক ৫ × ৫ = ২৫ ঘর', 25, grid.length * grid[0].length);
  check('ছকের মাঝের ঘর = বর্তমান নিট (০)', 0, grid[2][2]);

  /* ---- i18n ---- */
  check('বাংলা সংখ্যা পড়া: ১২৩৪', 1234, I.parseNumber('১২৩৪'));
  check('ইংরেজি সংখ্যা পড়া: 1,234', 1234, I.parseNumber('1,234'));
  check('বাংলা দশমিক পড়া: ৩.৫', 3.5, I.parseNumber('৩.৫'));
  check('সংখ্যা → বাংলা অঙ্ক: 35 → ৩৫', '৩৫', I.toBanglaDigits('35'));
  var bnKeys = Object.keys(I.dict.bn).sort().join('|');
  var enKeys = Object.keys(I.dict.en).sort().join('|');
  check(t('tests.dictParity'), true, bnKeys === enKeys);
  check('অনুবাদে {placeholder} কাজ করে', 'সার খাতে মোট ৳১০', t('exp.catTotal', { cat: 'সার', money: '৳১০' }));

  /* ---- templates ---- */
  check(t('tests.templates'), true, T.crops.every(function (c) {
    var cats = Object.keys(c.indicative.costPerBigha);
    return cats.length === 5 && c.indicative.fertilizerKgPerBigha.urea > 0 && c.indicative.yieldKgPerBigha > 0;
  }));

  /* ---- render ---- */
  function render() {
    var tbody = document.getElementById('tbody');
    tbody.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      var tdName = document.createElement('td');
      tdName.textContent = r.name;
      var tdExp = document.createElement('td');
      tdExp.className = 'num';
      tdExp.textContent = (typeof r.expected === 'number') ? I.fmtNum(r.expected, { maximumFractionDigits: 4 }) : String(r.expected);
      var tdAct = document.createElement('td');
      tdAct.className = 'num';
      tdAct.textContent = (typeof r.actual === 'number') ? I.fmtNum(r.actual, { maximumFractionDigits: 4 }) : String(r.actual);
      var tdRes = document.createElement('td');
      var chip = document.createElement('span');
      chip.className = r.pass ? 'pass-chip' : 'fail-chip';
      chip.textContent = r.pass ? t('tests.pass') : t('tests.fail');
      tdRes.appendChild(chip);
      tr.appendChild(tdName); tr.appendChild(tdExp); tr.appendChild(tdAct); tr.appendChild(tdRes);
      tbody.appendChild(tr);
    });
    var passed = rows.filter(function (r) { return r.pass; }).length;
    var sum = document.getElementById('summary');
    sum.textContent = t('tests.total', { n: I.fmtNum(rows.length), p: I.fmtNum(passed) });
    sum.className = 'tests__summary ' + (passed === rows.length ? 'pos' : 'neg');
    /* also expose for console/devtools */
    window.__tests = { total: rows.length, passed: passed, failures: rows.filter(function (r) { return !r.pass; }) };
  }

  document.getElementById('rerun').addEventListener('click', function () { rows = []; render(); });
  render();
})();
