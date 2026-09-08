import { useEffect, useState } from 'react';
import { useBudget } from './hooks/useBudget';
import BudgetHeader from './components/BudgetHeader';
import BudgetSetup from './components/BudgetSetup';
import CategoryList from './components/CategoryList';
import ExpenseForm from './components/ExpenseForm';
import TransactionHistory from './components/TransactionHistory';
import PeriodNav from './components/PeriodNav';
import LeftoverCard from './components/LeftoverCard';
import Settings from './components/Settings';
import { THEMES } from './utils/themes';
import './App.css';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
  { id: 'settings', label: 'Settings' },
];

export default function App() {
  const [isEditing, setIsEditing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const {
    budget,
    transactions,
    periodCategories,
    totalSpent,
    periodTotal,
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
    pendingResetDay,
    pendingResetDayEffective,
    updateCurrency,
    updateTheme,
    isCurrentPeriod,
    goToPreviousPeriod,
    goToNextPeriod,
    goToCurrentPeriod,
    pendingLeftovers,
    resolveLeftover,
    historyRange,
    setHistoryRange,
    historyTransactions,
  } = useBudget();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab]);

  // The background image lives outside React's tree (on <body>), since it's
  // a page-wide decoration, not part of the app's own layout — a plain
  // effect keeps that in sync with the chosen theme without needing a CSS
  // variable threaded through every component.
  useEffect(() => {
    const theme = THEMES.find((t) => t.id === budget.theme);
    document.body.style.backgroundImage = theme?.file ? `url(${theme.file})` : '';
    document.body.style.backgroundColor = theme?.color ?? '';
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'top center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  }, [budget.theme]);

  function handleSelectCategory(categoryId) {
    setCategoryFilter(categoryId);
    setActiveTab('history');
  }

  return (
    <main className="app">
      <nav className="tab-nav">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`tab-nav__btn ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <>
          <PeriodNav
            isCurrentPeriod={isCurrentPeriod}
            onPrevious={goToPreviousPeriod}
            onNext={goToNextPeriod}
            onToday={goToCurrentPeriod}
          />

          {isCurrentPeriod && (
            <LeftoverCard
              pendingLeftovers={pendingLeftovers}
              onResolve={resolveLeftover}
              currency={budget.currency}
            />
          )}

          <BudgetHeader
            budget={{ ...budget, total: periodTotal }}
            totalSpent={totalSpent}
            isEditing={isEditing}
            onEditClick={() => setIsEditing((prev) => !prev)}
            editDisabled={!isCurrentPeriod}
          />

          {isEditing && isCurrentPeriod && (
            <BudgetSetup
              budget={budget}
              transactions={transactions}
              onTotalChange={setBudgetTotal}
              onCategoryChange={updateCategory}
              onAddCategory={addCategory}
              onRemoveCategory={removeCategory}
            />
          )}

          <CategoryList
            categories={periodCategories}
            spentInCategory={spentInCategory}
            remainingInCategory={remainingInCategory}
            activeCategoryId={categoryFilter}
            onSelectCategory={handleSelectCategory}
            currency={budget.currency}
          />

          {isCurrentPeriod && (
            <ExpenseForm categories={budget.categories} onAddExpense={addExpense} />
          )}
        </>
      )}

      {activeTab === 'history' && (
        <TransactionHistory
          transactions={historyTransactions}
          categories={budget.categories}
          onDelete={deleteExpense}
          onUpdate={updateExpense}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          historyRange={historyRange}
          onHistoryRangeChange={setHistoryRange}
          currency={budget.currency}
        />
      )}

      {activeTab === 'settings' && (
        <Settings
          resetDay={budget.resetDay}
          onResetDayChange={updateResetDay}
          onApplyResetDayNow={applyResetDayNow}
          pendingResetDay={pendingResetDay}
          pendingResetDayEffective={pendingResetDayEffective}
          currency={budget.currency}
          onCurrencyChange={updateCurrency}
          theme={budget.theme}
          onThemeChange={updateTheme}
        />
      )}
    </main>
  );
}
