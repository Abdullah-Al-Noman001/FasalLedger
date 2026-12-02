# FasalLedger - Development Plan

Team GREENMIND - TechArenaX Vibe Coding Challenge Season 01 - Theme 03 (Power Everyday Business)
Categories: Agriculture & Local Supply Chains + Personal Finance & Smart Commerce

> **Instructions for the AI assistant reading this file:** Work through the phases in order. Finish and test each phase before starting the next. Do not break the existing calculations in `calc.js` or the tests in `tests.js`. After every phase, report what changed and what is still incomplete or unverified.

## Status (updated 2026-12-02)

| Area | Status | Notes |
|---|---|---|
| Phase 1 - Settings icon | Done | Gear icon in header; no sun/moon. |
| Phase 2 - Botanical Ledger theme | In progress | Botanical tokens, hairline cards, green hero, amber focus, Light/Dark/System, no external fonts/CDN, SW v7. Need browser visual QA and full a11y pass. |
| Phase 3 - Core features | Not started | Implement in order; keep existing behavior working. |
| Phase 4 - Quality/polish pass | Not started | Required for "everything working and polished". |
| Phase 5 - Submission | Not started | After app is stable. |

**Goal:** Everything working and polished - all UI elements functional, consistent, accessible, and responsive.

## UI/UX Polish Checklist (must pass)

- [ ] Settings icon is a clear gear; no ambiguous sun/moon/light-mode cue.
- [ ] Theme selector (Light/Dark/System) works, persists, no FOUC, theme-color updates.
- [ ] All text from `i18n.js` (bn/en), Bangla numerals/input accepted, no hardcoded UI strings.
- [ ] Consistent spacing, radius, borders, shadows, button/input states across all views/dialogs.
- [ ] Profit/loss uses text + icon/sign, never color alone; WCAG AA contrast in light/dark.
- [ ] 360px/mobile layout clean; no overflow/cutoff; tap targets >=44px; visible focus ring.
- [ ] Keyboard flow, dialog Esc/backdrop, tab order, aria labels, aria-live warnings correct.
- [ ] `prefers-reduced-motion` respected; print report styles intact.
- [ ] No console errors; offline after first load; `tests.html` all green.

---

## 1. Key dates (Bangladesh time, UTC+6)

| Date | What |
|---|---|
| 5 Dec 2026, 11:59 PM | Registration closes (BDT 100 via bKash, Nagad or Rocket) |
| 7 Dec 2026, 12:00 AM | Submission opens |
| 10 Dec 2026, 11:59 PM | Submission closes. Aim to submit by 9 Dec evening. |

Judging weights: Problem Solving 25% · Functionality 25% · UI/UX & Accessibility 20% · Innovation 15% · Code Quality 10% · Demo 5%.

## 2. Current state

Static PWA, no backend, no build step. Files: `index.html`, `style.css`, `app.js`, `calc.js`, `i18n.js`, `data/templates.js`, `sw.js`, `manifest.webmanifest`, `tests.html`, `tests.js`, `icons/`, `README.md`.

Bangla-first with an English toggle. Data is stored in `localStorage` with JSON export, import and reset.

## 3. Problems to fix first

1. **The settings button icon looks like a sun, so it reads as a dark/light mode toggle.** It must look like a gear.
2. **The visual theme is disliked.** The cream "ruled ledger paper" background, 4px corners and beige surfaces feel dated. Replace it with a fresher, cleaner look.
3. There is no manual theme control. The app only follows the system setting.

---

## Phase 1 – Settings icon (≈10 min)

In `index.html`, find the button with `data-action="settings-open"` and replace its `<svg>` with the gear below (Lucide "settings" icon, ISC licence):

```html
<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
  <circle cx="12" cy="12" r="3"/>
</svg>
```

Check the `aria-label` still says "সেটিংস" / "Settings" via `header.settings` in `i18n.js`.

**Done when:** the header shows a globe (language) button and a gear (settings) button, and nothing resembles a sun or moon.

---

## Phase 2 – New theme "Fresh Field" (≈45 min)

### Design direction

