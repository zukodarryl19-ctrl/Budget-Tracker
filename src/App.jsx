import { useState } from 'react';
import { useBudget } from './hooks/useBudget';
import BudgetHeader from './components/BudgetHeader';
import BudgetSetup from './components/BudgetSetup';
import CategoryList from './components/CategoryList';
import ExpenseForm from './components/ExpenseForm';
import TransactionHistory from './components/TransactionHistory';
import './App.css';

export default function App() {
  const [isEditing, setIsEditing] = useState(false);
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

  return (
    <main className="app">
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
      />

      <ExpenseForm categories={budget.categories} onAddExpense={addExpense} />

      <TransactionHistory
        transactions={transactions}
        categories={budget.categories}
        onDelete={deleteExpense}
        onUpdate={updateExpense}
      />
    </main>
  );
}
