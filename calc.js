/* FasalLedger — calc.js
 * Pure calculation functions only: no DOM, no storage, no strings.
 * Covered by assertions in tests.html.
 * Exposed as window.Calc.
 */
(function (global) {
  'use strict';

  /* 1 acre = 100 decimals (shotok); 1 hectare = 2.47105 acres.
   * 1 bigha = 33 decimals by default — user-editable in settings (decimalsPerBigha). */
  var ACRES_PER_HECTARE = 2.47105;
  var DECIMALS_PER_ACRE = 100;
  var DEFAULT_DECIMALS_PER_BIGHA = 33;

  var CATS = ['seed', 'fertilizer', 'irrigation', 'labor', 'other'];

  function num(x) {
    var n = typeof x === 'number' ? x : parseFloat(x);
    return isFinite(n) ? n : 0;
  }

  /* ---------- land units ---------- */

  function areaToDecimals(value, unit, decimalsPerBigha) {
    var v = Number(value);
    if (!isFinite(v) || v < 0) return NaN;
    switch (unit) {
      case 'decimal': return v;
      case 'acre': return v * DECIMALS_PER_ACRE;
      case 'hectare': return v * ACRES_PER_HECTARE * DECIMALS_PER_ACRE;
      case 'bigha': return v * (Number(decimalsPerBigha) || DEFAULT_DECIMALS_PER_BIGHA);
      default: return NaN;
    }
  }

  function convertArea(value, fromUnit, toUnit, decimalsPerBigha) {
    var dec = areaToDecimals(value, fromUnit, decimalsPerBigha);
    if (isNaN(dec)) return NaN;
    switch (toUnit) {
      case 'decimal': return dec;
      case 'acre': return dec / DECIMALS_PER_ACRE;
      case 'hectare': return dec / (ACRES_PER_HECTARE * DECIMALS_PER_ACRE);
      case 'bigha': return dec / (Number(decimalsPerBigha) || DEFAULT_DECIMALS_PER_BIGHA);
      default: return NaN;
    }
  }

  function areaInBigha(plot, decimalsPerBigha) {
    return convertArea(plot.areaValue, plot.areaUnit, 'bigha', decimalsPerBigha);
  }

  /* ---------- expenses ---------- */

  function totalExpenses(expenses) {
    return (expenses || []).reduce(function (s, e) { return s + num(e.amount); }, 0);
  }

  function expensesByCategory(expenses) {
    var out = { seed: 0, fertilizer: 0, irrigation: 0, labor: 0, other: 0 };
    (expenses || []).forEach(function (e) {
      if (out.hasOwnProperty(e.category)) out[e.category] += num(e.amount);
      else out.other += num(e.amount);
    });
    return out;
  }

  function costPerBigha(totalCost, areaBigha) {
    return areaBigha > 0 ? totalCost / areaBigha : NaN;
  }

  /* ---------- sales / income ---------- */

  function realizedRevenue(sales) {
    return (sales || []).reduce(function (s, x) { return s + num(x.kg) * num(x.price); }, 0);
  }

  function soldKg(sales) {
    return (sales || []).reduce(function (s, x) { return s + num(x.kg); }, 0);
  }

  function avgPricePerKg(sales) {
    var kg = soldKg(sales);
    return kg > 0 ? realizedRevenue(sales) / kg : NaN;
  }

  function expectedYieldKg(plot, decimalsPerBigha) {
    var bigha = areaInBigha(plot, decimalsPerBigha);
    return num(plot.expectedYieldPerBigha) * bigha;
  }

  function expectedRevenue(plot, decimalsPerBigha) {
    return expectedYieldKg(plot, decimalsPerBigha) * num(plot.expectedPrice);
  }

  /* Real sales when present, otherwise the expected estimate. */
  function revenueUsed(plot, decimalsPerBigha) {
    return (plot.sales && plot.sales.length) ? realizedRevenue(plot.sales) : expectedRevenue(plot, decimalsPerBigha);
  }

  function unsoldKg(plot, decimalsPerBigha) {
    return Math.max(0, expectedYieldKg(plot, decimalsPerBigha) - soldKg(plot.sales || []));
  }

  function unsoldValue(plot, decimalsPerBigha) {
    return unsoldKg(plot, decimalsPerBigha) * num(plot.expectedPrice);
  }

  /* ---------- profit & break-even ---------- */

  function netProfit(revenue, totalCost) {
    return revenue - totalCost;
  }

  function perBigha(value, areaBigha) {
    return areaBigha > 0 ? value / areaBigha : NaN;
  }

  function breakEvenYieldKg(totalCost, pricePerKg) {
    return pricePerKg > 0 ? totalCost / pricePerKg : NaN;
  }

  function breakEvenPrice(totalCost, totalYieldKg) {
    return totalYieldKg > 0 ? totalCost / totalYieldKg : NaN;
  }

  /* ---------- budget vs actual ----------
   * level: 'ok' | 'warn' (>= 90% used) | 'over' (> 100%) | 'unbudgeted' (no budget, spending exists). */

  function budgetLevel(budget, spent) {
    if (budget > 0) {
      var pct = spent / budget;
      if (pct >= 1) return 'over';
      if (pct >= 0.9) return 'warn';
      return 'ok';
    }
    return spent > 0 ? 'unbudgeted' : 'ok';
  }

  function budgetStatus(budget, spentByCat) {
    var categories = {}, totalBudget = 0, totalSpent = 0;
    CATS.forEach(function (c) {
      var b = num(budget ? budget[c] : 0);
      var s = num(spentByCat ? spentByCat[c] : 0);
      totalBudget += b; totalSpent += s;
      categories[c] = {
        budget: b,
        spent: s,
        pct: b > 0 ? s / b : null,
        remaining: b - s,
        level: budgetLevel(b, s)
      };
    });
    return {
      categories: categories,
      total: {
        budget: totalBudget,
        spent: totalSpent,
        pct: totalBudget > 0 ? totalSpent / totalBudget : null,
        remaining: totalBudget - totalSpent,
        level: budgetLevel(totalBudget, totalSpent)
      }
    };
  }

  /* ---------- dadon / credit ----------
   * Simple interest on the borrowed principal, accrued day-by-day
   * (365-day year) from the borrow date up to the earlier of today and
   * the due date. Repayment reduces the principal balance. */

  function dayDiff(fromISO, toISO) {
    var a = Date.parse(fromISO), b = Date.parse(toISO);
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.round((b - a) / 86400000);
  }

  function accruedInterest(principal, ratePct, fromISO, toISO) {
    var P = num(principal), r = num(ratePct);
    if (P <= 0 || r <= 0) return 0;
    var days = dayDiff(fromISO, toISO);
    if (days <= 0) return 0;
    return P * (r / 100) * (days / 365);
  }

  function creditOutstanding(credits, todayISO) {
    var loans = (credits || []).map(function (c) {
      var P = num(c.amount);
      var repaid = num(c.repaid);
      var end = (c.dueDate && c.dueDate < todayISO) ? c.dueDate : todayISO;
      var interest = accruedInterest(P, c.rate, c.startDate, end);
      var balance = Math.max(0, P - repaid);
      var overdue = !!(c.dueDate && c.dueDate < todayISO && balance > 0);
      return {
        id: c.id, lender: c.lender, amount: P, rate: num(c.rate),
        startDate: c.startDate, dueDate: c.dueDate, repaid: repaid,
        interest: interest, balance: balance, outstanding: balance + interest, overdue: overdue
      };
    });
    var total = { principal: 0, repaid: 0, interest: 0, outstanding: 0, overdueCount: 0 };
    loans.forEach(function (l) {
      total.principal += l.amount;
      total.repaid += l.repaid;
      total.interest += l.interest;
      total.outstanding += l.outstanding;
      if (l.overdue) total.overdueCount++;
    });
    return { loans: loans, total: total };
  }

  /* ---------- fertilizer helper ----------
   * Indicative urea/TSP/MoP amounts for a crop template and an area,
   * priced with user-entered per-kg prices. */

  function fertilizerPlan(template, areaBigha, prices) {
    var doses = (template && template.indicative && template.indicative.fertilizerKgPerBigha) || {};
    var p = prices || {};
    var keys = ['urea', 'tsp', 'mop'];
    var items = keys.map(function (k) {
      var kg = num(doses[k]) * areaBigha;
      var price = num(p[k]);
      return { key: k, kg: kg, pricePerKg: price, cost: kg * price };
    });
    var total = items.reduce(function (s, it) { return s + it.cost; }, 0);
    return { items: items, total: total, areaBigha: areaBigha };
  }

  /* ---------- what-if sensitivity ----------
   * Applies factors to the expected yield and price; costs stay fixed. */

  function whatIfRevenue(plot, decimalsPerBigha, yieldFactor, priceFactor) {
    return expectedYieldKg(plot, decimalsPerBigha) * yieldFactor * num(plot.expectedPrice) * priceFactor;
  }

  function whatIfNet(plot, decimalsPerBigha, totalCost, yieldFactor, priceFactor) {
    return whatIfRevenue(plot, decimalsPerBigha, yieldFactor, priceFactor) - totalCost;
  }

  function profitGrid(plot, decimalsPerBigha, totalCost, stepsY, stepsP) {
    stepsY = stepsY || [-0.3, -0.15, 0, 0.15, 0.3];
    stepsP = stepsP || [-0.3, -0.15, 0, 0.15, 0.3];
    return stepsY.map(function (sy) {
      return stepsP.map(function (sp) {
        return whatIfNet(plot, decimalsPerBigha, totalCost, 1 + sy, 1 + sp);
      });
    });
  }

  global.Calc = {
    CATS: CATS,
    DEFAULT_DECIMALS_PER_BIGHA: DEFAULT_DECIMALS_PER_BIGHA,
    areaToDecimals: areaToDecimals,
    convertArea: convertArea,
    areaInBigha: areaInBigha,
    totalExpenses: totalExpenses,
    expensesByCategory: expensesByCategory,
    costPerBigha: costPerBigha,
    realizedRevenue: realizedRevenue,
    soldKg: soldKg,
    avgPricePerKg: avgPricePerKg,
    expectedYieldKg: expectedYieldKg,
    expectedRevenue: expectedRevenue,
    revenueUsed: revenueUsed,
    unsoldKg: unsoldKg,
    unsoldValue: unsoldValue,
    netProfit: netProfit,
    perBigha: perBigha,
    breakEvenYieldKg: breakEvenYieldKg,
    breakEvenPrice: breakEvenPrice,
    budgetLevel: budgetLevel,
    budgetStatus: budgetStatus,
    dayDiff: dayDiff,
    accruedInterest: accruedInterest,
    creditOutstanding: creditOutstanding,
    fertilizerPlan: fertilizerPlan,
    whatIfRevenue: whatIfRevenue,
    whatIfNet: whatIfNet,
    profitGrid: profitGrid
  };
})(typeof window !== 'undefined' ? window : this);