Clean, bright and modern, like a good fintech app, with farm colours as accents only. Remove the paper texture.

- Remove the `repeating-linear-gradient` ruled lines from `body` in `style.css`.
- Increase `--radius` from `4px` to `12px` (use `8px` for small inputs and chips).
- Make cards white on a very light green-grey page, with a soft shadow `0 1px 2px rgba(16,40,28,.06), 0 4px 12px rgba(16,40,28,.05)`. Use one border colour, `--line`.
- Keep the profit/loss result strip as the main visual moment: large Bangla numerals, solid green (profit) or red (loss) background with white text and an icon (never colour alone).
- Primary buttons are solid green. Secondary buttons are outlined. Danger buttons stay red-soft.
- Keep the Noto Sans Bengali / Hind Siliguri font stack and line-height of at least 1.6.
- Keep motion minimal and respect `prefers-reduced-motion`.

### Colour tokens

Replace the `:root` token block and the dark `@media` block in `style.css` with the following. The old `--margin-rule` token can stay, or be removed along with any rule that uses it.

```css
:root {
  --paper:#F3F7F4; --surface:#FFFFFF; --surface-2:#EAF1EC;
  --ink:#12261C; --muted:#526459; --line:#D5E1D9; --line-strong:#A9BCB0;
  --green:#0E7A4F; --green-ink:#0A5C3B; --green-soft:#DDF3E7;
  --gold:#E8A317; --gold-ink:#8A5A00; --gold-soft:#FFF1CC;
  --soil:#7A5638; --soil-soft:#F1E8DE;
  --blue:#0B6FB0; --blue-soft:#DCEEF9;
  --red:#C0392B; --red-ink:#9C2D21; --red-soft:#FCE8E5;
  --margin-rule:#C0392B;
  --radius:12px;
  --shadow:0 1px 2px rgba(16,40,28,.06),0 4px 12px rgba(16,40,28,.05);
}

/* Dark: used when the user picks Dark, or picks System and the OS is dark */
:root[data-theme="dark"] {
  --paper:#0E1713; --surface:#15211B; --surface-2:#1B2A22;
  --ink:#E7F1EB; --muted:#A3B6AB; --line:#28392F; --line-strong:#3A5144;
  --green:#4FD18F; --green-ink:#7BE2AD; --green-soft:#153326;
  --gold:#F2B840; --gold-ink:#F2B840; --gold-soft:#33290F;
  --soil:#D2A878; --soil-soft:#2B2319;
  --blue:#6CB8E8; --blue-soft:#12293A;
  --red:#FF8F80; --red-ink:#FF8F80; --red-soft:#3A1F1B;
  --margin-rule:#FF8F80;
  --shadow:none;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    /* repeat exactly the same values as :root[data-theme="dark"] above */
  }
}
```

To avoid duplicating values, define the dark values once in a shared custom-property block, or generate both selectors from the same list. Do not leave the two out of sync.

Other CSS changes:
- Primary button text on dark is dark (`#06140D`), on light is white. Update the existing `@media (prefers-color-scheme: dark) { .btn--primary … }` rule to use the same `data-theme` logic.
- Search `style.css` for any remaining hardcoded colours (`#fff`, `rgba(...)`) outside the print sheet and replace them with tokens where it makes sense.
- Check contrast for text on `--green`, `--red`, `--gold-soft` and `--green-soft` in both themes (WCAG AA, 4.5:1).

### Theme selector (Light / Dark / System)

Add a **Theme** field to the Settings dialog (`#dlg-settings`), above the bigha field:

```html
<label class="field">
  <span class="field__label" data-i18n="settings.theme">থিম</span>
  <select id="setTheme" class="input">
    <option value="system" data-i18n="settings.theme.system">ফোনের সেটিং অনুযায়ী</option>
    <option value="light"  data-i18n="settings.theme.light">দিন (হালকা)</option>
    <option value="dark"   data-i18n="settings.theme.dark">রাত (গাঢ়)</option>
  </select>
</label>
```

