import { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_BUDGET, DEFAULT_TRANSACTIONS } from '../utils/defaults';
import { makeId, todayISO } from '../utils/format';

const BUDGET_KEY = 'budget-tracker:budget';
const TRANSACTIONS_KEY = 'budget-tracker:transactions';

async function loadFromStorage(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// All the budget math lives here as small, testable functions, not
// scattered through components. "Remaining" and "spent" are always
// derived from the transaction list — never stored as their own field —
// so they can never drift out of sync with reality. Same shape as the web
// app's src/hooks/useBudget.js, swapped onto AsyncStorage (which is
// async, unlike localStorage) instead of the DOM's localStorage.
export function useBudget() {
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const [transactions, setTransactions] = useState(DEFAULT_TRANSACTIONS);
  const [isLoaded, setIsLoaded] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    (async () => {
      const [storedBudget, storedTransactions] = await Promise.all([
        loadFromStorage(BUDGET_KEY, DEFAULT_BUDGET),
        loadFromStorage(TRANSACTIONS_KEY, DEFAULT_TRANSACTIONS),
      ]);
      setBudget(storedBudget);
      setTransactions(storedTransactions);
      loadedRef.current = true;
      setIsLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budget));
  }, [budget]);

  useEffect(() => {
    if (!loadedRef.current) return;
    AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const spentInCategory = (categoryId) =>
    transactions
      .filter((t) => t.categoryId === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);

  const remainingInCategory = (category) => category.allocated - spentInCategory(category.id);

  const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalAllocated = budget.categories.reduce((sum, c) => sum + Number(c.allocated || 0), 0);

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

  return {
    isLoaded,
    budget,
    transactions,
    totalSpent,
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
  };
}
