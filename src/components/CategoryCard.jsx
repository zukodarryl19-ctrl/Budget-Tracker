import { formatMoney } from '../utils/format';
import { CATEGORY_PALETTE } from '../utils/palette';

const NEAR_LIMIT_THRESHOLD = 90;

export default function CategoryCard({ category, spent, remaining, colorIndex, isActive, onSelect, currency }) {
  const percentSpent = category.allocated > 0 ? Math.min(100, (spent / category.allocated) * 100) : 0;
  const isOver = remaining < 0;
  const isNearLimit = !isOver && percentSpent >= NEAR_LIMIT_THRESHOLD;
  const colorClass = `category--${CATEGORY_PALETTE[colorIndex % CATEGORY_PALETTE.length]}`;

  return (
    <article
      className={`category-card ${colorClass} ${isOver ? 'category-card--over' : ''} ${isActive ? 'category-card--active' : ''}`}
      onClick={() => onSelect(category.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(category.id);
        }
      }}
      aria-label={`Show ${category.name} expenses`}
    >
      <div className="category-card__row">
        <span className="category-card__name">
          {category.name}
          {isNearLimit && <span className="category-card__badge">Almost at limit</span>}
        </span>
        <span className="category-card__amounts">
          {formatMoney(spent, currency)} / {formatMoney(category.allocated, currency)}
        </span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percentSpent}%` }} />
      </div>

      <div className={`category-card__remaining ${isOver ? 'is-over' : ''}`}>
        {isOver
          ? `${formatMoney(remaining, currency)} — over budget`
          : `${formatMoney(remaining, currency)} remaining`}
      </div>
    </article>
  );
}
