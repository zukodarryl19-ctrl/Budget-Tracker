import { formatMoney } from '../utils/format';

export default function TransactionHistory({ transactions, categories, onDelete }) {
  const categoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';

  return (
    <section className="history">
      <span className="eyebrow">Recent spending</span>

      {transactions.length === 0 ? (
        <p className="history__empty">No expenses logged yet.</p>
      ) : (
        <ul className="history__list">
          {transactions.map((t) => (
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
                  onClick={() => onDelete(t.id)}
                  aria-label={`Delete ${t.description}`}
                >
                  &times;
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
