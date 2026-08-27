import { todayISO } from '../utils/format';
import { periodStartForDate, periodBounds, formatPeriodLabel } from '../utils/periods';

export default function Settings({ resetDay, onResetDayChange }) {
  const currentStart = periodStartForDate(todayISO(), resetDay);
  const currentBounds = periodBounds(currentStart, resetDay);
  const currentLabel = formatPeriodLabel(currentBounds.start, currentBounds.end);

  return (
    <section className="setup-panel">
      <span className="eyebrow">Settings</span>

      <label className="field-label" htmlFor="reset-day">
        Monthly reset day
      </label>
      <input
        id="reset-day"
        className="input input--amount"
        type="number"
        min="1"
        max="31"
        value={resetDay}
        onChange={(e) => onResetDayChange(e.target.value)}
      />
      <p className="settings__hint">
        Your budget period rolls over on this day each month. Defaults to the
        day you first set up your budget — change it to match payday or a
        bill due date.
      </p>
      <p className="settings__hint">Current period: {currentLabel}</p>

      <p className="settings__hint">
        Currency, backup export/import, and theme are coming later.
      </p>
    </section>
  );
}
