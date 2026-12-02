/* FasalLedger — i18n.js
 * One dictionary for ALL visible strings (bn + en). No hardcoded text in markup.
 * Bangla-first: default bn; Intl.NumberFormat('bn-BD') with a manual digit-map
 * safety net so Bangla numerals always render. Numeric inputs accept both
 * Bangla and English digits (parseNumber normalizes them).
 * Exposed as window.I18N.
 */
(function (global) {
  'use strict';

  var bn = {
    'doc.title': 'ফসল খাতা — মাঠের হিসাব',
    'a11y.skip': 'মূল অংশে যান',
    'a11y.nav': 'প্রধান নেভিগেশন',
    'a11y.required': 'আবশ্যক',

    'app.name': 'ফসল খাতা',
    'app.tagline': 'মাঠের হিসাব, হাতের মুঠোয়',

    'header.settings': 'সেটিংস',
    'header.langAria': 'ভাষা বদলান',
    'header.switchToEn': 'English',
    'header.switchToBn': 'বাংলা',

    'nav.plots': 'প্লট',
    'nav.expenses': 'খরচ',
    'nav.sales': 'ফসল বিক্রি',
    'nav.report': 'রিপোর্ট',

    'common.add': 'যোগ করুন',
    'common.edit': 'সম্পাদনা',
    'common.delete': 'মুছুন',
    'common.save': 'সেভ করুন',
    'common.cancel': 'বাতিল',
    'common.close': 'বন্ধ করুন',
    'common.confirm': 'নিশ্চিত করুন',
    'common.total': 'মোট',
    'common.date': 'তারিখ',
    'common.amount': 'টাকা',
    'common.note': 'বিবরণ',
    'common.category': 'খাত',
    'common.plot': 'প্লট',
    'common.perBigha': 'প্রতি বিঘায়',
    'common.bigha': 'বিঘা',
    'common.decimal': 'শতক',
    'common.acre': 'একর',
    'common.hectare': 'হেক্টর',
    'common.kg': 'কেজি',
    'common.approx': 'আনুমানিক',
    'common.optional': 'ঐচ্ছিক',
    'common.yes': 'হ্যাঁ',
    'common.no': 'না',
    'common.season': 'মৌসুম',
    'common.year': 'সাল',
    'common.crop': 'ফসল',
    'common.choose': 'বেছে নিন',

    'cat.seed': 'বীজ',
    'cat.fertilizer': 'সার',
    'cat.irrigation': 'সেচ',
    'cat.labor': 'শ্রমিক',
    'cat.other': 'অন্যান্য',

    'season.aman': 'আমন',
    'season.boro': 'বোরো',
    'season.aus': 'আউস',
    'season.rabi': 'রবি',
    'season.other': 'অন্য মৌসুম',

    'unit.bigha': 'বিঘা',
    'unit.decimal': 'শতক',
    'unit.acre': 'একর',
    'unit.hectare': 'হেক্টর',

    'plots.title': 'জমির নকশা',
    'plots.subtitle': 'টিলের আকার যত বড়, জমি তত বড়। হিসাব দেখতে টিলে চাপ দিন।',
    'plots.add': 'নতুন প্লট যোগ করুন',
    'plots.empty.title': 'এখনো কোনো প্লট নেই',
    'plots.empty.hint': 'নতুন প্লট যোগ করুন — ফসলের টেমপ্লেট বেছে নিলে বাজেট-ফলন-দাম আগে থেকেই ভরা থাকবে।',

    'plot.none.title': 'হিসাব দেখতে একটি প্লট বেছে নিন',
    'plot.none.hint': 'উপরের নকশা থেকে যেকোনো প্লটে চাপ দিন।',
    'plot.area': 'জমি',
    'plot.areaEq': '{b} বিঘা ≈ {d} শতক',
    'plot.result.profitPerBigha': 'প্রতি বিঘায় লাভ',
    'plot.result.lossPerBigha': 'প্রতি বিঘায় ক্ষতি',
    'plot.result.word.profit': 'লাভ',
    'plot.result.word.loss': 'ক্ষতি',
    'plot.result.basis.realized': 'বাস্তব বিক্রির টাকা থেকে',
    'plot.result.basis.expected': 'প্রত্যাশিত অনুমান থেকে',
    'plot.result.totalPrefix': 'মোট {word} {money}',
    'plot.stats.cost': 'মোট খরচ',
    'plot.stats.revenue': 'মোট আয়',
    'plot.stats.dadon': 'বাকি দাদন',
    'plot.stats.afterDadon': 'দাদন শোধের পরে',
    'plot.stats.sold': 'বিক্রি হয়েছে',
    'plot.stats.expectedCrop': 'প্রত্যাশিত ফলন',
    'plot.stats.unsold': 'বাকি ফসল',
    'plot.edit': 'প্লট সম্পাদনা',
    'plot.delete': 'প্লট মুছুন',
    'plot.delete.title': 'প্লট মুছবেন?',
    'plot.delete.msg': '“{name}” আর তার সব খরচ, বিক্রি ও দাদন মুছে যাবে।',
    'plot.summary': 'প্লটের হিসেব',
    'plot.picker': 'প্লট',

    'plotForm.title.new': 'নতুন প্লট',
    'plotForm.title.edit': 'প্লট সম্পাদনা',
    'plotForm.name': 'প্লটের নাম',
    'plotForm.name.ph': 'যেমন: উত্তর মাঠ',
    'plotForm.season': 'মৌসুম',
    'plotForm.year': 'সাল',
    'plotForm.year.ph': 'যেমন: ২০২৬',
    'plotForm.area': 'জমির পরিমাণ',
    'plotForm.unit': 'একক',
    'plotForm.template': 'ফসলের টেমপ্লেট',
    'plotForm.templateHint': 'টেমপ্লেটের বাজেট-ফলন-দাম নির্দেশক মাত্র — পরে নিজের মতো বদলে নিতে পারবেন।',
    'plotForm.template.custom': 'খালি (নিজে লিখব)',
    'plotForm.yield': 'প্রতি বিঘায় প্রত্যাশিত ফলন (কেজি)',
    'plotForm.price': 'প্রত্যাশিত দাম (৳/কেজি)',

    'exp.title': 'খরচের খাতা',
    'exp.plotPicker': 'কোন প্লটের খরচ?',
    'exp.stats.spent': 'মোট খরচ',
    'exp.stats.perBigha': 'প্রতি বিঘায় খরচ',
    'exp.add': 'খরচ যোগ করুন',
    'exp.voice': 'ভয়েসে বলুন',
    'exp.empty.title': 'এখনো কোনো খরচ লেখা হয়নি',
    'exp.empty.hint': 'বীজ, সার, সেচ, শ্রমিক — যা খরচ হয়, এই খাতায় লিখুন।',
    'exp.list.title': 'খরচের তালিকা',
    'exp.count': '{n} টি খরচ',
    'exp.form.title': 'নতুন খরচ',
    'exp.form.date': 'তারিখ',
    'exp.form.category': 'খাত',
    'exp.form.note': 'বিবরণ',
    'exp.form.note.ph': 'যেমন: ইউরিয়া ৫০ কেজি কেনা',
    'exp.form.amount': 'টাকা',
    'exp.form.amount.ph': 'যেমন: ১২৫০',
    'exp.col.date': 'তারিখ',
    'exp.col.category': 'খাত',
    'exp.col.note': 'বিবরণ',
    'exp.col.amount': 'টাকা',
    'exp.catTotal': '{cat} খাতে মোট {money}',

    'budget.title': 'বাজেট বনাম খরচ',
    'budget.hint': 'প্লট বানানোর সময় টেমপ্লেট থেকে বাজেট আসে; চাইলে এখানে বদলে সেভ করুন।',
    'budget.plan': 'পরিকল্পিত বাজেট (৳)',
    'budget.spent': 'খরচ হয়েছে',
    'budget.left': 'বাকি',
    'budget.overBy': 'ওভার {money}',
    'budget.status.ok': 'ঠিক আছে',
    'budget.status.warn': 'প্রায় শেষ',
    'budget.status.over': 'বাজেট ছাড়িয়েছে',
    'budget.status.unbudgeted': 'বাজেট নেই',
    'budget.warn.cat': 'সতর্কতা: {cat} খাতে বাজেটের ৯০% খরচ হয়ে গেছে!',
    'budget.warn.total': 'সতর্কতা: মোট বাজেটের ৯০% খরচ হয়ে গেছে!',
    'budget.save': 'বাজেট সেভ করুন',
    'budget.total': 'সর্বমোট বাজেট',
    'budget.col.budget': 'বাজেট',
    'budget.col.spent': 'খরচ',
    'budget.col.status': 'অবস্থা',

    'fert.title': 'সারের হিসাব (সহায়ক)',
    'fert.hint': 'ফসল আর জমির পরিমাণ দিলে নির্দেশক সারের পরিমাণ বের করে দেয়; দাম আপনার এলাকার মতো লিখুন।',
    'fert.disclaimer': 'এটা সরকারি নির্দেশিকা নয় — নির্দেশক ধারণা মাত্র। চূড়ান্ত সিদ্ধান্তের আগে উপজেলার কৃষি কর্মকর্তা / ডিএই-তে যাচাই করুন।',
    'fert.crop': 'ফসল',
    'fert.area': 'জমি (বিঘায়)',
    'fert.result': 'নির্দেশক সারের পরিমাণ',
    'fert.urea': 'ইউরিয়া',
    'fert.tsp': 'টিএসপি',
    'fert.mop': 'এমওপি',
    'fert.price': 'দাম (৳/কেজি)',
    'fert.total': 'আনুমানিক খরচ',
    'fert.add': 'এই সারের খরচ খাতায় যোগ করুন',
    'fert.needPlot': 'আগে একটি প্লট বেছে নিন।',
    'fert.indicativeTag': 'নির্দেশক',

    'sales.title': 'ফসল বিক্রির হিসাব',
    'sales.plotPicker': 'কোন প্লটের বিক্রি?',
    'sales.expect.title': 'ফলন ও দামের ধারণা',
    'sales.expect.yield': 'প্রতি বিঘায় ফলন (কেজি)',
    'sales.expect.price': 'দাম (৳/কেজি)',
    'sales.expect.hint': 'ধারণা বদলালে এখানে আপডেট করুন। বিক্রি শুরু হলে লাভ-ক্ষতি আসল বিক্রির টাকায় হিসেব হবে।',
    'sales.expect.save': 'সেভ করুন',
    'sales.stats.realized': 'বিক্রির আয় (বাস্তব)',
    'sales.stats.avg': 'গড় দাম (৳/কেজি)',
    'sales.stats.sold': 'বিক্রি হয়েছে (কেজি)',
    'sales.stats.unsold': 'বাকি ফসল (কেজি)',
    'sales.stats.unsoldValue': 'বাকি ফসলের আনুমানিক দাম',
    'sales.add': 'বিক্রি যোগ করুন',
    'sales.empty.title': 'এখনো কিছু বিক্রি হয়নি',
    'sales.empty.hint': 'ফসল বিক্রির পর এখানে লিখুন — তারিখ, কেজি, দাম, ক্রেতা।',
    'sales.list.title': 'বিক্রির তালিকা',
    'sales.count': '{n} টি বিক্রি',
    'sales.col.date': 'তারিখ',
    'sales.col.kg': 'কেজি',
    'sales.col.price': 'দাম/কেজি',
    'sales.col.total': 'মোট টাকা',
    'sales.col.buyer': 'ক্রেতা/বাজার',
    'sales.form.title': 'নতুন বিক্রি',
    'sales.form.date': 'তারিখ',
    'sales.form.kg': 'কত কেজি?',
    'sales.form.price': 'দাম (৳/কেজি)',
    'sales.form.buyer': 'ক্রেতা / বাজার',
    'sales.form.buyer.ph': 'যেমন: পাইকার, কাচারি বাজার',

    'report.title': 'রিপোর্ট',
    'report.plotPicker': 'কোন প্লটের রিপোর্ট?',
    'report.summary.title': 'মৌসুমের হিসেব',
    'report.costTable': 'খরচের হিসাব (খাত অনুযায়ী)',
    'report.netProfit': 'নিট লাভ-ক্ষতি',
    'report.revenue': 'মোট আয়',
    'report.basis.realized': 'বাস্তব বিক্রি থেকে',
    'report.basis.expected': 'প্রত্যাশিত অনুমান থেকে',
    'report.be.title': 'পুঁজি ওঠার হিসাব',
    'report.be.yield': 'লাভ-ক্ষতি সমান হতে ফলন দরকার: {kg} কেজি',
    'report.be.price': 'লাভ-ক্ষতি সমান হতে দাম দরকার: {money}/কেজি',
    'report.be.nowYield': 'এখন প্রত্যাশিত: {kg} কেজি',
    'report.be.nowPrice': 'এখন ধারণা: {money}/কেজি',
    'report.dadon': 'বাকি দাদন (সুদসহ)',
    'report.afterDadon': 'দাদন শোধের পরে হাতে',
    'report.whatIf.title': 'যদি-তাহলে কল্পনার হিসাব',
    'report.whatIf.yield': 'ফলন',
    'report.whatIf.price': 'দাম',
    'report.whatIf.net': 'নিট লাভ-ক্ষতি হবে',
    'report.whatIf.basisNote': 'এই হিসাব প্রত্যাশিত ফলন-দামের ধারণার উপরে চলে — বাস্তব বিক্রির নয়।',
    'report.whatIf.reset': 'আগের জায়গায় ফেরান',
    'report.grid.title': 'লাভ-ক্ষতির ছক (ফলন × দাম)',
    'report.grid.yield': 'ফলন ↓',
    'report.grid.price': 'দাম →',
    'report.grid.hint': 'প্রতি ঘরে ওই ফলন-দামে নিট লাভ (+) বা ক্ষতি (−) — টাকায়।',
    'report.compare.title': 'দুই প্লট / মৌসুমের তুলনা',
    'report.compare.a': 'প্রথম প্লট',
    'report.compare.b': 'দ্বিতীয় প্লট',
    'report.compare.costPerBigha': 'প্রতি বিঘায় খরচ',
    'report.compare.profitPerBigha': 'প্রতি বিঘায় লাভ-ক্ষতি',
    'report.compare.mix': 'খরচের ভাগ (খাত অনুযায়ী)',
    'report.compare.empty': 'তুলনা করতে অন্তত দুটি প্লট দরকার।',
    'report.compare.same': 'দুটি ভিন্ন প্লট বেছে নিন।',
    'report.tools.title': 'ডাটা ও টুল',
    'report.print': 'রিপোর্ট প্রিন্ট / PDF সেভ',
    'report.export': 'JSON ব্যাকআপ নামান',
    'report.import': 'JSON ফিরিয়ে আনুন',
    'report.reset': 'নমুনা ডাটায় ফিরে যান',
    'report.testsLink': 'হিসাব পরীক্ষা (tests.html)',

    'credit.title': 'দাদন খাতা (ধার-কর্জ)',
    'credit.hint': 'ইনপুট কেনার ধার টাকা — কার কাছ থেকে, কত সুদে, কবে দিতে হবে, এখানে লিখুন। বাকি টাকা প্লটের হিসেবে জুড়ে যায়।',
    'credit.add': 'ধার যোগ করুন',
    'credit.empty.title': 'কোনো দাদন লেখা নেই',
    'credit.empty.hint': 'ধার নিলে এখানে লিখে রাখুন — মেয়াদ পার হলে আগে দেখাবে।',
    'credit.list.title': 'দাদনের তালিকা',
    'credit.col.lender': 'কার কাছে',
    'credit.col.amount': 'ধার',
    'credit.col.due': 'মেয়াদ',
    'credit.col.outstanding': 'বাকি (সুদসহ)',
    'credit.totalOut': 'সব মিলিয়ে বাকি',
    'credit.overdue': 'মেয়াদ পেরিয়েছে',
    'credit.form.title': 'নতুন দাদন / ধার',
    'credit.form.lender': 'কার কাছ থেকে ধার',
    'credit.form.lender.ph': 'যেমন: ইনপুট বিক্রেতা, দাদনদার',
    'credit.form.amount': 'কত টাকা ধার',
    'credit.form.rate': 'সুদের হার (বছরে, %)',
    'credit.form.start': 'কবে নিয়েছেন',
    'credit.form.due': 'কবে শোধ করতে হবে',
    'credit.form.repaid': 'এখন পর্যন্ত ফেরত দিয়েছেন',
    'credit.interest': 'সুদ (জমা)',
    'credit.balance': 'আসল বাকি',

    'settings.theme': '???',
    'settings.theme.system': '???????? ????? ??????',
    'settings.theme.light': '????? (????)',
    'settings.theme.dark': '??? (?????)',
    'settings.title': 'সেটিংস',
    'settings.bigha': '১ বিঘা = কত শতক?',
    'settings.bigha.hint': 'এলাকাভেদে কম-বেশি হয় (সাধারণত ৩৩)। এখানে বদলালে সব হিসাব সেই মাপে চলবে।',
    'settings.fertPrices': 'সারের দাম (৳/কেজি)',
    'settings.data': 'ডাটা',
    'settings.about': 'ফসল খাতা — কৃষকের মৌসুমের খরচ, ফলন আর লাভ-ক্ষতির হিসাব। ইন্টারনেট ছাড়াই চলে, ডাটা ফোনেই থাকে।',

    'voice.btn': 'ভয়েসে বলুন',
    'voice.listening': 'শুনছি… বলুন, যেমন: “আজ সার কিনেছি তিন হাজার টাকা”',
    'voice.noSupport': 'এই ব্রাউজারে ভয়েস কাজ করে না — হাতে লিখে নিন।',
    'voice.heard': 'শোনা গেল: “{text}”',
    'voice.amountFilled': 'টাকার ঘরে সংখ্যা বসানো হলো — দেখে নিয়ে সেভ করুন।',
    'voice.noAmount': 'সংখ্যা শোনা যায়নি — বিবরণ লেখা হলো, টাকার ঘর নিজে ভরুন।',

    'toast.saved': 'সেভ হয়েছে',
    'toast.deleted': 'মুছে ফেলা হলো',
    'toast.plotSaved': 'প্লট সেভ হয়েছে',
    'toast.expenseSaved': 'খরচ লেখা হলো',
    'toast.saleSaved': 'বিক্রি লেখা হলো',
    'toast.creditSaved': 'দাদন লেখা হলো',
    'toast.fertAdded': 'সারের খরচ খাতায় যোগ হলো',
    'toast.exported': 'ব্যাকআপ নামানো হলো',
    'toast.imported': 'ব্যাকআপ ফিরে এসেছে',
    'toast.importBad': 'ফাইলটা ঠিক নয় — ফসল খাতার JSON দিন।',
    'toast.reset': 'নমুনা ডাটা বসে গেছে',
    'toast.needPlot': 'আগে একটি প্লট যোগ করুন বা বেছে নিন।',
    'toast.storage': 'ব্রাউজারে সেভ করা যাচ্ছে না — ডাটা শুধু এই খোলা পাতায় থাকবে।',

    'err.required': 'এই ঘরটা পূরণ করুন।',
    'err.name': 'নাম লিখুন (যেমন: উত্তর মাঠ)।',
    'err.number': 'সংখ্যা লিখুন — বাংলা বা ইংরেজি দুটোই চলবে (যেমন: ৫ বা 5)।',
    'err.positive': '০-এর বেশি সংখ্যা লিখুন।',
    'err.date': 'তারিখ বেছে নিন।',
    'err.year': 'সাল লিখুন, যেমন: ২০২৬।',
    'err.needPlot': 'আগে একটি প্লট যোগ করুন বা বেছে নিন।',

    'confirm.reset.title': 'সব মুছে নমুনা ডাটা?',
    'confirm.reset.msg': 'আপনার লেখা সব প্লট, খরচ, বিক্রি ও দাদন মুছে যাবে; নমুনা ডাটা বসে যাবে।',

    'footer.disclaimer': 'সারের পরিমাণ ও খরচের ধারণা নির্দেশক — আপনার এলাকার ডিএই / কৃষি কর্মকর্তার সঙ্গে যাচাই করে নিন।',
    'footer.offline': 'ইন্টারনেট ছাড়াও চলবে · ডাটা আপনার ফোনেই থাকে',

    'print.title': 'মৌসুমের হিসেব',
    'print.generated': 'তৈরির তারিখ: {date}',
    'print.plot': 'প্লট',
    'print.season': 'মৌসুম',
    'print.area': 'জমি',
    'print.costs': 'খরচের হিসাব (খাত অনুযায়ী)',
    'print.budget': 'বাজেট',
    'print.spent': 'খরচ',
    'print.sales': 'বিক্রির হিসাব',
    'print.noSales': 'বিক্রি এখনো হয়নি।',
    'print.credit': 'দাদনের হিসাব',
    'print.noCredit': 'দাদন নেই।',
    'print.result': 'ফলাফল',
    'print.beYield': 'সমান হতে ফলন:',
    'print.bePrice': 'সমান হতে দাম:',
    'print.perBigha': 'প্রতি বিঘায়',
    'print.note': 'এই পাতা ঋণের আবেদন, কিস্তি বা পারিবারিক হিসাব রাখতে ব্যবহার করা যাবে।',
    'print.disclaimer': 'সারের পরিমাণ ও ধারণা নির্দেশক — ডিএই / কৃষি কর্মকর্তার সঙ্গে যাচাই করুন।',
    'print.appName': 'ফসল খাতা',

    'tests.title': 'হিসাব পরীক্ষা',
    'tests.desc': 'নিচের পরীক্ষাগুলো calc.js-এর বিশুদ্ধ হিসাবগুলো যাচাই করে। সব সবুজ হলে হিসাব ঠিক আছে।',
    'tests.pass': 'পাস',
    'tests.fail': 'ফেইল',
    'tests.total': '{n} টির মধ্যে {p} টি পাস',
    'tests.rerun': 'আবার চালান',
    'tests.expected': 'প্রত্যাশিত',
    'tests.actual': 'পেলাম',
    'tests.dictParity': 'দুই ভাষার অনুবাদ-চাবি সমান আছে',
    'tests.templates': 'প্রতিটি ফসলের টেমপ্লেটে ৫টি খাত ও সারের মাত্রা আছে'
  };

  var en = {
    'doc.title': 'FasalLedger — field accounts',
    'a11y.skip': 'Skip to main',
    'a11y.nav': 'Main navigation',
    'a11y.required': 'Required',

    'app.name': 'FasalLedger',
    'app.tagline': 'Field accounts, in your palm',

    'header.settings': 'Settings',
    'header.langAria': 'Switch language',
    'header.switchToEn': 'English',
    'header.switchToBn': 'বাংলা',

    'nav.plots': 'Plots',
    'nav.expenses': 'Costs',
    'nav.sales': 'Sales',
    'nav.report': 'Report',

    'common.add': 'Add',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.close': 'Close',
    'common.confirm': 'Confirm',
    'common.total': 'Total',
    'common.date': 'Date',
    'common.amount': 'Amount',
    'common.note': 'Note',
    'common.category': 'Category',
    'common.plot': 'Plot',
    'common.perBigha': 'per bigha',
    'common.bigha': 'bigha',
    'common.decimal': 'decimal',
    'common.acre': 'acre',
    'common.hectare': 'hectare',
    'common.kg': 'kg',
    'common.approx': 'approx.',
    'common.optional': 'optional',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.season': 'Season',
    'common.year': 'Year',
    'common.crop': 'Crop',
    'common.choose': 'Choose',

    'cat.seed': 'Seed',
    'cat.fertilizer': 'Fertilizer',
    'cat.irrigation': 'Irrigation',
    'cat.labor': 'Labor',
    'cat.other': 'Other',

    'season.aman': 'Aman',
    'season.boro': 'Boro',
    'season.aus': 'Aus',
    'season.rabi': 'Rabi (winter)',
    'season.other': 'Other season',

    'unit.bigha': 'bigha',
    'unit.decimal': 'decimal (shotok)',
    'unit.acre': 'acre',
    'unit.hectare': 'hectare',

    'plots.title': 'Field map',
    'plots.subtitle': 'Bigger tile = bigger plot. Tap a tile to open its numbers.',
    'plots.add': 'Add a new plot',
    'plots.empty.title': 'No plots yet',
    'plots.empty.hint': 'Add a new plot — picking a crop template pre-fills a sensible budget, yield and price.',

    'plot.none.title': 'Pick a plot to see its numbers',
    'plot.none.hint': 'Tap any tile on the field map above.',
    'plot.area': 'Area',
    'plot.areaEq': '{b} bigha ≈ {d} decimals',
    'plot.result.profitPerBigha': 'Profit per bigha',
    'plot.result.lossPerBigha': 'Loss per bigha',
    'plot.result.word.profit': 'Profit',
    'plot.result.word.loss': 'Loss',
    'plot.result.basis.realized': 'from actual sales',
    'plot.result.basis.expected': 'from expected estimate',
    'plot.result.totalPrefix': 'Total {word} {money}',
    'plot.stats.cost': 'Total cost',
    'plot.stats.revenue': 'Total income',
    'plot.stats.dadon': 'Dadon outstanding',
    'plot.stats.afterDadon': 'After repaying dadon',
    'plot.stats.sold': 'Sold',
    'plot.stats.expectedCrop': 'Expected harvest',
    'plot.stats.unsold': 'Unsold crop',
    'plot.edit': 'Edit plot',
    'plot.delete': 'Delete plot',
    'plot.delete.title': 'Delete this plot?',
    'plot.delete.msg': '“{name}” and all its costs, sales and dadon entries will be deleted.',
    'plot.summary': 'Plot numbers',
    'plot.picker': 'Plot',

    'plotForm.title.new': 'New plot',
    'plotForm.title.edit': 'Edit plot',
    'plotForm.name': 'Plot name',
    'plotForm.name.ph': 'e.g. North field',
    'plotForm.season': 'Season',
    'plotForm.year': 'Year',
    'plotForm.year.ph': 'e.g. 2026',
    'plotForm.area': 'Area',
    'plotForm.unit': 'Unit',
    'plotForm.template': 'Crop template',
    'plotForm.templateHint': 'Template budget-yield-price figures are indicative only — you can change them any time.',
    'plotForm.template.custom': 'Blank (write my own)',
    'plotForm.yield': 'Expected yield per bigha (kg)',
    'plotForm.price': 'Expected price (৳/kg)',

    'exp.title': 'Cost ledger',
    'exp.plotPicker': 'Which plot’s costs?',
    'exp.stats.spent': 'Total spent',
    'exp.stats.perBigha': 'Cost per bigha',
    'exp.add': 'Add a cost',
    'exp.voice': 'Say it',
    'exp.empty.title': 'No costs recorded yet',
    'exp.empty.hint': 'Seed, fertilizer, irrigation, labor — write every cost in this ledger.',
    'exp.list.title': 'Cost list',
    'exp.count': '{n} costs',
    'exp.form.title': 'New cost',
    'exp.form.date': 'Date',
    'exp.form.category': 'Category',
    'exp.form.note': 'Note',
    'exp.form.note.ph': 'e.g. bought 50 kg urea',
    'exp.form.amount': 'Amount',
    'exp.form.amount.ph': 'e.g. 1250',
    'exp.col.date': 'Date',
    'exp.col.category': 'Category',
    'exp.col.note': 'Note',
    'exp.col.amount': 'Amount',
    'exp.catTotal': 'Total {cat}: {money}',

    'budget.title': 'Budget vs actual',
    'budget.hint': 'The template filled the budget when the plot was created; edit and save your own here.',
    'budget.plan': 'Planned budget (৳)',
    'budget.spent': 'Spent',
    'budget.left': 'Left',
    'budget.overBy': 'Over by {money}',
    'budget.status.ok': 'On track',
    'budget.status.warn': 'Almost used',
    'budget.status.over': 'Over budget',
    'budget.status.unbudgeted': 'No budget',
    'budget.warn.cat': 'Warning: 90% of the {cat} budget is already spent!',
    'budget.warn.total': 'Warning: 90% of the total budget is already spent!',
    'budget.save': 'Save budget',
    'budget.total': 'Total budget',
    'budget.col.budget': 'Budget',
    'budget.col.spent': 'Spent',
    'budget.col.status': 'Status',

    'fert.title': 'Fertilizer helper',
    'fert.hint': 'Pick a crop and area to get indicative fertilizer amounts; enter your local prices.',
    'fert.disclaimer': 'Not an official recommendation — indicative only. Verify with your local DAE / agriculture officer before deciding.',
    'fert.crop': 'Crop',
    'fert.area': 'Area (bigha)',
    'fert.result': 'Indicative fertilizer amounts',
    'fert.urea': 'Urea',
    'fert.tsp': 'TSP',
    'fert.mop': 'MoP',
    'fert.price': 'Price (৳/kg)',
    'fert.total': 'Estimated cost',
    'fert.add': 'Add this fertilizer cost to the ledger',
    'fert.needPlot': 'Pick a plot first.',
    'fert.indicativeTag': 'Indicative',

    'sales.title': 'Harvest sales',
    'sales.plotPicker': 'Which plot’s sales?',
    'sales.expect.title': 'Yield & price expectation',
    'sales.expect.yield': 'Yield per bigha (kg)',
    'sales.expect.price': 'Price (৳/kg)',
    'sales.expect.hint': 'Update your expectation here. Once sales begin, profit is computed from actual sales money.',
    'sales.expect.save': 'Save',
    'sales.stats.realized': 'Sales income (actual)',
    'sales.stats.avg': 'Average price (৳/kg)',
    'sales.stats.sold': 'Sold (kg)',
    'sales.stats.unsold': 'Unsold crop (kg)',
    'sales.stats.unsoldValue': 'Estimated value of unsold crop',
    'sales.add': 'Add a sale',
    'sales.empty.title': 'Nothing sold yet',
    'sales.empty.hint': 'After selling harvest, record it here — date, kg, price, buyer.',
    'sales.list.title': 'Sales list',
    'sales.count': '{n} sales',
    'sales.col.date': 'Date',
    'sales.col.kg': 'Kg',
    'sales.col.price': 'Price/kg',
    'sales.col.total': 'Total',
    'sales.col.buyer': 'Buyer / market',
    'sales.form.title': 'New sale',
    'sales.form.date': 'Date',
    'sales.form.kg': 'How many kg?',
    'sales.form.price': 'Price (৳/kg)',
    'sales.form.buyer': 'Buyer / market',
    'sales.form.buyer.ph': 'e.g. wholesaler, karai bazar',

    'report.title': 'Report',
    'report.plotPicker': 'Which plot’s report?',
    'report.summary.title': 'Season numbers',
    'report.costTable': 'Cost breakdown (by category)',
    'report.netProfit': 'Net profit / loss',
    'report.revenue': 'Total income',
    'report.basis.realized': 'from actual sales',
    'report.basis.expected': 'from expected estimate',
    'report.be.title': 'Break-even',
    'report.be.yield': 'Yield needed to break even: {kg} kg',
    'report.be.price': 'Price needed to break even: {money}/kg',
    'report.be.nowYield': 'Currently expected: {kg} kg',
    'report.be.nowPrice': 'Current assumption: {money}/kg',
    'report.dadon': 'Dadon outstanding (with interest)',
    'report.afterDadon': 'In hand after repaying dadon',
    'report.whatIf.title': 'What-if analysis',
    'report.whatIf.yield': 'Yield',
    'report.whatIf.price': 'Price',
    'report.whatIf.net': 'Net profit / loss becomes',
    'report.whatIf.basisNote': 'This analysis uses the expected yield-price assumption, not actual sales.',
    'report.whatIf.reset': 'Reset',
    'report.grid.title': 'Profit / loss grid (yield × price)',
    'report.grid.yield': 'Yield ↓',
    'report.grid.price': 'Price →',
    'report.grid.hint': 'Each cell: net profit (+) or loss (−) in taka at that yield and price.',
    'report.compare.title': 'Compare two plots / seasons',
    'report.compare.a': 'First plot',
    'report.compare.b': 'Second plot',
    'report.compare.costPerBigha': 'Cost per bigha',
    'report.compare.profitPerBigha': 'Profit per bigha',
    'report.compare.mix': 'Cost mix (by category)',
    'report.compare.empty': 'At least two plots are needed to compare.',
    'report.compare.same': 'Pick two different plots.',
    'report.tools.title': 'Data & tools',
    'report.print': 'Print report / save PDF',
    'report.export': 'Download JSON backup',
    'report.import': 'Restore from JSON',
    'report.reset': 'Reset to sample data',
    'report.testsLink': 'Calculation tests (tests.html)',

    'credit.title': 'Dadon ledger (credit)',
    'credit.hint': 'Money borrowed for inputs — from whom, at what interest, due when. Outstanding is included in the plot summary.',
    'credit.add': 'Add a loan',
    'credit.empty.title': 'No dadon recorded',
    'credit.empty.hint': 'Record borrowed money here — overdue entries show up first.',
    'credit.list.title': 'Loan list',
    'credit.col.lender': 'Lender',
    'credit.col.amount': 'Borrowed',
    'credit.col.due': 'Due',
    'credit.col.outstanding': 'Outstanding (with interest)',
    'credit.totalOut': 'Total outstanding',
    'credit.overdue': 'Overdue',
    'credit.form.title': 'New dadon / loan',
    'credit.form.lender': 'Borrowed from',
    'credit.form.lender.ph': 'e.g. input dealer, money lender',
    'credit.form.amount': 'Amount borrowed',
    'credit.form.rate': 'Interest rate (yearly, %)',
    'credit.form.start': 'Borrowed on',
    'credit.form.due': 'Due date',
    'credit.form.repaid': 'Repaid so far',
    'credit.interest': 'Interest accrued',
    'credit.balance': 'Principal left',

    'settings.theme': 'Theme',
    'settings.theme.system': 'Follow device',
    'settings.theme.light': 'Light',
    'settings.theme.dark': 'Dark',
    'settings.title': 'Settings',
    'settings.bigha': '1 bigha = how many decimals?',
    'settings.bigha.hint': 'Varies by region (usually 33). All conversions follow this setting.',
    'settings.fertPrices': 'Fertilizer prices (৳/kg)',
    'settings.data': 'Data',
    'settings.about': 'FasalLedger — a farmer’s seasonal cost, yield and profit ledger. Works offline; data stays on your phone.',

    'voice.btn': 'Say it',
    'voice.listening': 'Listening… say something like “bought fertilizer today, three thousand taka”',
    'voice.noSupport': 'Voice notes do not work in this browser — type it instead.',
    'voice.heard': 'Heard: “{text}”',
    'voice.amountFilled': 'A number was placed in the amount box — check it and save.',
    'voice.noAmount': 'No number heard — the note was filled; enter the amount yourself.',

    'toast.saved': 'Saved',
    'toast.deleted': 'Deleted',
    'toast.plotSaved': 'Plot saved',
    'toast.expenseSaved': 'Cost recorded',
    'toast.saleSaved': 'Sale recorded',
    'toast.creditSaved': 'Dadon recorded',
    'toast.fertAdded': 'Fertilizer cost added to the ledger',
    'toast.exported': 'Backup downloaded',
    'toast.imported': 'Backup restored',
    'toast.importBad': 'That file is not right — give a FasalLedger JSON file.',
    'toast.reset': 'Sample data restored',
    'toast.needPlot': 'Add or pick a plot first.',
    'toast.storage': 'Cannot save in this browser — data will only live on this open page.',

    'err.required': 'Please fill this box.',
    'err.name': 'Write a name (e.g. North field).',
    'err.number': 'Enter a number — Bangla or English digits both work (e.g. ৫ or 5).',
    'err.positive': 'Enter a number greater than 0.',
    'err.date': 'Pick a date.',
    'err.year': 'Enter the year, e.g. 2026.',
    'err.needPlot': 'Add or pick a plot first.',

    'confirm.reset.title': 'Erase everything and restore sample data?',
    'confirm.reset.msg': 'All your plots, costs, sales and dadon entries will be deleted; sample data will be restored.',

    'footer.disclaimer': 'Fertilizer amounts and cost figures are indicative — verify with your local DAE / agriculture officer.',
    'footer.offline': 'Works offline · data stays on your phone',

    'print.title': 'Season numbers',
    'print.generated': 'Generated: {date}',
    'print.plot': 'Plot',
    'print.season': 'Season',
    'print.area': 'Area',
    'print.costs': 'Cost breakdown (by category)',
    'print.budget': 'Budget',
    'print.spent': 'Spent',
    'print.sales': 'Sales',
    'print.noSales': 'No sales yet.',
    'print.credit': 'Dadon / loans',
    'print.noCredit': 'No dadon.',
    'print.result': 'Result',
    'print.beYield': 'Yield to break even:',
    'print.bePrice': 'Price to break even:',
    'print.perBigha': 'per bigha',
    'print.note': 'This page can be used for loan applications, installments or family records.',
    'print.disclaimer': 'Fertilizer amounts and assumptions are indicative — verify with DAE / agriculture officer.',
    'print.appName': 'FasalLedger',

    'tests.title': 'Calculation tests',
    'tests.desc': 'These tests check the pure functions in calc.js. All green means the math is correct.',
    'tests.pass': 'Pass',
    'tests.fail': 'Fail',
    'tests.total': '{p} of {n} passed',
    'tests.rerun': 'Run again',
    'tests.expected': 'Expected',
    'tests.actual': 'Got',
    'tests.dictParity': 'Translation keys match across both languages',
    'tests.templates': 'Every crop template has all 5 cost categories and fertilizer doses'
  };

  var dict = { bn: bn, en: en };
  var lang = 'bn';

  var BN_DIGITS = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
  var EN_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };

  function toBanglaDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[d]; });
  }

  function normalizeDigits(s) {
    return String(s).replace(/[০-৯]/g, function (d) { return EN_DIGITS[d]; });
  }

  /* Accepts both Bangla and English digits, commas and spaces. */
  function parseNumber(s) {
    var cleaned = normalizeDigits(s).replace(/[,\s]/g, '');
    var n = parseFloat(cleaned);
    return isNaN(n) ? NaN : n;
  }

  function fmtNum(n, opts) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    var locale = lang === 'bn' ? 'bn-BD' : 'en';
    var out;
    try {
      out = new Intl.NumberFormat(locale, opts || {}).format(n);
    } catch (e) {
      out = String(n);
    }
    /* Safety net: guarantee Bangla numerals even if ICU falls back to ASCII. */
    if (lang === 'bn') out = toBanglaDigits(out);
    return out;
  }

  function fmtMoney(n, maxFrac) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    var abs = Math.abs(n);
    var body = fmtNum(abs, { maximumFractionDigits: typeof maxFrac === 'number' ? maxFrac : 0 });
    return (n < 0 ? '−' : '') + '৳' + body;
  }

  function fmtPct(x) {
    if (!isFinite(x)) return '—';
    return fmtNum(x, { maximumFractionDigits: 0, signDisplay: 'never' }) + '%';
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return String(iso);
    var locale = lang === 'bn' ? 'bn-BD' : 'en-GB';
    var out;
    try {
      out = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
    } catch (e) {
      out = String(iso);
    }
    if (lang === 'bn') out = toBanglaDigits(out);
    return out;
  }

  /* {placeholders} substitution. */
  function t(key, vars) {
    var s = dict[lang][key] || dict.bn[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return s;
  }

  /* Applies the dictionary to static markup: data-i18n (text),
   * data-i18n-placeholder, data-i18n-aria-label, data-i18n-title. */
  function applyStatic(root) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n-placeholder]'), function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n-aria-label]'), function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-i18n-title]'), function (el) {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
  }

  function setLang(l) {
    lang = (l === 'en') ? 'en' : 'bn';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('lang', lang);
    }
  }

  function getLang() { return lang; }

  global.I18N = {
    t: t,
    dict: dict,
    setLang: setLang,
    getLang: getLang,
    applyStatic: applyStatic,
    fmtNum: fmtNum,
    fmtMoney: fmtMoney,
    fmtPct: fmtPct,
    fmtDate: fmtDate,
    parseNumber: parseNumber,
    normalizeDigits: normalizeDigits,
    toBanglaDigits: toBanglaDigits
  };
})(typeof window !== 'undefined' ? window : this);
