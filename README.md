# ফসল খাতা — FasalLedger

**Bangla-first, offline-capable seasonal plot & cost planner for Bangladeshi farmers.**
A farmer's খাতা (ruled ledger book) meets a field map: it tracks seed, fertilizer, irrigation
and labor costs per plot, converts land units (বিঘা / শতক / একর / হেক্টর), plans budgets,
records harvest sales and dadon (ধার-কর্জ) credit, and answers the one question that matters —
**"এই প্লটে প্রতি বিঘায় আমার লাভ কত?"** (what do I earn per bigha after all costs?).

Built for the **TechArenaX Vibe Coding Challenge** — Theme: *Power Everyday Business*;
categories: **Agriculture & Local Supply Chains** + **Personal Finance & Smart Commerce**.

Static web app. No backend, no login, no build step. Deployable on Vercel or Netlify as-is.
Works offline after first load (PWA). All data stays on the farmer's phone (localStorage,
JSON export/import, reset to sample data).

---

## Problem

A smallholder's season lives in scattered paper khatas and memory:

- Input costs (seed, fertilizer, irrigation, labor) are noted in fragments across months, so **cost per bigha is never known** until the season ends — often as a surprise loss.
- Land is measured in local units (bigha/shotok), machinery and advisors use acres/hectares — **unit math errors** are routine.
- Dadon (informal credit from input dealers) has fuzzy interest and due dates; the balance is not subtracted when judging "profit".
- At sale time, farmers cannot quickly tell whether a paikar's offer beats their **break-even price**, or what price the unsold part must fetch.

FasalLedger is that khata, digitized in farmer-friendly Bangla, on the low-end Android
phone the farmer already owns, working even without internet.

## Target users

- **Smallholder farmers** with 1–50 bigha / shotok plots (rice, potato, tomato, maize, jute, mustard) in Bangladesh, on low-end Android phones, low literacy comfort with English.
- **Agri-input buyers** who purchase fertilizer per bigha and want an indicative dose × price check before paying.
- **Farm families** tracking seasonal income — the printable Bangla report doubles as a loan-application / family record sheet (Personal Finance angle).

## Screenshots

> Placeholders — capture on a 360px viewport before submitting:

| Shot | Where |
| --- | --- |
| `screenshots/01-plots.png` | Field map + hero profit strip (bn) |
| `screenshots/02-expenses.png` | Budget vs actual with 90% warning |
| `screenshots/03-sales.png` | Sales list + unsold stock |
| `screenshots/04-report.png` | What-if sliders + 5×5 grid + comparison |
| `screenshots/05-dark.png` | Dark mode |
| `screenshots/06-print.png` | Printable season report |

## Features

### Working (verified end-to-end in a headless browser)

