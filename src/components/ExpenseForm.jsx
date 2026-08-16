import { useState } from 'react';

export default function ExpenseForm({ categories, onAddExpense }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();

    if (!description.trim()) {
      setError('Enter a description first.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }
    if (!categoryId) {
      setError('Choose a category.');
      return;
    }

    onAddExpense({ description, amount: parsedAmount, categoryId });
    setDescription('');
    setAmount('');
    setError('');
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <span className="eyebrow">Add expense</span>

      <div className="expense-form__row">
        <input
          className="input"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          className="input input--amount"
          type="number"
          placeholder="0.00"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="expense-form__row">
        <select
          className="input"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className="btn btn--primary" type="submit">
          Add expense
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
