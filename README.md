# Budget Tracker

A monthly budget allocation and spending tracker. Set a total budget, split it
into categories (Needs / Wants / Savings, or your own), log expenses, and see
exactly what's left in each category without doing the math yourself.

## Stack

- React (function components + hooks, no class components)
- Vite for dev server / build
- Plain CSS (no framework) using CSS custom properties for theming
- Browser `localStorage` for persistence — no backend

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
  hooks/useBudget.js       state, derived calculations, localStorage sync
  components/
    BudgetHeader.jsx       total budget + overview
    BudgetSetup.jsx        edit total and category allocations
    CategoryList.jsx       renders CategoryCard for each category
    CategoryCard.jsx       single category progress bar
    ExpenseForm.jsx        add expense, with input validation
    TransactionHistory.jsx list of past expenses, deletable
  utils/
    format.js              money formatting, date, id helpers
    defaults.js             starting budget shape
  App.jsx                  wires state + components together
  App.css / index.css      styles and design tokens
```

## Run it locally

```
npm install
npm run dev
```

## Roadmap

Planned next: edit transaction, search/filter, date filtering, monthly
reset, budget warnings, spending charts, savings goals.