- **Bangla-first i18n**: bn by default, English toggle (remembered); ALL visible text — UI, errors, empty states, table headers, chart labels, printed report — from one 305-key dictionary (bn+en), with a parity test.
- **Bangla numerals everywhere** via `Intl.NumberFormat('bn-BD')` + manual digit-map safety net; numeric inputs accept **both Bangla and English digits** (`১২৫০` = `1250`); currency as ৳.
- **Land units**: bigha / decimal (shotok) / acre / hectare; **1 bigha = 33 decimals as a user-editable setting**; all conversions re-derive from it.
- **Field-map plot tiles** sized by relative area, season color-coded (Aman/water-blue, Boro/paddy-green, Aus/straw-gold, Rabi/soil, Other/muted) with text labels so color is never the only signal.
- **Hero result strip**: per-bigha profit/loss in large Bangla numerals with direction icon + লাভ/ক্ষতি word (never color alone), above the fold.
- **Expense ledger** with 5 categories (বীজ, সার, সেচ, শ্রমিক, অন্যান্য), ruled-ledger rows, per-category totals.
- **a. Budget vs actual**: planned budget per category per plot, progress bars, over/under chips, and a ≥90% warning (aria-live).
- **c. Crop templates**: Aman/Boro/Aus rice, potato, tomato, maize, jute, mustard — editable indicative per-bigha cost split, yield and price; new plots start with a sensible budget scaled to area.
- **d. Fertilizer helper**: indicative urea/TSP/MoP amounts for crop × area, priced with user-entered (persisted) per-kg prices, one tap adds the cost to the ledger. Labeled নির্দেশক / non-official with DAE verification note.
- **b. Sales tracking**: multiple harvest sales (date, kg, ৳/kg, buyer/market); realized revenue, average price, unsold stock + estimated value; **net profit uses real sales when present, otherwise the expected estimate**.
- **g. Dadon (credit) tracker**: lender, amount, interest rate, dates, repayment; simple-interest accrual, overdue flag, outstanding included in plot summary ("দাদন শোধের পরে হাতে").
- **Break-even** yield & price, cost/bigha, net and per-bigha figures in the report.
- **e. What-if sensitivity**: ±30% sliders for yield and price with live net profit, plus a 5×5 profit/loss grid.
- **f. Season/plot comparison**: cost per bigha, profit per bigha, and category cost-mix stacked bars — hand-built SVG, no chart library.
- **h. Printable Bangla season report**: print stylesheet + window.print() "Save as PDF" — summary page for loan applications / family records.
- **i. Voice quick-add** (optional): Web Speech API (bn-BD) fills the expense note and amount from speech when the browser supports it; graceful fallback + Bangla message otherwise.
- **Data ownership**: localStorage wrapped in try/catch (private-mode warning), JSON export/import (validated, with Bangla error message), reset to sample data.
- **PWA**: manifest + service worker (cache-first shell) — verified offline load; installable over HTTPS.
- **Accessibility**: WCAG-AA contrast (light+dark), ≥44px tap targets, visible :focus-visible outlines, semantic landmarks, labelled inputs, native `<dialog>` (Esc/backdrop), aria-live for results & warnings, tablist with arrow-key support, `prefers-reduced-motion` and `prefers-color-scheme` (dark mode) respected.
- **tests.html**: 55 plain assertions over the pure calc functions — unit conversions (1 bigha = 33 decimals), break-even = cost/price, budget levels, interest, fertilizer scaling, digit parsing, dictionary parity. All green.

### Planned (honest backlog)

- Voice parsing of **spoken Bangla number words** ("তিন হাজার টাকা") — currently only digits in the transcript are picked up.
- Gypsum / zinc / micronutrients in the fertilizer helper; per-dose application timing (split doses).
- Multiple harvest batches with quality grades and per-batch storage costs.
- Dadon amortization options (interest-first vs principal-first repayment).
- Report sharing as an image/HTML link (currently browser print-to-PDF only).
- Optional encrypted cloud backup (explicitly out of the offline-only scope for the challenge).
- Migration of the original single-file FasalLedger localStorage format (see "What changed").

## AI tools used

- **GLM (Z.ai) agent** — all code, i18n dictionary, and design generation; refactors and debugging.
- **agent-browser** (headless Chromium CLI) — automated end-to-end self-verification: tab walkthrough, dialogs, forms, offline reload, error collection.
- **z-ai vision (VLM)** — visual review of 360px / dark-mode screenshots for layout defects.
- All numbers and claims were reviewed by the human author; every agronomic figure is user-editable and labeled indicative.

## Design notes

- Botanical Ledger theme: warm canvas, white cards, deep botanical green primary, amber accents, semantic profit/warn/loss pairs.
- Fonts: `Inter` for Latin/numerals if bundled locally in `/fonts` (SIL OFL); otherwise `system-ui`. Bangla uses `Noto Sans Bengali`/`Hind Siliguri` fallback. No external font/CDN requests.
- Theme control: Light/Dark/System persisted in settings; applied before first paint; `theme-color` updated.

## How to run

No build step.

```bash
# any static server (service worker needs http/localhost):
python3 -m http.server 8000        # then open http://localhost:8000/
```

- **Vercel / Netlify**: deploy the folder as a static site (or drag-and-drop); zero config, no functions needed.
- **Open locally**: `index.html` directly works too (service worker self-skips on `file://`).
- **Tests**: open `tests.html` — all 55 assertions should be green.
- **PWA install**: served over HTTPS → browser install prompt (icon, name, offline).

## Data & assumptions (and their sources)

> Nothing here is official data. Every agronomic number is an **indicative, editable placeholder**
> shown in-app with: "নির্দেশক ধারণা মাত্র — উপজেলার কৃষি কর্মকর্তা / ডিএই-তে যাচাই করুন" (verify with your local DAE / agriculture officer).

