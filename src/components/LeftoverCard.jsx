import { useState } from 'react';
import { formatMoney } from '../utils/format';

const CHOICES = [
  { value: 'carry', label: 'Carry forward' },
  { value: 'savings', label: 'Send to savings' },
  { value: 'fresh', label: 'Start fresh' },
];

export default function LeftoverCard({ pendingLeftovers, onResolve, currency }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || pendingLeftovers.length === 0) return null;

  return (
    <section className="leftover-card">
      <div className="leftover-card__row leftover-card__row--header">
        <span className="eyebrow">Money left over from last period</span>
        <button
          className="icon-btn"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
        >
          &times;
        </button>
      </div>

      {pendingLeftovers.map(({ category, leftover }) => (
        <div className="leftover-card__row" key={category.id}>
          <span className="leftover-card__amount">
            {category.name}: {formatMoney(leftover, currency)} left last period
          </span>
          <div className="leftover-card__choices">
            {CHOICES.map((choice) => (
              <button
                key={choice.value}
                className="history__filter-chip"
                onClick={() => onResolve(category.id, choice.value)}
              >
                {choice.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
