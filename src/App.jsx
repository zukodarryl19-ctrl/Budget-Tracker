import { useEffect, useState } from 'react';
import { useBudget } from './hooks/useBudget';
import BudgetHeader from './components/BudgetHeader';
import BudgetSetup from './components/BudgetSetup';
import CategoryList from './components/CategoryList';
import ExpenseForm from './components/ExpenseForm';
import TransactionHistory from './components/TransactionHistory';
import './App.css';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
];

export default function App() {
  const [isEditing, setIsEditing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const {
    budget,
    transactions,
    totalSpent,
    spentInCategory,
    remainingInCategory,
    addExpense,
    deleteExpense,
    updateExpense,
    setBudgetTotal,
    updateCategory,
    addCategory,
    removeCategory,
  } = useBudget();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab]);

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
          <BudgetHeader
            budget={budget}
            totalSpent={totalSpent}
            isEditing={isEditing}
            onEditClick={() => setIsEditing((prev) => !prev)}
          />

          {isEditing && (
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
            categories={budget.categories}
            spentInCategory={spentInCategory}
            remainingInCategory={remainingInCategory}
            activeCategoryId={categoryFilter}
            onSelectCategory={handleSelectCategory}
          />

          <ExpenseForm categories={budget.categories} onAddExpense={addExpense} />
        </>
      )}

      {activeTab === 'history' && (
        <TransactionHistory
          transactions={transactions}
          categories={budget.categories}
          onDelete={deleteExpense}
          onUpdate={updateExpense}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
        />
      )}
    </main>
  );
}
