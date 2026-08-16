import { formatMoney } from '../utils/format';

export default function BudgetHeader({ budget, totalSpent, totalAllocated, onEditClick, isEditing }) {
  const overallRemaining = budget.total - totalSpent;
  const misallocated = totalAllocated !== budget.total;

  return (
    <header className="budget-header">
      <div className="budget-header__row">
        <span className="eyebrow">Monthly budget</span>
        <button className="btn btn--ghost" onClick={onEditClick}>
          {isEditing ? 'Done editing' : 'Edit budget'}
        </button>
      </div>

      <div className="budget-header__total">{formatMoney(budget.total)}</div>

      <p className="budget-header__summary">
        {formatMoney(totalSpent)} spent &middot; {formatMoney(overallRemaining)} left overall
        {misallocated && (
          <span className="budget-header__warning">
            {' '}
            &middot; categories add up to {formatMoney(totalAllocated)}
          </span>
        )}
      </p>
    </header>
  );
}
