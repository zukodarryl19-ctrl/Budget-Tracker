import { useState } from 'react';
import { formatMoney } from '../utils/format';

export default function TransactionHistory({ transactions, categories, onDelete, onUpdate }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ description: '', amount: '', categoryId: '' });

  const categoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';

  function startEdit(t) {
    setEditingId(t.id);
    setDraft({ description: t.description, amount: String(t.amount), categoryId: t.categoryId });
  }

  function cancelEdit() {
    setEditingId(null);
  }

  function saveEdit(transactionId) {
    const parsedAmount = parseFloat(draft.amount);
    if (!draft.description.trim() || !parsedAmount || parsedAmount <= 0) return;
    onUpdate(transactionId, {
      description: draft.description.trim(),
      amount: parsedAmount,
      categoryId: draft.categoryId,
    });
    setEditingId(null);
  }

  return (
    <section className="history">
      <span className="eyebrow">Recent spending</span>

      {transactions.length === 0 ? (
        <p className="history__empty">No expenses logged yet.</p>
      ) : (
        <ul className="history__list">
          {transactions.map((t) =>
            editingId === t.id ? (
              <li className="history__row history__row--editing" key={t.id}>
                <input
                  className="input"
                  value={draft.description}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                  aria-label="Description"
                />
                <input
                  className="input input--amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.amount}
                  onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
                  aria-label="Amount"
                />
                <select
                  className="input"
                  value={draft.categoryId}
                  onChange={(e) => setDraft((d) => ({ ...d, categoryId: e.target.value }))}
                  aria-label="Category"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="history__edit-actions">
                  <button className="btn btn--primary" onClick={() => saveEdit(t.id)}>
                    Save
                  </button>
                  <button className="btn btn--secondary" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </li>
            ) : (
              <li className="history__row" key={t.id}>
                <div>
                  <p className="history__description">{t.description}</p>
                  <p className="history__meta">
                    {categoryName(t.categoryId)} &middot; {t.date}
                  </p>
                </div>
                <div className="history__actions">
                  <span className="history__amount">{formatMoney(t.amount)}</span>
                  <button
                    className="icon-btn"
                    onClick={() => startEdit(t)}
                    aria-label={`Edit ${t.description}`}
                  >
                    &#9998;
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => onDelete(t.id)}
                    aria-label={`Delete ${t.description}`}
                  >
                    &times;
                  </button>
                </div>
              </li>
            )
          )}
        </ul>
      )}
    </section>
  );
}
