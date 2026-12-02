/* FasalLedger — app.js
 * DOM layer only. Pure math lives in calc.js, strings in i18n.js,
 * crop templates in data/templates.js. No inline handlers; one delegated
 * listener. No globals leak (single IIFE).
 */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else e.setAttribute(k, v);
      });
    }
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  var ICONS = {
    up: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    down: '<path d="M12 5v14"/><path d="m5 12 7 7 7-7"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>',
    pencil: '<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 3 22l1.5-4.5Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mic: '<rect x="9.2" y="3" width="5.6" height="11" rx="2.8"/><path d="M6 12a6 6 0 0 0 12 0"/><path d="M12 18v3"/>',
    print: '<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v5H7z"/>',
    download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>',
    upload: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14"/>',
    warn: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5"/><path d="M12 17.6v.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };

  function icon(name, size) {
    size = size || 18;
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONS[name] + '</svg>';
  }

  /* i18n + formatting shortcuts */
  /* Locale-aware digit rendering: Bangla numerals in bn, ASCII in en. */
  function dg(x) { return I18N.getLang() === 'bn' ? toBangla(x) : String(x); }
  var t, N, M, D, P, parse, toBangla;
  function bindI18N() {
    t = I18N.t; N = I18N.fmtNum; M = I18N.fmtMoney; D = I18N.fmtDate;
    P = I18N.fmtPct; parse = I18N.parseNumber; toBangla = I18N.toBanglaDigits;
  }

  /* ---------- safe storage ---------- */
  var KEY = 'fasalledger.v3';
  var Store = {
    ok: function () {
      try { localStorage.setItem('fl.test', '1'); localStorage.removeItem('fl.test'); return true; } catch (e) { return false; }
    },
    get: function (k, fb) {
      try { var raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fb; } catch (e) { return fb; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
    }
  };

  /* ---------- state ---------- */
  var state = null;
  var activeTab = 'plots';
  var lastFertPlotId = null;   /* fert helper follows the active plot */
  var wiY = 0, wiP = 0;               /* what-if slider values, percent */
  var storageWarned = false;

  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function blankSettings() {
    return {
      decimalsPerBigha: 33,
      theme: 'system',
      fertPrices: { urea: Templates.defaultFertPrices.urea, tsp: Templates.defaultFertPrices.tsp, mop: Templates.defaultFertPrices.mop }
    };
  }

  function dpb() { var d = Number(state.settings.decimalsPerBigha); return isFinite(d) && d > 0 ? d : 33; }

  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* Sample data — demo quality, all numbers indicative. */
  function sampleData(lang) {
    function e(cat, date, note, amount) { return { id: uid(), category: cat, date: date, note: note, amount: amount }; }
    function s(date, kg, price, buyer) { return { id: uid(), date: date, kg: kg, price: price, buyer: buyer }; }
    function c(lender, amount, rate, start, due, repaid) { return { id: uid(), lender: lender, amount: amount, rate: rate, startDate: start, dueDate: due, repaid: repaid }; }
    var p1 = {
      id: 'p1', name: 'উত্তর মাঠ', areaValue: 1.5, areaUnit: 'bigha',
      season: 'aman', year: 2026, cropTemplate: 'rice_aman',
      expectedYieldPerBigha: 650, expectedPrice: 26,
      budget: { seed: 1200, fertilizer: 4800, irrigation: 1200, labor: 7500, other: 2250 },
      expenses: [
        e('seed', '2026-06-05', 'ধানের বীজ ও রোপা', 1200),
        e('fertilizer', '2026-07-18', 'ইউরিয়া + টিএসপি কেনা', 3600),
        e('labor', '2026-08-02', 'আগছা পরিষ্কার (নিকাই)', 3500),
        e('irrigation', '2026-08-12', 'পাম্প সেচ', 900),
        e('labor', '2026-11-25', 'কাটা-মাড়াই শ্রমিক', 4200)
      ],
      sales: [
        s('2026-11-29', 700, 26, 'পাইকার আলম মিয়া'),
        s('2026-12-01', 240, 30, 'কাচারি বাজার')
      ],
      credits: [
        c('দাদনদার রহিম', 8000, 10, '2026-06-05', '2026-12-31', 3000)
      ]
    };
    var p2 = {
      id: 'p2', name: 'দক্ষিণ মাঠ', areaValue: 3, areaUnit: 'bigha',
      season: 'boro', year: 2027, cropTemplate: 'rice_boro',
      expectedYieldPerBigha: 800, expectedPrice: 28,
      budget: { seed: 2700, fertilizer: 12000, irrigation: 10500, labor: 18000, other: 5400 },
      expenses: [
        e('seed', '2026-11-21', 'বীজ ও বীদ-তৈরি', 2600),
        e('fertilizer', '2026-11-28', 'ইউরিয়া + টিএসপি + এমওপি (আগাম কেনা)', 10800)
      ],
      sales: [],
      credits: []
    };
    var p3 = {
      id: 'p3', name: 'বাড়ির পাশে', areaValue: 50, areaUnit: 'decimal',
      season: 'rabi', year: 2026, cropTemplate: 'potato',
      expectedYieldPerBigha: 3200, expectedPrice: 18,
      budget: { seed: 12000, fertilizer: 6800, irrigation: 3800, labor: 7600, other: 3800 },
      expenses: [
        e('seed', '2026-10-18', 'নাবি আলুর বীজ', 12500),
        e('fertilizer', '2026-11-05', 'সার কেনা', 4500),
        e('irrigation', '2026-11-20', 'সেচ', 2000)
      ],
      sales: [
        s('2026-11-27', 900, 16, 'নাবি আলু — পাইকার'),
        s('2026-12-01', 600, 18, 'হাট — বারোইয়ারহাট')
      ],
      credits: []
    };
    return { version: 3, lang: lang || 'bn', settings: blankSettings(), currentPlotId: 'p1', plots: [p1, p2, p3] };
  }

  function normPlot(p) {
    p.id = p.id || uid();
    p.name = String(p.name || '');
    p.areaValue = Number(p.areaValue) > 0 ? Number(p.areaValue) : 1;
    p.areaUnit = ['bigha', 'decimal', 'acre', 'hectare'].indexOf(p.areaUnit) >= 0 ? p.areaUnit : 'bigha';
    p.season = ['aman', 'boro', 'aus', 'rabi', 'other'].indexOf(p.season) >= 0 ? p.season : 'other';
    p.year = Number(p.year) || 2026;
    p.cropTemplate = p.cropTemplate || 'custom';
    p.expectedYieldPerBigha = Number(p.expectedYieldPerBigha) || 0;
    p.expectedPrice = Number(p.expectedPrice) || 0;
    p.budget = p.budget || {};
    ['seed', 'fertilizer', 'irrigation', 'labor', 'other'].forEach(function (c) {
      p.budget[c] = Number(p.budget[c]) || 0;
    });
    p.expenses = Array.isArray(p.expenses) ? p.expenses : [];
    p.sales = Array.isArray(p.sales) ? p.sales : [];
    p.credits = Array.isArray(p.credits) ? p.credits : [];
    return p;
  }

  function normState(raw, fbLang) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.plots)) return null;
    var s = {
      version: 3,
      lang: raw.lang === 'en' ? 'en' : 'bn',
      settings: blankSettings(),
      currentPlotId: raw.currentPlotId || null,
      plots: raw.plots.map(normPlot)
    };
    if (raw.settings) {
      if (Number(raw.settings.decimalsPerBigha) > 0) s.settings.decimalsPerBigha = Number(raw.settings.decimalsPerBigha);
      if (['system','light','dark'].indexOf(raw.settings.theme) >= 0) s.settings.theme = raw.settings.theme;
      if (raw.settings.fertPrices) {
        ['urea', 'tsp', 'mop'].forEach(function (k) {
          if (Number(raw.settings.fertPrices[k]) >= 0) s.settings.fertPrices[k] = Number(raw.settings.fertPrices[k]);
        });
      }
    }
    if (raw.lang) s.lang = raw.lang === 'en' ? 'en' : 'bn';
    if (!s.plots.some(function (p) { return p.id === s.currentPlotId; })) s.currentPlotId = s.plots.length ? s.plots[0].id : null;
    return s;
  }

  function load() {
    var raw = Store.get(KEY, null);
    var s = normState(raw, 'bn');
    if (!s) s = sampleData('bn');
    return s;
  }

  function save() {
    var ok = Store.set(KEY, state);
    if (!ok && !storageWarned) {
      storageWarned = true;
      var w = $('#storageWarn'); if (w) w.hidden = false;
      toast('toast.storage', null, 4000);
    }
    return ok;
  }

  /* ---------- derived values ---------- */
  function currentPlot() {
    if (!state.plots.length) return null;
    return state.plots.find(function (p) { return p.id === state.currentPlotId; }) || state.plots[0];
  }

  function bigha(p) { return Calc.areaInBigha(p, dpb()); }
  function cost(p) { return Calc.totalExpenses(p.expenses); }
  function revenue(p) { return Calc.revenueUsed(p, dpb()); }
  function net(p) { return Calc.netProfit(revenue(p), cost(p)); }
  function creditInfo(p) { return Calc.creditOutstanding(p.credits, todayISO()); }
  function templateOf(p) {
    return Templates.crops.find(function (c) { return c.key === p.cropTemplate; }) || null;
  }
  function cropName(p) {
    var tpl = templateOf(p);
    return tpl ? tpl.name[I18N.getLang()] : t('plotForm.template.custom');
  }

  /* ---------- toasts ---------- */
  function toast(key, vars, ms) {
    var ul = $('#toasts');
    var li = el('li', { class: 'toast', text: t(key, vars) });
    ul.appendChild(li);
    setTimeout(function () { li.remove(); }, ms || 2600);
  }

  /* ---------- tabs ---------- */
  function setTab(name) {
    activeTab = name;
    ['plots', 'expenses', 'sales', 'report'].forEach(function (n) {
      $('#view-' + n).hidden = (n !== name);
      var b = $('#tab-' + n);
      b.setAttribute('aria-selected', String(n === name));
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- static selects ---------- */
  var SEASONS = ['aman', 'boro', 'aus', 'rabi', 'other'];
  var UNITS = ['bigha', 'decimal', 'acre', 'hectare'];
  var CATS = Calc.CATS;

  function fillSelect(sel, items, keepValue) {
    var prev = keepValue ? sel.value : null;
    sel.innerHTML = '';
    items.forEach(function (it) {
      sel.appendChild(el('option', { value: it.v, text: it.label }));
    });
    if (prev !== null && prev !== '') {
      sel.value = prev;
      if (sel.value !== prev) sel.value = items.length ? items[0].v : '';
    }
  }

  function buildStaticOptions() {
    fillSelect($('#pfSeason'), SEASONS.map(function (s) { return { v: s, label: t('season.' + s) }; }), true);
    fillSelect($('#pfUnit'), UNITS.map(function (u) { return { v: u, label: t('unit.' + u) }; }), true);
    fillSelect($('#efCat'), CATS.map(function (c) { return { v: c, label: t('cat.' + c) }; }), true);
    fillSelect($('#pfTemplate'), Templates.crops.map(function (c) { return { v: c.key, label: c.name[I18N.getLang()] }; }).concat([{ v: 'custom', label: t('plotForm.template.custom') }]), true);
    fillSelect($('#fertCrop'), Templates.crops.map(function (c) { return { v: c.key, label: c.name[I18N.getLang()] }; }), true);
  }

  /* ---------- pickers ---------- */
  function fillPickers() {
    var opts = state.plots.map(function (p) {
      return { v: p.id, label: p.name + ' — ' + t('season.' + p.season) + ' ' + dg(String(p.year)) };
    });
    if (!opts.length) opts = [{ v: '', label: '—' }];
    [$('#pickerExp'), $('#pickerSales'), $('#pickerReport')].forEach(function (sel) {
      var prev = sel.value;
      fillSelect(sel, opts, false);
      if (prev && opts.some(function (o) { return o.v === prev; })) sel.value = prev;
      else sel.value = state.currentPlotId || '';
    });
  }

  /* ---------- plots view ---------- */
  function renderPlotTiles() {
    var wrap = $('#plotField');
    wrap.innerHTML = '';
    if (!state.plots.length) {
      var box = el('div', { class: 'empty', role: 'note' });
      box.appendChild(el('p', { class: 'empty__title', text: t('plots.empty.title') }));
      box.appendChild(el('p', { class: 'empty__hint', text: t('plots.empty.hint') }));
      wrap.appendChild(box);
      return;
    }
    var maxB = Math.max.apply(null, state.plots.map(bigha).filter(isFinite)) || 1;
    state.plots.forEach(function (p) {
      var share = bigha(p) / (maxB || 1);
      /* Tile width encodes relative area: no grow (so a lone tile on a row
       * stays narrow), shrink allowed, basis spans ~92–170px so 2 tiles
       * share a row on 360px phones — a mosaic, not a stacked list. */
      var basis = Math.round(58 + share * 112);
      var b = el('button', {
        class: 'plot-tile s-' + p.season,
        type: 'button',
        'data-action': 'plot-select',
        'data-id': p.id,
        style: 'flex: 0 1 ' + basis + 'px'
      });
      b.setAttribute('aria-current', p.id === state.currentPlotId ? 'true' : 'false');
      var areaLabel = N(p.areaValue, { maximumFractionDigits: 2 }) + ' ' + t('unit.' + p.areaUnit);
      var seasonLabel = t('season.' + p.season) + ' ' + dg(String(p.year));
      b.setAttribute('aria-label', p.name + ', ' + areaLabel + ', ' + seasonLabel);
      b.appendChild(el('span', { class: 'plot-tile__band', 'aria-hidden': 'true' }));
      b.appendChild(el('span', { class: 'plot-tile__name', text: p.name }));
      b.appendChild(el('span', { class: 'plot-tile__meta', text: areaLabel + ' · ' + seasonLabel }));
      var nv = net(p);
      var nvTxt = (nv >= 0 ? t('plot.result.word.profit') : t('plot.result.word.loss')) + ' ' + M(nv / (bigha(p) || 1), 0) + '/' + t('common.bigha');
      b.appendChild(el('span', { class: 'plot-tile__net ' + (nv >= 0 ? 'net--pos' : 'net--neg'), text: (nv >= 0 ? '▲ ' : '▼ ') + nvTxt }));
      wrap.appendChild(b);
    });
  }

  /* Hero result strip: what the farmer earns per bigha after all costs,
   * in large Bangla numerals, always above the fold on the plots view. */
  function renderPlotStrip() {
    var box = $('#plotStrip');
    if (!box) return;
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) return;
    var nb = bigha(p) || 1;
    var nv = net(p);
    var perB = Calc.perBigha(nv, nb);
    var basisRealized = !!(p.sales && p.sales.length);

    var strip = el('section', {
      class: 'result-strip ' + (nv >= 0 ? 'result-strip--pos' : 'result-strip--neg'),
      'aria-label': t('plot.summary')
    });
    var main = el('div', { class: 'result-strip__main' });
    var ic = el('span', { class: 'result-strip__icon', 'aria-hidden': 'true' });
    ic.innerHTML = icon(nv >= 0 ? 'up' : 'down', 34);
    main.appendChild(ic);
    var labelWrap = el('span');
    labelWrap.appendChild(el('span', {
      class: 'result-strip__label',
      text: p.name + ' · ' + (nv >= 0 ? t('plot.result.profitPerBigha') : t('plot.result.lossPerBigha'))
    }));
    labelWrap.appendChild(el('span', { class: 'result-strip__money', text: M(perB) }));
    main.appendChild(labelWrap);
    strip.appendChild(main);
    strip.appendChild(el('p', {
      class: 'result-strip__sub',
      text: t('plot.result.totalPrefix', {
        word: nv >= 0 ? t('plot.result.word.profit') : t('plot.result.word.loss'),
        money: M(nv)
      }) + ' · ' + t(basisRealized ? 'plot.result.basis.realized' : 'plot.result.basis.expected')
    }));
    box.appendChild(strip);
  }

  function renderPlotDetail() {
    var box = $('#plotDetail');
    box.innerHTML = '';
    renderPlotStrip();
    var p = currentPlot();
    if (!p) return;
    var nb = bigha(p) || 1;
    var nv = net(p);

    /* --- header row --- */
    var head = el('div', { class: 'detail-head' });
    head.appendChild(el('h3', { class: 'detail-head__name', text: p.name }));
    head.appendChild(el('p', {
      class: 'detail-head__meta',
      text: cropName(p) + ' · ' + t('season.' + p.season) + ' ' + dg(String(p.year)) +
        ' · ' + t('plot.areaEq', { b: N(nb, { maximumFractionDigits: 2 }), d: N(nb * dpb(), { maximumFractionDigits: 1 }) })
    }));
    var btnRow = el('div', { class: 'detail-head__btns' });
    var editBtn = el('button', { class: 'btn btn--secondary', type: 'button', 'data-action': 'plot-edit', 'data-id': p.id });
    editBtn.innerHTML = icon('pencil', 16);
    editBtn.appendChild(el('span', { text: t('plot.edit') }));
    var delBtn = el('button', { class: 'btn btn--danger', type: 'button', 'data-action': 'plot-delete', 'data-id': p.id });
    delBtn.innerHTML = icon('trash', 16);
    delBtn.appendChild(el('span', { text: t('plot.delete') }));
    btnRow.appendChild(editBtn); btnRow.appendChild(delBtn);
    head.appendChild(btnRow);
    box.appendChild(head);

    /* --- quick stats --- */
    var stats = el('div', { class: 'stat-row' });
    function stat(label, value, wide) {
      var s = el('div', { class: 'stat' + (wide ? ' stat--wide' : '') });
      s.appendChild(el('span', { class: 'stat__label', text: label }));
      s.appendChild(el('span', { class: 'stat__value', text: value }));
      return s;
    }
    stats.appendChild(stat(t('plot.stats.cost'), M(cost(p))));
    stats.appendChild(stat(t('plot.stats.revenue'), M(revenue(p))));
    stats.appendChild(stat(t('plot.stats.expectedCrop'), N(Calc.expectedYieldKg(p, dpb()), { maximumFractionDigits: 1 }) + ' ' + t('common.kg')));
    stats.appendChild(stat(t('plot.stats.sold'), N(Calc.soldKg(p.sales), { maximumFractionDigits: 1 }) + ' ' + t('common.kg')));
    stats.appendChild(stat(t('plot.stats.unsold'), N(Calc.unsoldKg(p, dpb()), { maximumFractionDigits: 1 }) + ' ' + t('common.kg')));
    var cr = creditInfo(p);
    stats.appendChild(stat(t('plot.stats.dadon'), cr.total.outstanding > 0 ? M(cr.total.outstanding) : '—'));
    if (cr.total.outstanding > 0) {
      stats.appendChild(stat(t('plot.stats.afterDadon'), M(nv - cr.total.outstanding), true));
    }
    box.appendChild(stats);

    /* --- dadon list --- */
    var creditPanel = el('section', { class: 'panel', 'aria-labelledby': 'creditPanelTitle' });
    creditPanel.appendChild(el('h3', { id: 'creditPanelTitle', text: t('credit.title') }));
    creditPanel.appendChild(el('p', { class: 'panel-hint', text: t('credit.hint') }));
    if (cr.loans.length) {
      var list = el('div', { class: 'ledger' });
      cr.loans.forEach(function (l) {
        var row = el('div', { class: 'ledger-row' });
        var mainCol = el('div');
        var top = el('div', { class: 'ledger-row__top' });
        top.appendChild(el('span', { class: 'ledger-row__date', text: l.lender }));
        if (l.overdue) top.appendChild(el('span', { class: 'chip chip--overdue', text: t('credit.overdue') }));
        mainCol.appendChild(top);
        mainCol.appendChild(el('p', {
          class: 'ledger-row__note',
          text: M(l.amount) + ' · ' + dg(String(l.rate || 0)) + '% · ' +
            (l.dueDate ? (t('credit.col.due') + ': ' + D(l.dueDate)) : '') +
            ' · ' + t('credit.balance') + ' ' + M(l.balance)
        }));
        mainCol.appendChild(el('p', {
          class: 'ledger-row__sum',
          text: t('credit.interest') + ' ' + M(l.interest) + ' → ' + t('credit.col.outstanding') + ' ' + M(l.outstanding)
        }));
        row.appendChild(mainCol);
        row.appendChild(el('span', { class: 'ledger-row__amount', text: M(l.outstanding) }));
        var del = el('button', { class: 'icon-btn', type: 'button', 'data-action': 'credit-del', 'data-id': l.id, 'data-plot': p.id, 'aria-label': t('common.delete') });
        del.innerHTML = icon('trash', 16);
        row.appendChild(del);
        list.appendChild(row);
      });
      creditPanel.appendChild(list);
      creditPanel.appendChild(el('div', { class: 'credit-total' })).appendChild(el('span', { text: t('credit.totalOut') }));
      creditPanel.lastChild.appendChild(el('span', { text: M(cr.total.outstanding) }));
    } else {
      var eBox = el('div', { class: 'empty' });
      eBox.appendChild(el('p', { class: 'empty__title', text: t('credit.empty.title') }));
      eBox.appendChild(el('p', { class: 'empty__hint', text: t('credit.empty.hint') }));
      creditPanel.appendChild(eBox);
    }
    var addCredit = el('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-action': 'credit-add' });
    addCredit.innerHTML = icon('plus', 16);
    addCredit.appendChild(el('span', { text: t('credit.add') }));
    creditPanel.appendChild(addCredit);
    box.appendChild(creditPanel);
  }

  /* ---------- expenses view ---------- */
  function renderExpensesView() {
    renderExpStats();
    renderBudget();
    renderFertResult();
    renderExpenseList();
  }

  function renderExpStats() {
    var box = $('#expStats');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(box); return; }
    var nb = bigha(p) || 1;
    var row = el('div', { class: 'stat-row' });
    function stat(label, value) {
      var s = el('div', { class: 'stat' });
      s.appendChild(el('span', { class: 'stat__label', text: label }));
      s.appendChild(el('span', { class: 'stat__value', text: value }));
      row.appendChild(s);
    }
    stat(t('exp.stats.spent'), M(cost(p)));
    stat(t('exp.stats.perBigha'), M(Calc.costPerBigha(cost(p), nb)));
    box.appendChild(row);
  }

  function renderNoPlot(box) {
    var b = el('div', { class: 'empty', role: 'note' });
    b.appendChild(el('p', { class: 'empty__title', text: t('plots.empty.title') }));
    b.appendChild(el('p', { class: 'empty__hint', text: t('plots.empty.hint') }));
    box.appendChild(b);
  }

  function renderBudget() {
    var body = $('#budgetBody');
    var warns = $('#budgetWarns');
    body.innerHTML = ''; warns.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(body); return; }

    var spent = Calc.expensesByCategory(p.expenses);
    var st = Calc.budgetStatus(p.budget, spent);

    /* warnings (aria: role=alert is on the container in markup) */
    CATS.forEach(function (c) {
      if (st.categories[c].level === 'warn') {
        warns.appendChild(el('p', { class: 'warn', text: t('budget.warn.cat', { cat: t('cat.' + c) }) }));
      }
    });
    if (st.total.level === 'warn') {
      warns.appendChild(el('p', { class: 'warn', text: t('budget.warn.total') }));
    }

    CATS.forEach(function (c) {
      var cs = st.categories[c];
      var row = el('div', { class: 'budget-row' });
      var head = el('div', { class: 'budget-row__head' });
      var chip = el('span', { class: 'chip chip--cat' });
      var dot = el('span', { class: 'chip__dot', 'aria-hidden': 'true' });
      dot.style.setProperty('--sc', catColor(c));
      chip.appendChild(dot);
      chip.appendChild(el('span', { text: t('cat.' + c) }));
      head.appendChild(chip);

      var inp = el('input', {
        class: 'budget-row__input', type: 'text', inputmode: 'decimal',
        id: 'budget-input-' + c, value: dg(String(cs.budget || 0)),
        'aria-label': t('cat.' + c) + ' — ' + t('budget.plan')
      });
      head.appendChild(inp);
      head.appendChild(statusChip(cs.level, c));
      row.appendChild(head);

      var pct = cs.budget > 0 ? Math.min(100, cs.spent / cs.budget * 100) : (cs.spent > 0 ? 100 : 0);
      var bar = el('div', { class: 'bar' });
      var fill = el('div', { class: 'bar__fill' + (cs.level === 'over' ? ' bar__fill--over' : cs.level === 'warn' ? ' bar__fill--warn' : cs.level === 'unbudgeted' ? ' bar__fill--unbudgeted' : '') });
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      row.appendChild(bar);

      var nums = t('budget.col.budget') + ' ' + M(cs.budget) + ' · ' + t('budget.spent') + ' ' + M(cs.spent) +
        (cs.level === 'over' ? ' · ' + t('budget.overBy', { money: M(cs.spent - cs.budget) }) :
          (cs.level === 'unbudgeted' ? '' : ' · ' + t('budget.left') + ' ' + M(cs.remaining)));
      row.appendChild(el('p', { class: 'budget-row__nums', text: nums }));
      body.appendChild(row);
    });

    var totalRow = el('div', { class: 'budget-total-row' });
    totalRow.appendChild(el('span', { text: t('budget.total') }));
    totalRow.appendChild(el('span', {
      text: M(st.total.budget) + ' · ' + t('budget.spent') + ' ' + M(st.total.spent) +
        (st.total.budget > 0 ? ' (' + N(st.total.pct * 100, { maximumFractionDigits: 0 }) + '%)' : '')
    }));
    body.appendChild(totalRow);

    var saveBtn = el('button', { class: 'btn btn--secondary btn--block', type: 'button', 'data-action': 'budget-save', text: t('budget.save') });
    body.appendChild(saveBtn);
  }

  function catColor(c) {
    return { seed: 'var(--cat-amber)', fertilizer: 'var(--cat-botanical)', irrigation: 'var(--cat-blue)', labor: 'var(--cat-soil)', other: 'var(--cat-grey)' }[c] || 'var(--cat-grey)';
  }

  function statusChip(level, cat) {
    var key = level === 'unbudgeted' ? 'budget.status.unbudgeted' : 'budget.status.' + level;
    var cls = level === 'ok' ? 'status--ok' : level === 'warn' ? 'status--warn' : 'status--over';
    return el('span', { class: 'status-chip ' + cls, text: (level === 'ok' ? '✓ ' : level === 'warn' ? '! ' : '✕ ') + t(key) });
  }

  function renderExpenseList() {
    var box = $('#expList');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(box); return; }
    if (!p.expenses.length) {
      var eBox = el('div', { class: 'empty' });
      eBox.appendChild(el('p', { class: 'empty__title', text: t('exp.empty.title') }));
      eBox.appendChild(el('p', { class: 'empty__hint', text: t('exp.empty.hint') }));
      box.appendChild(eBox);
      return;
    }
    var byCat = Calc.expensesByCategory(p.expenses);
    p.expenses.forEach(function (e) {
      var row = el('div', { class: 'ledger-row' });
      var mainCol = el('div');
      var top = el('div', { class: 'ledger-row__top' });
      top.appendChild(el('span', { class: 'ledger-row__date', text: D(e.date) }));
      var chip = el('span', { class: 'chip chip--cat' });
      var dot = el('span', { class: 'chip__dot', 'aria-hidden': 'true' });
      dot.style.setProperty('--sc', catColor(e.category));
      chip.appendChild(dot); chip.appendChild(el('span', { text: t('cat.' + e.category) }));
      top.appendChild(chip);
      mainCol.appendChild(top);
      mainCol.appendChild(el('p', { class: 'ledger-row__note', text: e.note || '—' }));
      row.appendChild(mainCol);
      row.appendChild(el('span', { class: 'ledger-row__amount', text: M(e.amount) }));
      var del = el('button', { class: 'icon-btn', type: 'button', 'data-action': 'exp-del', 'data-id': e.id, 'aria-label': t('common.delete') });
      del.innerHTML = icon('trash', 16);
      row.appendChild(del);
      box.appendChild(row);
    });
    /* category footer totals (ledger style) */
    CATS.forEach(function (c) {
      if (byCat[c] > 0) {
        var row = el('div', { class: 'ledger-row ledger-row--total' });
        row.appendChild(el('span', { text: t('exp.catTotal', { cat: t('cat.' + c), money: M(byCat[c]) }) }));
        row.appendChild(el('span', { class: 'ledger-row__amount', text: M(byCat[c]) }));
        box.appendChild(row);
      }
    });
    var countRow = el('div', { class: 'ledger-row ledger-row--total' });
    countRow.appendChild(el('span', { text: t('exp.count', { n: dg(String(p.expenses.length)) }) }));
    countRow.appendChild(el('span', { class: 'ledger-row__amount', text: M(cost(p)) }));
    box.appendChild(countRow);
  }

  /* ---------- fertilizer helper ---------- */
  function fertInputs() {
    return {
      area: parse($('#fertArea') ? $('#fertArea').value : '1'),
      cropKey: $('#fertCrop') ? $('#fertCrop').value : null,
      prices: {
        urea: parse($('#fertPriceUrea') && $('#fertPriceUrea').value || 0),
        tsp: parse($('#fertPriceTsp') && $('#fertPriceTsp').value || 0),
        mop: parse($('#fertPriceMop') && $('#fertPriceMop').value || 0)
      }
    };
  }

  function renderFertResult() {
    var box = $('#fertResult');
    box.innerHTML = '';
    var f = fertInputs();
    var tpl = Templates.crops.find(function (c) { return c.key === f.cropKey; });
    if (!tpl || !isFinite(f.area) || f.area <= 0) return;
    var plan = Calc.fertilizerPlan(tpl, f.area, f.prices);
    var grid = el('div', { class: 'fert-out' });
    var names = { urea: t('fert.urea'), tsp: t('fert.tsp'), mop: t('fert.mop') };
    plan.items.forEach(function (it) {
      var item = el('div', { class: 'fert-item' });
      item.appendChild(el('span', { class: 'fert-item__name', text: names[it.key] }));
      item.appendChild(el('span', { class: 'fert-item__kg', text: N(it.kg, { maximumFractionDigits: 1 }) + ' ' + t('common.kg') }));
      item.appendChild(el('span', { class: 'fert-item__cost', text: M(it.cost, 1) }));
      grid.appendChild(item);
    });
    box.appendChild(grid);
    var total = el('div', { class: 'fert-total' });
    var left = el('span');
    left.innerHTML = t('fert.result');
    var tag = el('span', { class: 'fert-tag', text: t('fert.indicativeTag') });
    left.appendChild(tag);
    total.appendChild(left);
    total.appendChild(el('span', { text: M(plan.total) }));
    box.appendChild(total);
  }

  function syncFertPrices() {
    ['#fertPriceUrea', '#fertPriceTsp', '#fertPriceMop'].forEach(function (idk, i) {
      var key = ['urea', 'tsp', 'mop'][i];
      var inp = $(idk);
      inp.value = dg(String(state.settings.fertPrices[key]));
    });
  }

  /* ---------- sales view ---------- */
  function renderSalesView() {
    renderSalesStats();
    renderSalesList();
    syncExpectInputs();
  }

  function syncExpectInputs() {
    var p = currentPlot();
    $('#expectYield').value = p ? dg(String(p.expectedYieldPerBigha || 0)) : '';
    $('#expectPrice').value = p ? dg(String(p.expectedPrice || 0)) : '';
  }

  function renderSalesStats() {
    var box = $('#salesStats');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(box); return; }
    var row = el('div', { class: 'stat-row' });
    function stat(label, value) {
      var s = el('div', { class: 'stat' });
      s.appendChild(el('span', { class: 'stat__label', text: label }));
      s.appendChild(el('span', { class: 'stat__value', text: value }));
      row.appendChild(s);
    }
    stat(t('sales.stats.realized'), M(Calc.realizedRevenue(p.sales)));
    var avg = Calc.avgPricePerKg(p.sales);
    stat(t('sales.stats.avg'), isFinite(avg) ? M(avg, 1) : '—');
    stat(t('sales.stats.sold'), N(Calc.soldKg(p.sales), { maximumFractionDigits: 1 }));
    stat(t('sales.stats.unsold'), N(Calc.unsoldKg(p, dpb()), { maximumFractionDigits: 1 }));
    stat(t('sales.stats.unsoldValue'), M(Calc.unsoldValue(p, dpb())), true);
    box.appendChild(row);
  }

  function renderSalesList() {
    var box = $('#salesList');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(box); return; }
    if (!p.sales.length) {
      var eBox = el('div', { class: 'empty' });
      eBox.appendChild(el('p', { class: 'empty__title', text: t('sales.empty.title') }));
      eBox.appendChild(el('p', { class: 'empty__hint', text: t('sales.empty.hint') }));
      box.appendChild(eBox);
      return;
    }
    p.sales.forEach(function (s) {
      var row = el('div', { class: 'ledger-row' });
      var mainCol = el('div');
      var top = el('div', { class: 'ledger-row__top' });
      top.appendChild(el('span', { class: 'ledger-row__date', text: D(s.date) }));
      mainCol.appendChild(top);
      mainCol.appendChild(el('p', {
        class: 'ledger-row__note',
        text: N(s.kg, { maximumFractionDigits: 1 }) + ' ' + t('common.kg') + ' × ' + M(s.price, 1)
      }));
      if (s.buyer) mainCol.appendChild(el('p', { class: 'ledger-row__buyer', text: s.buyer }));
      row.appendChild(mainCol);
      row.appendChild(el('span', { class: 'ledger-row__amount', text: M(s.kg * s.price) }));
      var del = el('button', { class: 'icon-btn', type: 'button', 'data-action': 'sale-del', 'data-id': s.id, 'aria-label': t('common.delete') });
      del.innerHTML = icon('trash', 16);
      row.appendChild(del);
      box.appendChild(row);
    });
    var totalRow = el('div', { class: 'ledger-row ledger-row--total' });
    totalRow.appendChild(el('span', { text: t('sales.count', { n: dg(String(p.sales.length)) }) }));
    totalRow.appendChild(el('span', { class: 'ledger-row__amount', text: M(Calc.realizedRevenue(p.sales)) }));
    box.appendChild(totalRow);
  }

  /* ---------- report view ---------- */
  function renderReport() {
    renderReportSummary();
    renderWhatIf();
    renderCompare();
  }

  function renderReportSummary() {
    var box = $('#reportSummary');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(box); return; }
    var nb = bigha(p) || 1;
    var spent = Calc.expensesByCategory(p.expenses);
    var st = Calc.budgetStatus(p.budget, spent);
    var nv = net(p);
    var basisRealized = !!(p.sales && p.sales.length);
    var cr = creditInfo(p);

    var table = el('table', { class: 'report-table' });
    var thead = el('thead');
    var trh = el('tr');
    [t('common.category'), t('budget.col.budget'), t('budget.col.spent'), t('budget.left')].forEach(function (h, i) {
      trh.appendChild(el('th', { text: h, class: i > 0 ? 'num' : '' }));
    });
    thead.appendChild(trh);
    table.appendChild(thead);
    var tbody = el('tbody');
    CATS.forEach(function (c) {
      var cs = st.categories[c];
      var tr = el('tr');
      tr.appendChild(el('td', { text: t('cat.' + c) }));
      tr.appendChild(el('td', { class: 'num', text: M(cs.budget) }));
      tr.appendChild(el('td', { class: 'num', text: M(cs.spent) }));
      var leftCell = el('td', { class: 'num' });
      if (cs.level === 'over') leftCell.textContent = t('budget.overBy', { money: M(cs.spent - cs.budget) });
      else if (cs.level === 'unbudgeted') leftCell.textContent = t('budget.status.unbudgeted');
      else leftCell.textContent = M(cs.remaining);
      tr.appendChild(leftCell);
      tbody.appendChild(tr);
    });
    var trt = el('tr', { class: 'sum' });
    trt.appendChild(el('td', { text: t('common.total') }));
    trt.appendChild(el('td', { class: 'num', text: M(st.total.budget) }));
    trt.appendChild(el('td', { class: 'num', text: M(st.total.spent) }));
    trt.appendChild(el('td', { class: 'num', text: st.total.level === 'over' ? t('budget.overBy', { money: M(st.total.spent - st.total.budget) }) : M(st.total.remaining) }));
    tbody.appendChild(trt);
    table.appendChild(tbody);
    box.appendChild(table);

    var kv = el('dl', { class: 'kv' });
    function kvRow(key, val, cls) {
      var r = el('div', { class: 'kv__row' });
      r.appendChild(el('dt', { class: 'kv__key', text: key }));
      r.appendChild(el('dd', { class: 'kv__val' + (cls ? ' ' + cls : ''), text: val }));
      kv.appendChild(r);
    }
    kvRow(t('report.revenue'), M(revenue(p)) + ' (' + t(basisRealized ? 'report.basis.realized' : 'report.basis.expected') + ')');
    kvRow(t('plot.stats.cost'), M(cost(p)));
    kvRow(t('report.netProfit'), M(nv), nv >= 0 ? 'pos' : 'neg');
    kvRow(t('common.perBigha') + ' (' + t('report.netProfit') + ')', M(Calc.perBigha(nv, nb)), nv >= 0 ? 'pos' : 'neg');
    kvRow(t('exp.stats.perBigha'), M(Calc.costPerBigha(cost(p), nb)));
    var price = basisRealized ? (isFinite(Calc.avgPricePerKg(p.sales)) ? Calc.avgPricePerKg(p.sales) : p.expectedPrice) : p.expectedPrice;
    var beY = Calc.breakEvenYieldKg(cost(p), price);
    var beP = Calc.breakEvenPrice(cost(p), Calc.expectedYieldKg(p, dpb()));
    box.appendChild(kv);
    box.appendChild(el('p', {
      class: 'panel-hint',
      text: t('report.be.yield', { kg: N(beY, { maximumFractionDigits: 0 }) }) + ' — ' + t('report.be.nowYield', { kg: N(Calc.expectedYieldKg(p, dpb()), { maximumFractionDigits: 0 }) })
    }));
    box.appendChild(el('p', {
      class: 'panel-hint',
      text: t('report.be.price', { money: M(beP, 1) }) + ' — ' + t('report.be.nowPrice', { money: M(price, 1) })
    }));
    if (cr.total.outstanding > 0) {
      var kv2 = el('dl', { class: 'kv' });
      kv2.appendChild(kvRowEl(t('report.dadon'), M(cr.total.outstanding)));
      kv2.appendChild(kvRowEl(t('report.afterDadon'), M(nv - cr.total.outstanding), (nv - cr.total.outstanding) >= 0 ? 'pos' : 'neg'));
      box.appendChild(kv2);
    }
  }

  function kvRowEl(key, val, cls) {
    var r = el('div', { class: 'kv__row' });
    r.appendChild(el('dt', { class: 'kv__key', text: key }));
    r.appendChild(el('dd', { class: 'kv__val' + (cls ? ' ' + cls : ''), text: val }));
    return r;
  }

  /* ---------- what-if ---------- */
  function renderWhatIf() {
    var box = $('#whatIfPanel');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) { renderNoPlot(box); $('#wiGrid').innerHTML = ''; return; }
    var wrap = el('div', { class: 'wi-controls' });
    [['yield', t('report.whatIf.yield'), wiY], ['price', t('report.whatIf.price'), wiP]].forEach(function (cfg) {
      var lab = el('label', { class: 'wi-ctrl' });
      lab.appendChild(el('span', { class: 'wi-ctrl__label', text: cfg[1] }));
      var slider = el('input', {
        type: 'range', min: '-30', max: '30', step: '5', value: String(cfg[2]),
        'data-wi': cfg[0], 'aria-label': cfg[1] + ' ±30%'
      });
      lab.appendChild(slider);
      var out = el('output', { class: 'wi-ctrl__val', 'data-wi-out': cfg[0] });
      out.value = P(cfg[2]);
      lab.appendChild(out);
      wrap.appendChild(lab);
    });
    var reset = el('button', { class: 'btn btn--ghost', type: 'button', 'data-action': 'wi-reset', text: t('report.whatIf.reset') });
    wrap.appendChild(reset);
    box.appendChild(wrap);

    var netLine = el('p', { class: 'wi-net' });
    netLine.appendChild(el('span', { text: t('report.whatIf.net') + ':' }));
    var nv = whatIfNetNow(p);
    netLine.appendChild(el('span', { class: 'wi-net__money ' + (nv >= 0 ? 'pos' : 'neg'), text: M(nv) }));
    box.appendChild(netLine);
    renderGrid();
  }

  function whatIfNetNow(p) {
    return Calc.whatIfNet(p, dpb(), cost(p), 1 + wiY / 100, 1 + wiP / 100);
  }

  function updateWhatIfLive() {
    var p = currentPlot();
    if (!p) return;
    $$('[data-wi-out]').forEach(function (o) {
      o.value = P(o.getAttribute('data-wi-out') === 'yield' ? wiY : wiP);
    });
    var netLine = $('#whatIfPanel .wi-net__money');
    if (netLine) {
      var nv = whatIfNetNow(p);
      netLine.textContent = M(nv);
      netLine.className = 'wi-net__money ' + (nv >= 0 ? 'pos' : 'neg');
    }
    renderGrid();
  }

  function renderGrid() {
    var box = $('#wiGrid');
    box.innerHTML = '';
    var p = currentPlot();
    if (!p) return;
    var steps = [-30, -15, 0, 15, 30];
    var grid = Calc.profitGrid(p, dpb(), cost(p), steps.map(function (s) { return s / 100; }), steps.map(function (s) { return s / 100; }));
    var wrap = el('div', { class: 'grid-table-wrap' });
    var table = el('table', { class: 'grid-table' });
    var caption = el('caption', { class: 'sr-only', text: t('report.grid.title') });
    table.appendChild(caption);
    var thead = el('thead');
    var trh = el('tr');
    var corner = el('th', { scope: 'col', text: t('report.grid.yield') + ' / ' + t('report.grid.price') });
    trh.appendChild(corner);
    steps.forEach(function (s) {
      trh.appendChild(el('th', { scope: 'col', text: (s > 0 ? '+' : '') + dg(String(s)) + '%' }));
    });
    thead.appendChild(trh);
    table.appendChild(thead);
    var tbody = el('tbody');
    grid.forEach(function (rowVals, ri) {
      var tr = el('tr');
      tr.appendChild(el('th', { scope: 'row', text: (steps[ri] > 0 ? '+' : '') + dg(String(steps[ri])) + '%' }));
      rowVals.forEach(function (v) {
        var cls = v > 0.5 ? 'pos' : v < -0.5 ? 'neg' : 'zero';
        tr.appendChild(el('td', { class: cls, text: (v >= 0 ? '+' : '') + M(v) }));
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    box.appendChild(wrap);
  }

  /* ---------- comparison (SVG, no chart library) ---------- */
  var cmpA = '', cmpB = '';

  function renderCompare() {
    var box = $('#comparePanel');
    box.innerHTML = '';
    if (state.plots.length < 2) {
      var eBox = el('div', { class: 'empty' });
      eBox.appendChild(el('p', { class: 'empty__title', text: t('report.compare.empty') }));
      box.appendChild(eBox);
      return;
    }
    if (!cmpA || !state.plots.some(function (p) { return p.id === cmpA; })) cmpA = state.plots[0].id;
    if (!cmpB || !state.plots.some(function (p) { return p.id === cmpB; }) || cmpB === cmpA) {
      cmpB = (state.plots.find(function (p) { return p.id !== cmpA; }) || state.plots[0]).id;
    }
    var opts = state.plots.map(function (p) {
      return { v: p.id, label: p.name + ' — ' + t('season.' + p.season) + ' ' + dg(String(p.year)) };
    });
    var selects = el('div', { class: 'cmp-selects' });
    [['cmpA', 'report.compare.a', cmpA], ['cmpB', 'report.compare.b', cmpB]].forEach(function (cfg) {
      var field = el('label', { class: 'field' });
      field.appendChild(el('span', { class: 'field__label', text: t(cfg[1]) }));
      var sel = el('select', { class: 'input select', id: cfg[0], 'data-action': 'cmp-change' });
      opts.forEach(function (o) { sel.appendChild(el('option', { value: o.v, text: o.label })); });
      sel.value = cfg[2];
      field.appendChild(sel);
      selects.appendChild(field);
    });
    box.appendChild(selects);

    var A = state.plots.find(function (p) { return p.id === cmpA; });
    var B = state.plots.find(function (p) { return p.id === cmpB; });
    if (!A || !B || A === B) {
      box.appendChild(el('p', { class: 'cmp-note', text: t('report.compare.same') }));
      return;
    }
    var nbA = bigha(A) || 1, nbB = bigha(B) || 1;
    var costA = Calc.costPerBigha(cost(A), nbA), costB = Calc.costPerBigha(cost(B), nbB);
    var profitA = Calc.perBigha(net(A), nbA), profitB = Calc.perBigha(net(B), nbB);

    box.appendChild(cmpMetricBlock(t('report.compare.costPerBigha'), A, B, costA, costB, false));
    box.appendChild(cmpMetricBlock(t('report.compare.profitPerBigha'), A, B, profitA, profitB, true));

    /* cost mix stacked bars */
    var mix = el('div', { class: 'cmp-block' });
    var mixHtml = '<h4>' + escapeHtml(t('report.compare.mix')) + '</h4>';
    mixHtml += '<svg viewBox="0 0 340 ' + (30 + 44 * 2) + '" class="chart" role="img" aria-label="' + escapeAttr(t('report.compare.mix') + ': ' + A.name + ' / ' + B.name) + '">';
    var spentA = Calc.expensesByCategory(A.expenses), spentB = Calc.expensesByCategory(B.expenses);
    [A, B].forEach(function (p, i) {
      var spent = i === 0 ? spentA : spentB;
      var totalC = cost(p) || 1;
      var y = 10 + i * 44, x = 0;
      CATS.forEach(function (c) {
        var share = spent[c] / totalC;
        var w = share * 320;
        mixHtml += '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w - 1.5) + '" height="20" fill="' + catColor(c) + '" rx="1"><title>' + escapeHtml(t('cat.' + c) + ' ' + N(share * 100, { maximumFractionDigits: 0 }) + '%') + '</title></rect>';
        x += w;
      });
      mixHtml += '<text x="0" y="' + (y - 5) + '" font-size="11" fill="currentColor">' + escapeHtml(p.name) + '</text>';
    });
    mixHtml += '</svg>';
    mix.innerHTML = mixHtml;
    var legend = el('div', { class: 'cmp-legend' });
    CATS.forEach(function (c) {
      var chip = el('span', { class: 'chip' });
      var dot = el('span', { class: 'chip__dot', 'aria-hidden': 'true' });
      dot.style.setProperty('--sc', catColor(c));
      chip.appendChild(dot);
      chip.appendChild(el('span', {
        text: t('cat.' + c) + ' ' +
          N((spentA[c] / (cost(A) || 1)) * 100, { maximumFractionDigits: 0 }) + '% / ' +
          N((spentB[c] / (cost(B) || 1)) * 100, { maximumFractionDigits: 0 }) + '%'
      }));
      legend.appendChild(chip);
    });
    mix.appendChild(legend);
    box.appendChild(mix);
  }

  function cmpMetricBlock(title, A, B, va, vb, signed) {
    var block = el('div', { class: 'cmp-block' });
    var max = Math.max(Math.abs(va) || 0, Math.abs(vb) || 0) || 1;
    function row(p, v) {
      var r = el('div', { class: 'kv__row' });
      r.appendChild(el('span', { class: 'kv__key', text: p.name }));
      r.appendChild(el('span', { class: 'kv__val' + (signed ? (v >= 0 ? ' pos' : ' neg') : ''), text: M(v) }));
      return r;
    }
    var bars = '<h4>' + escapeHtml(title) + '</h4>';
    bars += '<svg viewBox="0 0 340 84" class="chart" role="img" aria-label="' + escapeAttr(title + ': ' + A.name + ' ' + M(va) + ', ' + B.name + ' ' + M(vb)) + '">';
    [[A, va, 0], [B, vb, 1]].forEach(function (pair) {
      var p = pair[0], v = pair[1], i = pair[2];
      var y = 12 + i * 36;
      var w = Math.abs(v) / max * 260;
      var col = signed ? (v >= 0 ? 'var(--primary)' : 'var(--loss)') : 'var(--cat-blue)';
      bars += '<text x="0" y="' + (y + 4) + '" font-size="11" fill="currentColor">' + escapeHtml(p.name) + '</text>';
      bars += '<rect x="72" y="' + y + '" width="' + Math.max(2, w) + '" height="16" fill="' + col + '" rx="2"/>';
      bars += '<text x="' + (72 + Math.max(2, w) + 6) + '" y="' + (y + 13) + '" font-size="11" font-weight="700" fill="currentColor">' + escapeHtml(M(v)) + '</text>';
    });
    bars += '</svg>';
    block.innerHTML = bars;
    block.appendChild(row(A, va));
    block.appendChild(row(B, vb));
    return block;
  }

  function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escapeAttr(s) { return escapeHtml(s).replace(/"/g, '&quot;'); }

  /* ---------- dialogs ---------- */
  function openDialog(id) {
    var d = document.getElementById(id);
    if (d && typeof d.showModal === 'function') d.showModal();
    else if (d) d.setAttribute('open', '');
  }
  function closeDialogs() { $$('dialog[open]').forEach(function (d) { d.close ? d.close() : d.removeAttribute('open'); }); }

  /* field errors */
  function clearErrs(form) {
    $$('.field-error', form).forEach(function (e) { e.remove(); });
    $$('[aria-invalid]', form).forEach(function (i) { i.removeAttribute('aria-invalid'); });
  }
  function setErr(input, key) {
    var id = input.id + '-err';
    var old = document.getElementById(id);
    if (old) old.remove();
    var p = el('p', { class: 'field-error', id: id, text: t(key) });
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', id);
    input.insertAdjacentElement('afterend', p);
  }

  function readNum(input, min) {
    var raw = input.value;
    if (raw === '' || raw === null) return { ok: false, err: 'err.required' };
    var v = parse(raw);
    if (isNaN(v)) return { ok: false, err: 'err.number' };
    if (min !== undefined && v < min) return { ok: false, err: 'err.positive' };
    return { ok: true, v: v };
  }

  var confirmCb = null;
  function askConfirm(title, msg, cb) {
    $('#confirmTitle').textContent = title;
    $('#confirmMsg').textContent = msg;
    confirmCb = cb;
    openDialog('dlg-confirm');
  }

  /* ---------- plot form ---------- */
  function openPlotDialog(plot) {
    var f = $('#plotForm');
    clearErrs(f);
    $('#plotDialogTitle').textContent = plot ? t('plotForm.title.edit') : t('plotForm.title.new');
    if (plot) $('#plotDialogTitle').setAttribute('data-editing', '1');
    else $('#plotDialogTitle').removeAttribute('data-editing');
    $('#pfName').value = plot ? plot.name : '';
    $('#pfSeason').value = plot ? plot.season : 'aman';
    $('#pfYear').value = plot ? dg(String(plot.year)) : dg(String(new Date().getFullYear()));
    $('#pfArea').value = plot ? dg(String(plot.areaValue)) : '';
    $('#pfUnit').value = plot ? plot.areaUnit : 'bigha';
    var tplKey = plot ? (templateOf(plot) ? plot.cropTemplate : 'custom') : 'rice_aman';
    $('#pfTemplate').value = tplKey;
    syncTemplateDefaults(tplKey, plot);
    openDialog('dlg-plot');
    setTimeout(function () { $('#pfName').focus(); }, 30);
  }

  function syncTemplateDefaults(tplKey, plot) {
    var tpl = Templates.crops.find(function (c) { return c.key === tplKey; });
    if (tpl) {
      $('#pfYield').value = dg(String(plot && plot.expectedYieldPerBigha || tpl.indicative.yieldKgPerBigha));
      $('#pfPrice').value = dg(String(plot && plot.expectedPrice || tpl.indicative.pricePerKg));
    } else {
      $('#pfYield').value = plot ? dg(String(plot.expectedYieldPerBigha || 0)) : '';
      $('#pfPrice').value = plot ? dg(String(plot.expectedPrice || 0)) : '';
    }
  }

  function onPlotSubmit(ev) {
    ev.preventDefault();
    var f = $('#plotForm');
    clearErrs(f);
    var name = $('#pfName').value.trim();
    if (!name) { setErr($('#pfName'), 'err.name'); $('#pfName').focus(); return; }
    var yearR = $('#pfYear').value;
    if (!yearR) { setErr($('#pfYear'), 'err.year'); return; }
    var year = parse(yearR);
    if (isNaN(year) || year < 1990 || year > 2200) { setErr($('#pfYear'), 'err.year'); return; }
    var areaR = readNum($('#pfArea'), 0.0001);
    if (!areaR.ok) { setErr($('#pfArea'), areaR.err); return; }
    var yR = $('#pfYield').value ? readNum($('#pfYield'), 0) : { ok: true, v: 0 };
    if (!yR.ok) { setErr($('#pfYield'), yR.err); return; }
    var pR = $('#pfPrice').value ? readNum($('#pfPrice'), 0) : { ok: true, v: 0 };
    if (!pR.ok) { setErr($('#pfPrice'), pR.err); return; }

    var editing = currentPlot() && $('#plotDialogTitle').getAttribute('data-editing');
    var tplKey = $('#pfTemplate').value;
    var tpl = Templates.crops.find(function (c) { return c.key === tplKey; });

    if (editing) {
      var p = currentPlot();
      p.name = name; p.season = $('#pfSeason').value; p.year = year;
      p.areaValue = areaR.v; p.areaUnit = $('#pfUnit').value;
      p.cropTemplate = tplKey;
      p.expectedYieldPerBigha = yR.v; p.expectedPrice = pR.v;
    } else {
      var nb = Calc.convertArea(areaR.v, $('#pfUnit').value, 'bigha', dpb());
      var budget = { seed: 0, fertilizer: 0, irrigation: 0, labor: 0, other: 0 };
      if (tpl) {
        CATS.forEach(function (c) { budget[c] = Math.round(tpl.indicative.costPerBigha[c] * (nb || 0)); });
      }
      var np = {
        id: uid(), name: name, areaValue: areaR.v, areaUnit: $('#pfUnit').value,
        season: $('#pfSeason').value, year: year, cropTemplate: tplKey,
        expectedYieldPerBigha: yR.v, expectedPrice: pR.v,
        budget: budget, expenses: [], sales: [], credits: []
      };
      state.plots.push(np);
      state.currentPlotId = np.id;
    }
    $('#plotDialogTitle').removeAttribute('data-editing');
    save(); renderAll(); closeDialogs();
    toast('toast.plotSaved');
  }

  /* ---------- expense form ---------- */
  function openExpenseDialog(prefill) {
    var p = currentPlot();
    if (!p) { toast('toast.needPlot'); setTab('plots'); return; }
    var f = $('#expenseForm');
    clearErrs(f);
    $('#efDate').value = todayISO();
    $('#efCat').value = 'seed';
    $('#efNote').value = '';
    $('#efAmount').value = '';
    if (prefill) {
      if (prefill.note) $('#efNote').value = prefill.note;
      if (prefill.amount !== undefined) $('#efAmount').value = dg(String(prefill.amount));
    }
    openDialog('dlg-expense');
    setTimeout(function () { $('#efDate').focus(); }, 30);
  }

  function onExpenseSubmit(ev) {
    ev.preventDefault();
    var f = $('#expenseForm');
    clearErrs(f);
    var p = currentPlot();
    if (!p) { closeDialogs(); toast('toast.needPlot'); return; }
    var date = $('#efDate').value;
    if (!date) { setErr($('#efDate'), 'err.date'); return; }
    var aR = readNum($('#efAmount'), 0.01);
    if (!aR.ok) { setErr($('#efAmount'), aR.err); $('#efAmount').focus(); return; }
    p.expenses.push({ id: uid(), date: date, category: $('#efCat').value, note: $('#efNote').value.trim(), amount: aR.v });
    save(); renderAll(); closeDialogs();
    toast('toast.expenseSaved');
  }

  /* ---------- sale form ---------- */
  function openSaleDialog() {
    var p = currentPlot();
    if (!p) { toast('toast.needPlot'); setTab('plots'); return; }
    var f = $('#saleForm');
    clearErrs(f);
    $('#sfDate').value = todayISO();
    $('#sfKg').value = '';
    $('#sfPrice').value = p.expectedPrice ? dg(String(p.expectedPrice)) : '';
    $('#sfBuyer').value = '';
    openDialog('dlg-sale');
    setTimeout(function () { $('#sfKg').focus(); }, 30);
  }

  function onSaleSubmit(ev) {
    ev.preventDefault();
    var f = $('#saleForm');
    clearErrs(f);
    var p = currentPlot();
    if (!p) { closeDialogs(); toast('toast.needPlot'); return; }
    var date = $('#sfDate').value;
    if (!date) { setErr($('#sfDate'), 'err.date'); return; }
    var kgR = readNum($('#sfKg'), 0.01);
    if (!kgR.ok) { setErr($('#sfKg'), kgR.err); return; }
    var prR = readNum($('#sfPrice'), 0.01);
    if (!prR.ok) { setErr($('#sfPrice'), prR.err); return; }
    p.sales.push({ id: uid(), date: date, kg: kgR.v, price: prR.v, buyer: $('#sfBuyer').value.trim() });
    save(); renderAll(); closeDialogs();
    toast('toast.saleSaved');
  }

  /* ---------- credit form ---------- */
  function openCreditDialog() {
    var p = currentPlot();
    if (!p) { toast('toast.needPlot'); setTab('plots'); return; }
    var f = $('#creditForm');
    clearErrs(f);
    $('#cfLender').value = '';
    $('#cfAmount').value = '';
    $('#cfRate').value = dg(10);
    $('#cfStart').value = todayISO();
    $('#cfDue').value = '';
    $('#cfRepaid').value = dg(0);
    openDialog('dlg-credit');
    setTimeout(function () { $('#cfLender').focus(); }, 30);
  }

  function onCreditSubmit(ev) {
    ev.preventDefault();
    var f = $('#creditForm');
    clearErrs(f);
    var p = currentPlot();
    if (!p) { closeDialogs(); toast('toast.needPlot'); return; }
    var lender = $('#cfLender').value.trim();
    if (!lender) { setErr($('#cfLender'), 'err.required'); return; }
    var aR = readNum($('#cfAmount'), 0.01);
    if (!aR.ok) { setErr($('#cfAmount'), aR.err); return; }
    var rate = $('#cfRate').value ? parse($('#cfRate').value) : 0;
    if (isNaN(rate) || rate < 0) { setErr($('#cfRate'), 'err.number'); return; }
    var start = $('#cfStart').value || todayISO();
    var due = $('#cfDue').value || null;
    var repaid = $('#cfRepaid').value ? parse($('#cfRepaid').value) : 0;
    if (isNaN(repaid) || repaid < 0) { setErr($('#cfRepaid'), 'err.number'); return; }
    p.credits.push({ id: uid(), lender: lender, amount: aR.v, rate: rate, startDate: start, dueDate: due, repaid: repaid });
    save(); renderAll(); closeDialogs();
    toast('toast.creditSaved');
  }

  /* ---------- budget save ---------- */
  function onBudgetSave() {
    var p = currentPlot();
    if (!p) { toast('toast.needPlot'); return; }
    var bad = false;
    CATS.forEach(function (c) {
      var inp = document.getElementById('budget-input-' + c);
      if (!inp) return;
      if (inp.value.trim() === '') { p.budget[c] = 0; return; }
      var v = parse(inp.value);
      if (isNaN(v) || v < 0) { inp.setAttribute('aria-invalid', 'true'); bad = true; }
      else p.budget[c] = v;
    });
    if (bad) { toast('err.number', null, 3000); return; }
    save(); renderAll();
    toast('toast.saved');
  }

  /* ---------- expectation save ---------- */
  function onExpectSubmit(ev) {
    ev.preventDefault();
    var p = currentPlot();
    if (!p) { toast('toast.needPlot'); return; }
    var f = $('#expectForm');
    clearErrs(f);
    var yR = readNum($('#expectYield'), 0);
    if (!yR.ok) { setErr($('#expectYield'), yR.err); return; }
    var pR = readNum($('#expectPrice'), 0);
    if (!pR.ok) { setErr($('#expectPrice'), pR.err); return; }
    p.expectedYieldPerBigha = yR.v;
    p.expectedPrice = pR.v;
    save(); renderAll();
    toast('toast.saved');
  }


  function applyTheme() {
    var t = (state && state.settings && ['light','dark','system'].indexOf(state.settings.theme) >= 0) ? state.settings.theme : 'system';
    var root = document.documentElement;
    if (t === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
    var dark = t === 'dark' || (t === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var meta = document.getElementById('themeColorMeta') || document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.removeAttribute('media'); meta.setAttribute('content', dark ? '#0F1613' : '#0D3B2E'); }
  }

  /* ---------- settings ---------- */
  function openSettings() {
    var f = $('#settingsForm');
    clearErrs(f);
    $('#setTheme').value = state.settings.theme || 'system';
    $('#setBigha').value = dg(String(state.settings.decimalsPerBigha));
    $('#setFU').value = dg(String(state.settings.fertPrices.urea));
    $('#setFT').value = dg(String(state.settings.fertPrices.tsp));
    $('#setFM').value = dg(String(state.settings.fertPrices.mop));
    $('#storageWarn').hidden = !storageWarned && Store.ok();
    openDialog('dlg-settings');
  }

  function onSettingsSubmit(ev) {
    ev.preventDefault();
    var f = $('#settingsForm');
    clearErrs(f);
    var bR = readNum($('#setBigha'), 1);
    if (!bR.ok) { setErr($('#setBigha'), bR.err); return; }
    var vals = {};
    var okAll = true;
    [['setFU', 'urea'], ['setFT', 'tsp'], ['setFM', 'mop']].forEach(function (pair) {
      var r = readNum(document.getElementById(pair[0]), 0);
      if (!r.ok) { setErr(document.getElementById(pair[0]), r.err); okAll = false; }
      else vals[pair[1]] = r.v;
    });
    if (!okAll) return;
    var theme = $('#setTheme').value;
    state.settings.decimalsPerBigha = bR.v;
    state.settings.theme = ['light','dark','system'].indexOf(theme) >= 0 ? theme : 'system';
    state.settings.fertPrices = { urea: vals.urea, tsp: vals.tsp, mop: vals.mop };
    applyTheme();
    save(); closeDialogs(); renderAll();
    toast('toast.saved');
  }

  /* ---------- export / import / reset ---------- */
  function doExport() {
    try {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = el('a', { href: url, download: 'fasalledger-backup.json' });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast('toast.exported');
    } catch (e) { toast('toast.importBad'); }
  }

  function onImportFile(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var obj = null;
      try { obj = JSON.parse(String(reader.result)); } catch (e) { obj = null; }
      var norm = normState(obj);
      if (!norm) { toast('toast.importBad', null, 4000); return; }
      state = norm;
      I18N.setLang(state.lang);
      applyLang();
      applyTheme();
      save(); renderAll();
      toast('toast.imported');
    };
    reader.onerror = function () { toast('toast.importBad', null, 4000); };
    reader.readAsText(file);
  }

  function doReset() {
    askConfirm(t('confirm.reset.title'), t('confirm.reset.msg'), function () {
      state = sampleData(state.lang);
      save(); renderAll();
      toast('toast.reset');
    });
  }

  /* ---------- print ---------- */
  function buildPrintSheet() {
    var p = currentPlot();
    if (!p) return;
    var box = $('#printSheet');
    var nb = bigha(p) || 1;
    var nv = net(p);
    var spent = Calc.expensesByCategory(p.expenses);
    var st = Calc.budgetStatus(p.budget, spent);
    var cr = creditInfo(p);
    var basisRealized = !!(p.sales && p.sales.length);
    var price = basisRealized && isFinite(Calc.avgPricePerKg(p.sales)) ? Calc.avgPricePerKg(p.sales) : p.expectedPrice;

    var html = '<h1>' + escapeHtml(t('print.title')) + '</h1>';
    html += '<div class="ps-head"><strong>' + escapeHtml(p.name) + '</strong><span>' + escapeHtml(t('print.generated', { date: D(todayISO()) })) + '</span></div>';
    html += '<p class="ps-meta">' + escapeHtml(t('print.season') + ': ' + t('season.' + p.season) + ' ' + dg(String(p.year)) + ' · ' + t('common.crop') + ': ' + cropName(p)) + '</p>';
    html += '<p class="ps-meta">' + escapeHtml(t('print.area') + ': ' + N(p.areaValue, { maximumFractionDigits: 2 }) + ' ' + t('unit.' + p.areaUnit) + ' (' + t('plot.areaEq', { b: N(nb, { maximumFractionDigits: 2 }), d: N(nb * dpb(), { maximumFractionDigits: 1 }) }) + ')') + '</p>';

    html += '<h2>' + escapeHtml(t('print.costs')) + '</h2><table><thead><tr><th>' + escapeHtml(t('common.category')) + '</th><th class="num">' + escapeHtml(t('print.budget')) + '</th><th class="num">' + escapeHtml(t('print.spent')) + '</th><th class="num">' + escapeHtml(t('budget.left')) + '</th></tr></thead><tbody>';
    CATS.forEach(function (c) {
      var cs = st.categories[c];
      html += '<tr><td>' + escapeHtml(t('cat.' + c)) + '</td><td class="num">' + escapeHtml(M(cs.budget)) + '</td><td class="num">' + escapeHtml(M(cs.spent)) + '</td><td class="num">' + (cs.level === 'over' ? escapeHtml(t('budget.overBy', { money: M(cs.spent - cs.budget) })) : escapeHtml(M(cs.remaining))) + '</td></tr>';
    });
    html += '<tr><td><strong>' + escapeHtml(t('common.total')) + '</strong></td><td class="num"><strong>' + escapeHtml(M(st.total.budget)) + '</strong></td><td class="num"><strong>' + escapeHtml(M(st.total.spent)) + '</strong></td><td class="num"><strong>' + escapeHtml(M(st.total.remaining)) + '</strong></td></tr></tbody></table>';

    html += '<h2>' + escapeHtml(t('print.sales')) + '</h2>';
    if (p.sales.length) {
      html += '<table><thead><tr><th>' + escapeHtml(t('sales.col.date')) + '</th><th class="num">' + escapeHtml(t('sales.col.kg')) + '</th><th class="num">' + escapeHtml(t('sales.col.price')) + '</th><th>' + escapeHtml(t('sales.col.buyer')) + '</th><th class="num">' + escapeHtml(t('sales.col.total')) + '</th></tr></thead><tbody>';
      p.sales.forEach(function (s) {
        html += '<tr><td>' + escapeHtml(D(s.date)) + '</td><td class="num">' + escapeHtml(N(s.kg, { maximumFractionDigits: 1 })) + '</td><td class="num">' + escapeHtml(M(s.price, 1)) + '</td><td>' + escapeHtml(s.buyer || '—') + '</td><td class="num">' + escapeHtml(M(s.kg * s.price)) + '</td></tr>';
      });
      html += '</tbody></table>';
    } else {
      html += '<p>' + escapeHtml(t('print.noSales')) + ' ' + escapeHtml(t('plot.stats.expectedCrop') + ': ' + N(Calc.expectedYieldKg(p, dpb()), { maximumFractionDigits: 0 }) + ' ' + t('common.kg') + ' × ' + M(p.expectedPrice, 1)) + '</p>';
    }

    html += '<h2>' + escapeHtml(t('print.credit')) + '</h2>';
    if (cr.loans.length) {
      html += '<table><thead><tr><th>' + escapeHtml(t('credit.col.lender')) + '</th><th class="num">' + escapeHtml(t('credit.col.amount')) + '</th><th>' + escapeHtml(t('credit.col.due')) + '</th><th class="num">' + escapeHtml(t('credit.interest')) + '</th><th class="num">' + escapeHtml(t('credit.col.outstanding')) + '</th></tr></thead><tbody>';
      cr.loans.forEach(function (l) {
        html += '<tr><td>' + escapeHtml(l.lender) + '</td><td class="num">' + escapeHtml(M(l.amount)) + '</td><td>' + escapeHtml(l.dueDate ? D(l.dueDate) : '—') + '</td><td class="num">' + escapeHtml(M(l.interest)) + '</td><td class="num">' + escapeHtml(M(l.outstanding)) + '</td></tr>';
      });
      html += '<tr><td colspan="4"><strong>' + escapeHtml(t('credit.totalOut')) + '</strong></td><td class="num"><strong>' + escapeHtml(M(cr.total.outstanding)) + '</strong></td></tr></tbody></table>';
    } else {
      html += '<p>' + escapeHtml(t('print.noCredit')) + '</p>';
    }

    html += '<div class="ps-result"><h2>' + escapeHtml(t('print.result')) + '</h2>';
    html += '<p>' + escapeHtml(t('print.appName')) + ' · ' + escapeHtml(p.name) + '</p>';
    html += '<p class="ps-bignum ' + (nv >= 0 ? 'pos' : 'neg') + '">' + (nv >= 0 ? '▲ ' : '▼ ') + escapeHtml((nv >= 0 ? t('plot.result.word.profit') : t('plot.result.word.loss')) + ' ' + M(nv)) + '</p>';
    html += '<p>' + escapeHtml(t('print.perBigha') + ': ' + M(Calc.perBigha(nv, nb)) + ' · ' + t('exp.stats.perBigha') + ': ' + M(Calc.costPerBigha(cost(p), nb))) + '</p>';
    html += '<p>' + escapeHtml(t('report.be.title') + ' — ' + t('print.beYield') + ' ' + N(Calc.breakEvenYieldKg(cost(p), price || 1), { maximumFractionDigits: 0 }) + ' ' + t('common.kg') + '; ' + t('print.bePrice') + ' ' + M(Calc.breakEvenPrice(cost(p), Calc.expectedYieldKg(p, dpb())), 1)) + '</p>';
    html += '<p>' + escapeHtml(t('plot.result.basis.' + (basisRealized ? 'realized' : 'expected'))) + '</p></div>';

    html += '<p class="ps-foot">' + escapeHtml(t('print.note')) + ' — ' + escapeHtml(t('print.disclaimer')) + '</p>';
    box.innerHTML = html;
  }

  /* ---------- voice quick-add (Web Speech API, graceful fallback) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  function initVoice() {
    var btn = $('#voiceBtn');
    if (SR) btn.hidden = false;
  }

  function startVoice() {
    if (!SR) { toast('voice.noSupport', null, 3600); return; }
    try {
      var rec = new SR();
      rec.lang = 'bn-BD';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      toast('voice.listening', null, 6000);
      rec.onresult = function (ev) {
        var txt = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
        if (!txt) { toast('voice.noAmount'); return; }
        var norm = I18N.normalizeDigits(txt);
        var nums = norm.match(/\d+(?:[.,]\d+)?/g) || [];
        var amount = null;
        if (nums.length) {
          var best = nums.map(function (s) { return parseFloat(String(s).replace(',', '.')); })
            .filter(function (n) { return isFinite(n); })
            .sort(function (a, b) { return b - a; })[0];
          if (isFinite(best)) amount = best;
        }
        toast('voice.heard', { text: txt }, 4000);
        setTimeout(function () {
          openExpenseDialog({ note: txt, amount: amount !== null ? amount : undefined });
          if (amount !== null) toast('voice.amountFilled', null, 3200);
          else toast('voice.noAmount', null, 3200);
        }, 400);
      };
      rec.onerror = function () { toast('voice.noSupport', null, 3200); };
      rec.start();
    } catch (e) {
      toast('voice.noSupport', null, 3200);
    }
  }

  /* ---------- service worker ---------- */
  function registerSW() {
    try {
      if ('serviceWorker' in navigator) {
        var host = location.hostname;
        if (location.protocol === 'https:' || host === 'localhost' || host === '127.0.0.1') {
          navigator.serviceWorker.register('sw.js').catch(function () { /* offline-first still degrades gracefully */ });
        }
      }
    } catch (e) { /* ignore */ }
  }

  /* ---------- language ---------- */
  function applyLang() {
    I18N.applyStatic(document);
    document.title = t('doc.title');
    document.querySelector('.app-nav').setAttribute('aria-label', t('a11y.nav'));
    $('#langToggleLabel').textContent = state.lang === 'bn' ? t('header.switchToEn') : t('header.switchToBn');
    $('#langToggle').setAttribute('aria-label', t('header.langAria') + ': ' + $('#langToggleLabel').textContent);
    buildStaticOptions();
  }

  function toggleLang() {
    state.lang = state.lang === 'bn' ? 'en' : 'bn';
    I18N.setLang(state.lang);
    applyLang();
    save();
    renderAll();
  }

  /* ---------- master render ---------- */
  function renderAll() {
    renderPlotTiles();
    renderPlotDetail();
    fillPickers();
    renderExpensesView();
    renderSalesView();
    renderReport();
    renderFertDefaults();
  }

  function renderFertDefaults() {
    var p = currentPlot();
    var plotChanged = (p ? p.id : null) !== lastFertPlotId;
    lastFertPlotId = p ? p.id : null;
    if (plotChanged && p && templateOf(p) && $('#fertCrop')) {
      $('#fertCrop').value = p.cropTemplate;
    } else if (p && templateOf(p) && $('#fertCrop')) {
      var prev = $('#fertCrop').value;
      if (!prev || !Templates.crops.some(function (c) { return c.key === prev; })) $('#fertCrop').value = p.cropTemplate;
    }
    if (plotChanged && $('#fertArea')) {
      $('#fertArea').value = dg(String(p ? Math.max(0.25, Math.round((bigha(p) || 1) * 100) / 100) : 1));
    } else if ($('#fertArea')) {
      var cur = parse($('#fertArea').value);
      if (!isFinite(cur) || cur <= 0) $('#fertArea').value = dg(String(p ? Math.max(0.25, Math.round((bigha(p) || 1) * 100) / 100) : 1));
    }
    syncFertPrices();
    renderFertResult();
  }

  /* ---------- events (single delegated listener; no inline handlers) ---------- */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var node = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!node) return;
      var action = node.getAttribute('data-action');
      var id = node.getAttribute('data-id');
      switch (action) {
        case 'tab': setTab(node.getAttribute('data-tab')); break;
        case 'lang-toggle': toggleLang(); break;
        case 'settings-open': openSettings(); break;
        case 'dlg-close': {
          var dlg = node.closest('dialog');
          if (dlg) dlg.close();
          break;
        }
        case 'plot-new': openPlotDialog(null); break;
        case 'plot-edit': openPlotDialog(state.plots.find(function (p) { return p.id === id; })); break;
        case 'plot-select': state.currentPlotId = id; save(); renderAll(); break;
        case 'plot-delete': {
          var pDel = state.plots.find(function (p) { return p.id === id; });
          if (!pDel) break;
          askConfirm(t('plot.delete.title'), t('plot.delete.msg', { name: pDel.name }), function () {
            state.plots = state.plots.filter(function (p) { return p.id !== id; });
            if (state.currentPlotId === id) state.currentPlotId = state.plots.length ? state.plots[0].id : null;
            save(); renderAll();
            toast('toast.deleted');
          });
          break;
        }
        case 'exp-add': openExpenseDialog(null); break;
        case 'exp-del': delEntry('exp', id); break;
        case 'sale-add': openSaleDialog(); break;
        case 'sale-del': delEntry('sale', id); break;
        case 'credit-add': openCreditDialog(); break;
        case 'credit-del': delEntry('credit', id); break;
        case 'fert-add': addFertExpense(); break;
        case 'budget-save': onBudgetSave(); break;
        case 'print': doPrint(); break;
        case 'export': doExport(); break;
        case 'import': $('#importFile').click(); break;
        case 'reset': doReset(); break;
        case 'confirm-yes': if (confirmCb) { var cb = confirmCb; confirmCb = null; cb(); } closeDialogs(); break;
        case 'voice-add': startVoice(); break;
        case 'wi-reset': wiY = 0; wiP = 0; renderWhatIf(); break;
      }
    });

    /* selects: pickers + compare + template prefill */
    document.addEventListener('change', function (e) {
      var node = e.target;
      if (node.id === 'pickerExp' || node.id === 'pickerSales' || node.id === 'pickerReport') {
        state.currentPlotId = node.value || null;
        wiY = 0; wiP = 0;
        save(); renderAll();
      } else if (node.id === 'pfTemplate') {
        syncTemplateDefaults(node.value, null);
      } else if (node.id === 'fertCrop') {
        renderFertResult();
      } else if (node.getAttribute && node.getAttribute('data-action') === 'cmp-change') {
        if (node.id === 'cmpA') cmpA = node.value; else cmpB = node.value;
        renderCompare();
      } else if (node.id === 'importFile') {
        onImportFile(e);
      } else if (node.id === 'fertPriceUrea' || node.id === 'fertPriceTsp' || node.id === 'fertPriceMop') {
        var key = node.id === 'fertPriceUrea' ? 'urea' : node.id === 'fertPriceTsp' ? 'tsp' : 'mop';
        var v = parse(node.value);
        if (isFinite(v) && v >= 0) { state.settings.fertPrices[key] = v; save(); }
        renderFertResult();
      }
    });

    /* what-if sliders (live update without full re-render) */
    document.addEventListener('input', function (e) {
      var node = e.target;
      if (node.getAttribute && node.getAttribute('data-wi')) {
        var v = parseInt(node.value, 10) || 0;
        if (node.getAttribute('data-wi') === 'yield') wiY = v; else wiP = v;
        updateWhatIfLive();
      } else if (node.id === 'fertArea') {
        renderFertResult();
      }
    });

    /* keyboard: arrow keys move between tabs */
    $('.app-nav').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var tabs = ['plots', 'expenses', 'sales', 'report'];
      var idx = tabs.indexOf(activeTab);
      var next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      setTab(next);
      $('#tab-' + next).focus();
    });

    /* dialog backdrop click closes */
    $$('dialog').forEach(function (d) {
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });

    /* forms */
    $('#settingsForm').addEventListener('submit', onSettingsSubmit);
    $('#plotForm').addEventListener('submit', onPlotSubmit);
    $('#expenseForm').addEventListener('submit', onExpenseSubmit);
    $('#saleForm').addEventListener('submit', onSaleSubmit);
    $('#creditForm').addEventListener('submit', onCreditSubmit);
    $('#expectForm').addEventListener('submit', onExpectSubmit);
  }

  function delEntry(kind, id) {
    var p = currentPlot();
    if (!p) return;
    if (kind === 'exp') p.expenses = p.expenses.filter(function (x) { return x.id !== id; });
    if (kind === 'sale') p.sales = p.sales.filter(function (x) { return x.id !== id; });
    if (kind === 'credit') p.credits = p.credits.filter(function (x) { return x.id !== id; });
    save(); renderAll();
    toast('toast.deleted');
  }

  function addFertExpense() {
    var p = currentPlot();
    if (!p) { toast('toast.needPlot'); return; }
    var f = fertInputs();
    var tpl = Templates.crops.find(function (c) { return c.key === f.cropKey; });
    if (!tpl || !isFinite(f.area) || f.area <= 0) { toast('fert.needPlot', null, 3200); return; }
    var plan = Calc.fertilizerPlan(tpl, f.area, f.prices);
    var names = { urea: t('fert.urea'), tsp: t('fert.tsp'), mop: t('fert.mop') };
    var note = plan.items.map(function (it) { return names[it.key] + ' ' + N(it.kg, { maximumFractionDigits: 1 }) + t('common.kg'); }).join(', ');
    note += ' (' + t('fert.indicativeTag') + ')';
    p.expenses.push({ id: uid(), date: todayISO(), category: 'fertilizer', note: note, amount: Math.round(plan.total * 100) / 100 });
    save(); renderAll();
    toast('toast.fertAdded');
  }

  function doPrint() {
    buildPrintSheet();
    setTimeout(function () { window.print(); }, 60);
  }

  /* ---------- init ---------- */
  function init() {
    bindI18N();
    state = load();
    applyTheme();
    I18N.setLang(state.lang);
    applyLang();
    buildStaticOptions();
    renderAll();
    setTab('plots');
    bindEvents();
    initVoice();
    registerSW();
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onMq = function () { if (state && state.settings && state.settings.theme === 'system') applyTheme(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
    if (!Store.ok()) {
      storageWarned = true;
      var w = $('#storageWarn'); if (w) w.hidden = false;
      toast('toast.storage', null, 4000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
