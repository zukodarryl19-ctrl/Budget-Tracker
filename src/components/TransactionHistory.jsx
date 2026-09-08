import { useEffect, useState } from 'react';
import { formatMoney } from '../utils/format';
import { fuzzyMatch } from '../utils/fuzzySearch';

const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amount-desc', label: 'Amount: high to low' },
  { value: 'amount-asc', label: 'Amount: low to high' },
];

const RANGE_OPTIONS = [
  { value: 'current', label: 'This period' },
  { value: 'last3', label: 'Last 3 periods' },
  { value: 'last6', label: 'Last 6 periods' },
  { value: 'all', label: 'All time' },
];

function sortTransactions(transactions, sortBy) {
  const sorted = [...transactions];
  switch (sortBy) {
    case 'oldest':
      return sorted.sort((a, b) => a.date.localeCompare(b.date));
    case 'amount-desc':
      return sorted.sort((a, b) => b.amount - a.amount);
    case 'amount-asc':
      return sorted.sort((a, b) => a.amount - b.amount);
    default:
      return sorted.sort((a, b) => b.date.localeCompare(a.date));
  }
}

export default function TransactionHistory({
  transactions,
  categories,
  onDelete,
  onUpdate,
  categoryFilter,
  onCategoryFilterChange,
  historyRange,
  onHistoryRangeChange,
  currency,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ description: '', amount: '', categoryId: '' });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';

  const filtered = transactions
    .filter((t) => !categoryFilter || t.categoryId === categoryFilter)
    .filter((t) => fuzzyMatch(search, t.description));
  const visible = sortTransactions(filtered, sortBy);
  const paged = visible.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, sortBy, categoryFilter, historyRange]);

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

      <input
        className="input history__search"
        type="search"
        placeholder="Search descriptions…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search expenses"
      />

      <select
        className="input history__range"
        value={historyRange}
        onChange={(e) => onHistoryRangeChange(e.target.value)}
        aria-label="Time range"
      >
        {RANGE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <div className="history__filters">
        <div className="history__filter-chips">
          <button
            className={`history__filter-chip ${!categoryFilter ? 'is-active' : ''}`}
            onClick={() => onCategoryFilterChange(null)}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`history__filter-chip ${categoryFilter === c.id ? 'is-active' : ''}`}
              onClick={() => onCategoryFilterChange(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <select
          className="input history__sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort expenses"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="history__empty">
          {transactions.length === 0
            ? 'No expenses logged yet.'
            : 'No expenses match your search.'}
        </p>
      ) : (
        <ul className="history__list">
          {paged.map((t) =>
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
                  <span className="history__amount">{formatMoney(t.amount, currency)}</span>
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

      {visibleCount < visible.length && (
        <button
          className="btn btn--secondary history__show-more"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
        >
          Show more ({visible.length - visibleCount} left)
        </button>
      )}
    </section>
  );
}
