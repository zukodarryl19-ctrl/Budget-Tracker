import { useEffect, useState } from 'react';
import { todayISO } from '../utils/format';
import { periodStartForDate, periodBounds, formatPeriodLabel, formatDateLabel } from '../utils/periods';
import { CURRENCIES } from '../utils/currencies';
import { THEMES } from '../utils/themes';

export default function Settings({
  resetDay,
  onResetDayChange,
  onApplyResetDayNow,
  pendingResetDay,
  pendingResetDayEffective,
  currency,
  onCurrencyChange,
  theme,
  onThemeChange,
}) {
  const currentStart = periodStartForDate(todayISO(), resetDay);
  const currentBounds = periodBounds(currentStart, resetDay);
  const currentLabel = formatPeriodLabel(currentBounds.start, currentBounds.end);

  // Shows the pending value (what was last typed) rather than the still-
  // active one, once a change is queued — see the field below.
  const displayDay = pendingResetDay ?? resetDay;

  const [expanded, setExpanded] = useState(false);

  // Held as its own text field so clearing the input to retype a value
  // (e.g. "23") doesn't get clamped back to a real day on every keystroke.
  const [dayInput, setDayInput] = useState(String(displayDay));

  useEffect(() => {
    setDayInput(String(displayDay));
  }, [displayDay]);

  // A typed-and-blurred value that differs from the still-active resetDay
  // waits here for the user to pick how it should apply, rather than
  // silently deciding for them.
  const [choiceDraft, setChoiceDraft] = useState(null);

  function collapse() {
    setExpanded(false);
    setChoiceDraft(null);
    setDayInput(String(displayDay));
  }

  function handleDayBlur() {
    if (dayInput.trim() === '') {
      setDayInput(String(displayDay));
      return;
    }
    const clamped = Math.min(31, Math.max(1, Number(dayInput) || 1));
    if (clamped === resetDay) {
      setChoiceDraft(null);
      return;
    }
    setChoiceDraft(clamped);
  }

  function chooseApplyNow() {
    onApplyResetDayNow(choiceDraft);
    setChoiceDraft(null);
  }

  function chooseWait() {
    onResetDayChange(choiceDraft);
    setChoiceDraft(null);
  }

  // Matches useBudget.js's updateResetDay: the switch lands on the next
  // real occurrence of the *new* day, not the old schedule's rollover.
  const waitEffectiveDate =
    choiceDraft != null
      ? periodBounds(periodStartForDate(todayISO(), choiceDraft), choiceDraft).end
      : null;

  return (
    <section className="setup-panel">
      <span className="eyebrow">Settings</span>

      <button
        type="button"
        className="settings__toggle"
        onClick={() => (expanded ? collapse() : setExpanded(true))}
      >
        <span>Monthly reset day</span>
        <span className="settings__toggle-value">
          {displayDay} {expanded ? '▾' : '▸'}
        </span>
      </button>

      {expanded && (
        <div className="settings__expanded">
          <input
            id="reset-day"
            className="input input--amount"
            type="number"
            min="1"
            max="31"
            value={dayInput}
            onChange={(e) => setDayInput(e.target.value)}
            onBlur={handleDayBlur}
          />

          {choiceDraft != null ? (
            <div className="settings__choice">
              <p className="settings__hint">Change reset day to {choiceDraft}?</p>
              <div className="leftover-card__choices">
                <button className="history__filter-chip" onClick={chooseApplyNow}>
                  Start a new period now
                </button>
                <button className="history__filter-chip" onClick={chooseWait}>
                  Wait until {formatDateLabel(waitEffectiveDate)}
                </button>
              </div>
            </div>
          ) : (
            pendingResetDayEffective && (
              <p className="settings__hint">
                Switches to day {pendingResetDay} on {formatDateLabel(pendingResetDayEffective)}.
              </p>
            )
          )}

          <p className="settings__hint">Current period: {currentLabel}</p>
        </div>
      )}

      <label className="settings__section-label" htmlFor="currency">
        Currency
      </label>
      <select
        id="currency"
        className="input"
        value={currency}
        onChange={(e) => onCurrencyChange(e.target.value)}
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.symbol} {c.code} — {c.name}
          </option>
        ))}
      </select>

      <label className="settings__section-label">Background design</label>
      <div className="settings__swatches">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`settings__swatch ${theme === t.id ? 'is-active' : ''}`}
            style={
              t.file
                ? { backgroundImage: `url(${t.file})` }
                : t.color
                ? { backgroundColor: t.color }
                : undefined
            }
            onClick={() => onThemeChange(t.id)}
            aria-label={t.label}
            title={t.label}
          />
        ))}
      </div>

      <p className="settings__hint">Backup export/import are coming later.</p>
    </section>
  );
}
