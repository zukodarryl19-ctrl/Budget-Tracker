# Budget Tracker

A monthly budget allocation and spending tracker. Set a total budget, split it
into categories (Needs / Wants / Savings, or your own), log expenses, and see
exactly what's left — both overall and per category — without doing the math
yourself.

The app is three tabs:

- **Overview** — a circular budget ring (10 segments, one per 10% of your
  budget, coloring from green to red as you spend), your categories, and the
  add-expense form. Tap a category to jump straight to its filtered history.
- **History** — every logged expense, with typo-tolerant search, category
  filtering, sorting, and a time-range picker (this period / last 3 / last
  6 / all time) — it isn't locked to one period at a time.
- **Settings** — the monthly reset day, and the current period's date range
  for reference (dates otherwise don't appear elsewhere in the app).

Overview is scoped to a real monthly period, with prev/next navigation to
browse (read-only) any past period. The period resets on the same
day-of-month you first set up your budget, not the calendar 1st — editable
from Settings. When a new period starts, any money
left over in a category from the one before shows up as a one-time choice:
carry it forward, send it to Savings, or start fresh.

## Stack

- React (function components + hooks, no class components)
- Vite for dev server / build
- Plain CSS (no framework) using CSS custom properties for theming
- Browser `localStorage` for persistence — no backend, nothing leaves your
  device

A companion React Native / Expo app lives alongside this one at
`../budget-tracker-mobile`, sharing the same budgeting logic (adapted for
`AsyncStorage`) with screens rebuilt natively.

## Why it's built this way

The core design decision is that **remaining and spent are never stored** —
they're derived every render from the list of transactions:

```js
spent = transactions.filter(t => t.categoryId === id).reduce((sum, t) => sum + t.amount, 0)
remaining = category.allocated - spent
```

This lives in `src/hooks/useBudget.js`, along with the rest of the state and
persistence logic. Keeping that logic out of components means the components
themselves only handle rendering and user input — see `src/components/`.

## Project structure

```
src/
  hooks/useBudget.js       state, derived calculations, period logic, localStorage sync
  components/
    BudgetHeader.jsx       eyebrow, budget ring, edit-budget button, summary
    BudgetRing.jsx         circular 10-segment budget health visualization
    BudgetSetup.jsx        edit total and category allocations
    CategoryList.jsx       renders CategoryCard for each category
    CategoryCard.jsx       single category progress bar (click to filter history)
    ExpenseForm.jsx        add expense, with input validation
    TransactionHistory.jsx search, filter, sort, paginated list, inline edit
    PeriodNav.jsx           period label + prev/next/back-to-current
    LeftoverCard.jsx        per-category leftover-money decision card
    Settings.jsx            settings tab (reset day)
  utils/
    format.js              money formatting, date, id helpers
    colors.js               green-to-red gradient for the budget ring
    palette.js              shared category color order
    fuzzySearch.js           typo-tolerant search (Levenshtein distance)
    periods.js               real-month boundary math, anchored to reset day
    defaults.js              starting budget shape
  App.jsx                  tab navigation + wires state and components together
  App.css / index.css      styles and design tokens
```

## Run it locally

```
npm install
npm run dev
```

## Roadmap

Phases 1–3 (core-flow fixes, search/filter/sort, real months) are done. See
[plan.md](plan.md) for what's shipped, what's designed but not yet built
(insights, named savings goals), and the reasoning behind each decision.
