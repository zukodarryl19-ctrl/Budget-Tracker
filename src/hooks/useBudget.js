import { useEffect, useState } from 'react';
import { DEFAULT_BUDGET, DEFAULT_TRANSACTIONS } from '../utils/defaults';
import { makeId, todayISO } from '../utils/format';
import { periodStartForDate, periodBounds, shiftPeriod } from '../utils/periods';

const BUDGET_KEY = 'budget-tracker:budget';
const TRANSACTIONS_KEY = 'budget-tracker:transactions';
const PERIOD_ALLOCATIONS_KEY = 'budget-tracker:period-allocations';
const LEFTOVER_DECISIONS_KEY = 'budget-tracker:leftover-decisions';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// A budget saved before Phase 3 (or a fresh install) has no reset anchor
// yet — set it once, from today, the first time it's loaded. `startDate`
// never changes after that; it just marks when real period tracking began,
// so leftover prompts never fire for a period that predates it. A budget
// saved before currency selection existed is missing `currency` the same
// way — default it to USD, the behavior it always had before.
function withDefaults(budget) {
  if (budget.startDate && budget.resetDay && budget.currency && budget.theme) return budget;
  const today = todayISO();
  return {
    ...budget,
    startDate: budget.startDate ?? today,
    resetDay: budget.resetDay ?? Number(today.slice(8, 10)),
    currency: budget.currency ?? 'USD',
    theme: budget.theme ?? 'none',
  };
}

// Changing the reset day shouldn't retroactively reshuffle the period
// that's already in progress — a transaction logged three days ago under
// the old boundary shouldn't suddenly fall outside "this period" the
// moment you save a new reset day. So a change is queued as
// `nextResetDay`/`nextResetDayEffective` (the old period's real end date)
// instead of overwriting `resetDay` immediately; the current period keeps
// running under the old day until it naturally ends, then the new one
// takes over. This resolves any change whose effective date has arrived.
function resolvePendingReset(budget) {
  if (budget.nextResetDayEffective && todayISO() >= budget.nextResetDayEffective) {
    const { nextResetDay, nextResetDayEffective, ...rest } = budget;
    return { ...rest, resetDay: nextResetDay };
  }
  return budget;
}