| Assumption | Value used | Basis |
| --- | --- | --- |
| 1 bigha | 33 decimals (user-editable) | Common Bangladesh convention; regional variance is exactly why it is a setting |
| 1 acre | 100 decimals | Standard land-measure arithmetic |
| 1 hectare | 2.47105 acres (247.105 decimals) | Metric conversion constant |
| Fertilizer doses (urea/TSP/MoP per bigha) | e.g. rice 28/18/12 kg | Mid-range folklore values, NOT DAE dose charts; editable per crop template |
| Per-bigha cost splits, yields, prices per crop | e.g. Aman rice ≈ ৳11,300/bigha, 650 kg/bigha, ৳28/kg | Plausible mid-points for a demo dataset; fully editable; sample data marked as demo |
| Fertilizer market prices | urea ৳22, TSP ৳28, MoP ৳19 per kg | Indicative defaults, user-editable and persisted |
| Dadon interest | simple annual interest on principal, accrued to min(today, due date) | Transparent, minimal model; shown with breakdown |
| Break-even / profit | break-even yield = cost/price; net = revenue − costs | Arithmetic definitions (tested in tests.html) |

Sources: no official DAE/BRRI/BBS publication was used or quoted — intentionally, to avoid
inventing "official" data. The disclaimer appears on every relevant surface (footer,
fertilizer helper, print sheet, settings).

## Known limitations

- Fertilizer helper covers urea/TSP/MoP only, and one application (no split-dose schedule).
- Voice quick-add: digit extraction only (Bangla or English numerals in the transcript), and requires a browser with Web Speech API.
- Print output depends on the browser's print-to-PDF.
- Service worker cache is version-pinned (`CACHE` in `sw.js`): **bump it whenever files change**, or returning installs keep the old shell.
- No migration from the original single-file app's localStorage: the original attachment did not reach this workspace, so the baseline was rebuilt from its written spec (all documented calculations preserved) and the store key is new (`fasalledger.v3`); old data can be re-entered or brought in via JSON import after manual mapping.
- Sample data uses fixed 2026-season dates for a coherent demo.
- English mode shows plot names and notes exactly as typed (user content is never machine-translated).

## What changed vs. the baseline app

The original single-file "FasalLedger" attachment did not arrive in the working environment,
so its baseline (land-unit conversion with editable 1 bigha = 33 decimals, cost-per-area,
break-even yield & price, net profit/loss, localStorage, JSON export/import, reset to sample
data) was rebuilt exactly per the upgrade brief and then extended — nothing in the brief's
baseline behavior was dropped:

1. Rebuilt baseline math in a pure, testable module (`calc.js`, 55 assertions).
2. Bangla-first i18n (single bn/en dictionary, ৳, bn-BD numerals, dual-digit input) + English toggle.
3. Ledger-khata design system + field-map tiles + hero result strip; mobile-first bottom nav (4 tabs); dark mode; reduced motion; AA contrast.
4. New features in the requested priority order: a budget vs actual (90% warning), b sales tracking, c crop templates, d fertilizer helper, e what-if + 5×5 grid, f season comparison (SVG), g dadon tracker, h printable report, i voice quick-add.
5. PWA (manifest + service worker), offline-first verified.
6. Code-quality split: `calc.js` (pure) / `i18n.js` (strings) / `data/templates.js` (crop data) / `app.js` (DOM, single delegated listener, no inline handlers) / `style.css` / `tests.html` + `tests.js`.

## Project structure

```
FasalLedger/
├── index.html            # app shell, dialogs, bottom nav (all text via data-i18n)
├── style.css             # Botanical Ledger design system, theme tokens, print styles
├── app.js                # DOM layer: state, views, dialogs, SVG charts, print, voice
├── calc.js               # pure calculation functions (no DOM)
├── i18n.js               # bn/en dictionary + number/date/digit formatting & parsing
├── tests.html + tests.js# 55 plain assertions over calc.js (+ dictionary parity)
├── sw.js                 # service worker: cache-first offline shell
├── manifest.webmanifest  # PWA manifest (Bangla name)
├── data/
│   └── templates.js      # indicative crop templates (editable, non-official)
└── icons/                # icon.svg + generated PNG 192/512
```
