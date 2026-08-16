import { formatMoney } from '../utils/format';

// Colors cycle through a small palette by index so any category name
// (not just Needs/Wants/Savings) still gets a consistent look.
const PALETTE = ['category--clay', 'category--gold', 'category--sage', 'category--slate'];

export default function CategoryCard({ category, spent, remaining, colorIndex }) {
  const percentSpent = category.allocated > 0 ? Math.min(100, (spent / category.allocated) * 100) : 0;
  const isOver = remaining < 0;
  const colorClass = PALETTE[colorIndex % PALETTE.length];

  return (
    <article className={`category-card ${colorClass}`}>
      <div className="category-card__row">
        <span className="category-card__name">{category.name}</span>
        <span className="category-card__amounts">
          {formatMoney(spent)} / {formatMoney(category.allocated)}
        </span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percentSpent}%` }} />
      </div>

      <div className={`category-card__remaining ${isOver ? 'is-over' : ''}`}>
        {isOver
          ? `${formatMoney(Math.abs(remaining))} over budget`
          : `${formatMoney(remaining)} remaining`}
      </div>
    </article>
  );
}
