import { CATEGORY_PALETTE } from '../utils/palette';

export default function BudgetSetup({
  budget,
  onTotalChange,
  onCategoryChange,
  onAddCategory,
  onRemoveCategory,
}) {
  return (
    <section className="setup-panel">
      <label className="field-label" htmlFor="total-budget">
        Total monthly budget
      </label>
      <div className="setup-panel__total-input">
        <span className="setup-panel__currency">$</span>
        <input
          id="total-budget"
          className="input input--total"
          type="number"
          min="0"
          value={budget.total}
          onChange={(e) => onTotalChange(e.target.value)}
        />
      </div>

      <span className="field-label setup-panel__categories-label">Categories</span>
      <div className="setup-panel__categories">
        {budget.categories.map((category, index) => (
          <div className="setup-row" key={category.id}>
            <span
              className="setup-row__dot"
              style={{ background: `var(--color-${CATEGORY_PALETTE[index % CATEGORY_PALETTE.length]})` }}
              aria-hidden="true"
            />
            <input
              className="input"
              value={category.name}
              onChange={(e) => onCategoryChange(category.id, { name: e.target.value })}
              aria-label="Category name"
            />
            <input
              className="input input--amount"
              type="number"
              min="0"
              value={category.allocated}
              onChange={(e) =>
                onCategoryChange(category.id, { allocated: Number(e.target.value) || 0 })
              }
              aria-label="Allocated amount"
            />
            <button
              className="icon-btn icon-btn--remove"
              onClick={() => onRemoveCategory(category.id)}
              aria-label={`Remove ${category.name}`}
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      <button className="btn btn--dashed" onClick={onAddCategory}>
        + Add category
      </button>
    </section>
  );
}
