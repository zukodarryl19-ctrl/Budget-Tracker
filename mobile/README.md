# Budget Tracker (Mobile)

The Expo / React Native companion to the [Budget Tracker](https://github.com/zukodarryl19-ctrl/Budget-Tracker)
web app — same budgeting logic, screens rebuilt natively.

Set a total monthly budget, split it into categories, log expenses, and see
what's left overall and per category. Two tabs: **Overview** (budget ring,
categories, add-expense form) and **History** (search, filter, sort, edit,
delete).

## Stack

- Expo (React Native, function components + hooks)
- `@react-native-async-storage/async-storage` for persistence — no backend
- `react-native-svg` for the circular budget ring
- No `@react-native-picker/picker` — dropdowns are a small custom
  Modal-based `Picker` component (`src/components/Picker.jsx`) so the app
  runs in stock Expo Go with no extra native module

## Project structure

```
App.js                        tab navigation + wires state and components together
src/
  hooks/useBudget.js           state, derived calculations, AsyncStorage sync
  components/
    BudgetHeader.jsx           eyebrow, budget ring, edit-budget button, summary
    BudgetRing.jsx              circular 10-segment budget health visualization (react-native-svg)
    BudgetSetup.jsx             edit total and category allocations
    CategoryList.jsx            renders CategoryCard for each category
    CategoryCard.jsx            single category progress bar (tap to filter history)
    ExpenseForm.jsx             add expense, with input validation
    TransactionHistory.jsx      search, filter, sort, paginated list, inline edit
    Picker.jsx                  minimal dropdown (Pressable + Modal)
  utils/
    format.js                   money formatting, date, id helpers
    colors.js                   green-to-red gradient for the budget ring
    fuzzySearch.js               typo-tolerant search (Levenshtein distance)
    defaults.js                  starting budget shape
  theme/theme.js                color tokens + category palette (mirrors the web app's CSS custom properties)
```

The core design decision — carried over from the web app — is that
**remaining and spent are never stored**; they're derived every render from
the transaction list:

```js
spent = transactions.filter(t => t.categoryId === id).reduce((sum, t) => sum + t.amount, 0)
remaining = category.allocated - spent
```

## Run it

```
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app (iOS/Android) to preview it on
your phone, or press `a` / `i` in the terminal for an Android/iOS
simulator.