In `app.js`:
- Add `settings.theme` (`'system' | 'light' | 'dark'`, default `'system'`) to `blankSettings()` and to the import sanitiser (accept only those three values).
- Add `applyTheme()`: set `document.documentElement.dataset.theme` to `light` or `dark`, or remove the attribute for `system`. Update `<meta name="theme-color">` (a single tag, with its `media` attribute removed by script) to `#0E7A4F` for light or `#0E1713` for dark.
- Call `applyTheme()` on startup, in `openSettings()` (to fill the select) and in `onSettingsSubmit()` (to save it).
- To avoid a flash of the wrong theme, add a tiny inline script in `<head>` that reads the saved theme from `localStorage` and sets `data-theme` before the CSS paints.

In `i18n.js`, add the keys `settings.theme`, `settings.theme.system`, `settings.theme.light` and `settings.theme.dark` in both `bn` and `en`. Suggested English: Theme / Follow device / Light / Dark.

### Housekeeping

- Bump `CACHE` in `sw.js` (for example `fasalledger-v6`) so users do not see the old CSS.
- Update the comment at the top of `style.css` and the design notes in `README.md` to describe the new theme.
- Regenerate the icons in `icons/` only if the old colours clash with the new green.

**Done when:** the app looks clean and bright, the dark theme is readable, the three theme options work and persist after reload, and `tests.html` still passes.

---

## Phase 3 – Core features (do in this order; stop when time runs out)

Keep every finished feature working. Use real inputs. Never invent official data.

1. **Budget vs actual** per category, with an over/under indicator and a warning at 90% of budget.
2. **Sales tracking:** multiple sales per plot (date, kg, price/kg, note), realized revenue, average price, unsold stock. Net profit uses real sales when present, otherwise the estimate.
3. **What-if sliders:** yield ±30% and price ±30% with live net profit.
4. **Season comparison** of two plots or seasons (cost/bigha, profit/bigha, cost mix) using plain SVG, with no chart library.
5. **Credit (দাদন) tracker:** lender, amount, interest rate, due date and outstanding balance.
6. **Printable season report** in Bangla.

Rules for every feature:
- Strings go in `i18n.js` (bn and en). No hardcoded text.
- Calculations go in `calc.js` as pure functions with tests added to `tests.js`.
- Agronomic numbers (fertilizer doses, typical costs) are labelled "indicative" and editable, with a source noted in the README. Verify them with an SAU teacher or the Fertilizer Recommendation Guide.

## Phase 4 – Quality pass

- Keyboard-only walkthrough of every screen.
- Check at 360px width, plus a tablet and a desktop width.
- Screen-reader labels on all icon-only buttons.
- No console errors. Test offline mode after the first load.
- Run `tests.html` and fix any failure.
- Have a native Bangla speaker proofread all Bangla text.

## Phase 5 – Submission

1. Register by **5 Dec** and note the Team ID from the email.
2. Push to GitHub with small, clear commits.
3. Deploy on Vercel or Netlify (static, no build). Open the live URL on a phone to confirm it works.
4. Finish `README.md`: problem, target users, features split into **Working** and **Planned/incomplete**, AI tools used, assumptions with sources, known limitations.
5. Record the demo video: problem, users, solution, main features, working app, and clearly named incomplete features. Make the link public.
6. Copy the **final commit URL** only after the last commit.
7. Submit the Google Form (opens 7 Dec) with:
   - Team name (GREENMIND) and Team ID
   - Team leader's registration email
   - Project title and short description
   - Live web app URL
   - GitHub repository URL
   - Final commit URL
   - Demo video URL
   - Demo credentials ("not required", since there is no login)
   - AI tools used
   - Theme 03 and categories: Agriculture & Local Supply Chains, Personal Finance & Smart Commerce

## Definition of done

- [ ] Gear icon in the header, with no sun or moon anywhere
- [ ] New theme applied, and Light / Dark / System works and persists
- [ ] Bangla default, English toggle, Bangla numerals
- [ ] Phase 3 features finished so far are working, and the rest are listed as planned
- [ ] `tests.html` all green
- [ ] README honest about what works and what does not
- [ ] Live URL, repo, final commit and video links all open without login
