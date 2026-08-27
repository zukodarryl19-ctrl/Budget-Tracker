import { formatMoney } from '../utils/format';
import BudgetRing from './BudgetRing';

export default function BudgetHeader({
  budget,
  totalSpent,
  onEditClick,
  isEditing,
  editDisabled = false,
}) {
  return (
    <header className="budget-header">
      <div className="budget-header__row">
        <span className="eyebrow">Monthly budget</span>
        <span className="budget-header__total-badge">{formatMoney(budget.total)} budgeted</span>
      </div>

      <div className="budget-header__ring-wrap">
        <BudgetRing total={budget.total} spent={totalSpent} />
        {!editDisabled && (
          <button
            className={`btn btn--edit ${isEditing ? 'is-active' : ''}`}
            onClick={onEditClick}
          >
            <span className="btn--edit__icon" aria-hidden="true">
              {isEditing ? '✓' : '✎'}
            </span>
            {isEditing ? 'Done editing' : 'Edit budget'}
          </button>
        )}
      </div>

      <p className="budget-header__summary">{formatMoney(totalSpent)} spent this period</p>
    </header>
  );
}
