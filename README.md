# FasalLedger (ফসল খাতা)

Bangla-first, offline-capable seasonal farm ledger for smallholder farmers in Bangladesh. FasalLedger helps track plot-wise costs, budgets, sales, and informal credit (dadon), then turns them into clear per-bigha profit/loss insights.

## Why FasalLedger

Small farm decisions are often made from memory or scattered notebooks:
- Costs are recorded in fragments, so true cost per bigha is unclear.
- Local land units (bigha/shotok) create conversion mistakes.
- Informal credit balances are hard to track against seasonal profit.
- At sale time, farmers need a quick break-even and net-profit view.

FasalLedger brings these workflows into one mobile-first, offline web app.

## Core Features

- **Plot & season tracking**: Manage plots by season/year with local land units (bigha, shotok/decimal, acre, hectare).
- **Expense ledger**: Record seed, fertilizer, irrigation, labor, and other costs per plot.
- **Budget vs actual**: Category budgets, progress, and near-limit warnings.
- **Crop templates**: Indicative starter templates for common crops; fully editable.
- **Fertilizer helper**: Indicative urea/TSP/MoP estimate by crop and area; user-editable prices.
- **Sales tracking**: Multiple sales entries with realized revenue, average price, and unsold stock estimate.
- **Dadon/credit tracker**: Principal, simple interest accrual, repayment, overdue status, and outstanding balance.
- **Reports & what-if**: Break-even, net/per-bigha result, sensitivity sliders, 5x5 yield-price grid, and plot comparison charts.
- **Printable report**: Browser print/save-as-PDF season report.
- **Bangla/English UI**: Language toggle with Bangla-first interface; Bangla and English digit input supported.
- **Offline-first PWA**: Service worker + manifest; works after first load and can be installed over HTTPS.
- **Local data ownership**: Data stays in browser localStorage with JSON export/import and reset-to-sample-data.

## Technology

- Static web app: HTML, CSS, vanilla JavaScript (no framework, no build step)
- PWA: `manifest.webmanifest` + `sw.js`
- Storage: `localStorage` with JSON backup/restore
- Charts/visuals: hand-built SVG (no chart library)

## Project Structure

```text
FasalLedger/
├── index.html              # App shell, views, dialogs
├── style.css               # Design system, responsive layout, print styles
├── app.js                  # App state, UI rendering, interactions
├── calc.js                 # Pure calculation functions
├── i18n.js                 # Bangla/English dictionary and formatting helpers
├── data/
│   └── templates.js        # Indicative crop templates and default fertilizer prices
├── icons/                  # App icons (SVG/PNG)
├── manifest.webmanifest    # PWA manifest
└── sw.js                   # Service worker (offline cache)
```

## Run Locally

Service workers require HTTP/HTTPS (or localhost).

```bash
# from the project root
python -m http.server 8000
```

Open `http://localhost:8000/`.

You can also open `index.html` directly for quick UI checks, but service-worker/offline behavior is limited on `file://`.

## Deploy

Deploy as a static site (no backend required):
- **Vercel**: Import the repo/folder, framework preset "Other", no build command, output as root.
- **Netlify**: Drag-and-drop the folder or deploy from Git with no build command.

For PWA installability, serve over HTTPS.

## Data, Assumptions, and Disclaimer

- All agronomic values (fertilizer doses, template yields/prices/cost splits, default fertilizer prices) are **indicative placeholders**.
- Verify recommendations with local DAE/agriculture officers before real-world decisions.
- Land conversion default is **1 bigha = 33 decimals** (user-editable in settings).
- Dadon interest is modeled as simple annual interest accrued to `min(today, due date)`.
- The app stores data locally in the browser; clearing site data or using private mode can affect persistence. Use JSON export for backup.

## Privacy

FasalLedger has no backend and does not require an account. Your farm data stays on your device unless you explicitly export it.

## License

No license file is included yet. Add a `LICENSE` file before public open-source distribution.