// All the budget math lives here as small, testable functions, not
// scattered through components. "Remaining" and "spent" are always
// derived from the transaction list — never stored as their own field —
// so they can never drift out of sync with reality.
export function useBudget() {
  const [budget, setBudget] = useState(() =>
    resolvePendingReset(withDefaults(loadFromStorage(BUDGET_KEY, DEFAULT_BUDGET)))
  );
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage(TRANSACTIONS_KEY, DEFAULT_TRANSACTIONS)
  );
  const [periodAllocations, setPeriodAllocations] = useState(() =>
    loadFromStorage(PERIOD_ALLOCATIONS_KEY, {})
  );
  const [leftoverDecisions, setLeftoverDecisions] = useState(() =>
    loadFromStorage(LEFTOVER_DECISIONS_KEY, {})
  );

  const currentPeriodStart = periodStartForDate(todayISO(), budget.resetDay);

  // Tracked as a step count from the current period, not an absolute date —
  // an absolute date would go stale the moment the reset day changes, since
  // it might no longer fall on a real period boundary under the new grid.
  const [viewedOffset, setViewedOffset] = useState(0);
  let viewedPeriodStart = currentPeriodStart;
  for (let i = 0; i < Math.abs(viewedOffset); i++) {
    viewedPeriodStart = shiftPeriod(viewedPeriodStart, budget.resetDay, viewedOffset < 0 ? -1 : 1);
  }

  useEffect(() => {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budget));
  }, [budget]);

  // Catches a pending reset-day change whose effective date arrives while
  // the app is left open across it (the common case — reopening the app
  // the next day — is already handled by resolvePendingReset at load).
  useEffect(() => {
    const resolved = resolvePendingReset(budget);
    if (resolved !== budget) setBudget(resolved);
  }, [budget]);

  useEffect(() => {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(PERIOD_ALLOCATIONS_KEY, JSON.stringify(periodAllocations));
  }, [periodAllocations]);

  useEffect(() => {
    localStorage.setItem(LEFTOVER_DECISIONS_KEY, JSON.stringify(leftoverDecisions));
  }, [leftoverDecisions]);

  const isCurrentPeriod = viewedOffset === 0;
  const viewedBounds = periodBounds(viewedPeriodStart, budget.resetDay);
  const periodTransactions = transactions.filter(
    (t) => t.date >= viewedBounds.start && t.date < viewedBounds.end
  );

  function effectiveAllocated(categoryId, periodStart) {
    const category = budget.categories.find((c) => c.id === categoryId);
    const override = periodAllocations[periodStart]?.[categoryId];
    return override ?? category?.allocated ?? 0;
  }

  const periodCategories = budget.categories.map((c) => ({
    ...c,
    allocated: effectiveAllocated(c.id, viewedPeriodStart),
  }));

  const spentInCategory = (categoryId) =>
    periodTransactions
      .filter((t) => t.categoryId === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);

  const remainingInCategory = (category) => category.allocated - spentInCategory(category.id);

  const totalSpent = periodTransactions.reduce((sum, t) => sum + t.amount, 0);
  const periodTotal = periodCategories.reduce((sum, c) => sum + Number(c.allocated || 0), 0);
  const totalAllocated = budget.categories.reduce((sum, c) => sum + Number(c.allocated || 0), 0);

  function goToPreviousPeriod() {
    setViewedOffset((prev) => prev - 1);
  }

  function goToNextPeriod() {
    setViewedOffset((prev) => Math.min(0, prev + 1));
  }

  function goToCurrentPeriod() {
    setViewedOffset(0);
  }

  // History isn't period-scoped like Overview — it's a flat transaction
  // list, so instead of stepping one period at a time it offers range
  // presets relative to *today's* current period (not `viewedPeriodStart`,
  // which only Overview's prev/next touches).
  const [historyRange, setHistoryRange] = useState('current');
  const currentBounds = periodBounds(currentPeriodStart, budget.resetDay);
  const HISTORY_RANGE_PERIODS = { current: 1, last3: 3, last6: 6 };

  const historyTransactions =
    historyRange === 'all'
      ? transactions
      : transactions.filter((t) => {
          let start = currentPeriodStart;
          const periodsBack = HISTORY_RANGE_PERIODS[historyRange] ?? 1;
          for (let i = 1; i < periodsBack; i++) {
            start = shiftPeriod(start, budget.resetDay, -1);
          }
          return t.date >= start && t.date < currentBounds.end;
        });

  // Leftover from the period immediately before the current one — only
  // once that period actually happened under real tracking (on/after
  // `startDate`), and only for categories no decision has been made for
  // yet, so a resolved category never gets re-prompted.
  const previousPeriodStart = shiftPeriod(currentPeriodStart, budget.resetDay, -1);
  const previousBounds = periodBounds(previousPeriodStart, budget.resetDay);
  const previousTransactions = transactions.filter(
    (t) => t.date >= previousBounds.start && t.date < previousBounds.end
  );

  const pendingLeftovers =
    previousPeriodStart >= budget.startDate
      ? budget.categories
          .map((category) => {
            const allocated = effectiveAllocated(category.id, previousPeriodStart);
            const spent = previousTransactions
              .filter((t) => t.categoryId === category.id)
              .reduce((sum, t) => sum + t.amount, 0);
            return { category, leftover: allocated - spent };
          })
          .filter(
            ({ category, leftover }) =>
              leftover > 0 && !leftoverDecisions[previousPeriodStart]?.[category.id]
          )
      : [];

  function resolveLeftover(categoryId, choice) {
    const { leftover } = pendingLeftovers.find((p) => p.category.id === categoryId) ?? {};
    if (leftover == null) return;

    if (choice === 'carry') {
      setPeriodAllocations((prev) => ({
        ...prev,
        [currentPeriodStart]: {
          ...prev[currentPeriodStart],
          [categoryId]: effectiveAllocated(categoryId, currentPeriodStart) + leftover,
        },
      }));
    } else if (choice === 'savings') {
      const savings = budget.categories.find((c) => c.name.toLowerCase() === 'savings');
      if (savings) {
        setPeriodAllocations((prev) => ({
          ...prev,
          [currentPeriodStart]: {
            ...prev[currentPeriodStart],
            [savings.id]: effectiveAllocated(savings.id, currentPeriodStart) + leftover,
          },
        }));
      }
    }

    setLeftoverDecisions((prev) => ({
      ...prev,
      [previousPeriodStart]: { ...prev[previousPeriodStart], [categoryId]: choice },
    }));
  }

  function addExpense({ description, amount, categoryId }) {
    const transaction = {
      id: makeId(),
      description: description.trim(),
      amount: Number(amount),
      categoryId,
      date: todayISO(),
    };
    setTransactions((prev) => [transaction, ...prev]);
    return transaction;
  }

  function deleteExpense(transactionId) {
    setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
  }

  function updateExpense(transactionId, changes) {
    setTransactions((prev) =>
      prev.map((t) => (t.id === transactionId ? { ...t, ...changes } : t))
    );
  }

  function setBudgetTotal(total) {
    setBudget((prev) => ({ ...prev, total: Number(total) || 0 }));
  }

  function updateCategory(categoryId, changes) {
    setBudget((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === categoryId ? { ...c, ...changes } : c)),
    }));
  }

  function addCategory() {
    setBudget((prev) => ({
      ...prev,
      categories: [...prev.categories, { id: makeId(), name: 'New category', allocated: 0 }],
    }));
  }

  function removeCategory(categoryId) {
    setBudget((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
    setTransactions((prev) => prev.filter((t) => t.categoryId !== categoryId));
  }

  function updateResetDay(day) {
    const clamped = Math.min(31, Math.max(1, Number(day) || 1));
    setBudget((prev) => {
      const resolved = resolvePendingReset(prev);
      if (clamped === resolved.resetDay) {
        const { nextResetDay, nextResetDayEffective, ...rest } = resolved;
        return resolved.nextResetDayEffective ? rest : resolved;
      }
      // The switch lands on the next real occurrence of the *new* day
      // (e.g. choosing day 1 while today is the 8th switches on the 1st
      // of next month), not on whatever date the old schedule happened
      // to roll over — that's what makes "day 1" mean what it says.
      const nextOccurrenceStart = periodStartForDate(todayISO(), clamped);
      const effectiveDate = periodBounds(nextOccurrenceStart, clamped).end;
      return { ...resolved, nextResetDay: clamped, nextResetDayEffective: effectiveDate };
    });
  }

  // The "apply immediately" choice for a reset-day change — skips the
  // deferral in updateResetDay entirely, accepting that this period's
  // math recalculates right away (a short or long transitional period).
  // That tradeoff is fine here because the user is explicitly choosing
  // it, unlike updateResetDay's default where it happened as a silent
  // side effect.
  function applyResetDayNow(day) {
    const clamped = Math.min(31, Math.max(1, Number(day) || 1));
    setBudget((prev) => {
      const { nextResetDay, nextResetDayEffective, ...rest } = prev;
      return { ...rest, resetDay: clamped };
    });
  }

  function updateCurrency(code) {
    setBudget((prev) => ({ ...prev, currency: code }));
  }

  function updateTheme(themeId) {
    setBudget((prev) => ({ ...prev, theme: themeId }));
  }

  return {
    budget,
    transactions,
    periodTransactions,
    periodCategories,
    totalSpent,
    periodTotal,
    totalAllocated,
    spentInCategory,
    remainingInCategory,
    addExpense,
    deleteExpense,
    updateExpense,
    setBudgetTotal,
    updateCategory,
    addCategory,
    removeCategory,
    updateResetDay,
    applyResetDayNow,
    pendingResetDay: budget.nextResetDay,
    pendingResetDayEffective: budget.nextResetDayEffective,
    updateCurrency,
    updateTheme,
    viewedPeriodStart,
    viewedBounds,
    isCurrentPeriod,
    goToPreviousPeriod,
    goToNextPeriod,
    goToCurrentPeriod,
    pendingLeftovers,
    resolveLeftover,
    historyRange,
    setHistoryRange,
    historyTransactions,
  };
}
