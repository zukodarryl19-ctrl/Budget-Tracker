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
      <input
        id="total-budget"
        className="input"
        type="number"
        min="0"
        value={budget.total}
        onChange={(e) => onTotalChange(e.target.value)}
      />

      <div className="setup-panel__categories">
        {budget.categories.map((category) => (
          <div className="setup-row" key={category.id}>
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
              className="icon-btn"
              onClick={() => onRemoveCategory(category.id)}
              aria-label={`Remove ${category.name}`}
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      <button className="btn btn--secondary" onClick={onAddCategory}>
        + Add category
      </button>
    </section>
  );
}
