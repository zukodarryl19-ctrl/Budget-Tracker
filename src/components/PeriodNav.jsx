export default function PeriodNav({ isCurrentPeriod, onPrevious, onNext, onToday }) {
  return (
    <div className="period-nav">
      <button className="icon-btn" onClick={onPrevious} aria-label="Previous period">
        &#8249;
      </button>

      <button
        className="icon-btn"
        onClick={onNext}
        disabled={isCurrentPeriod}
        aria-label="Next period"
      >
        &#8250;
      </button>

      {!isCurrentPeriod && (
        <button className="btn btn--secondary period-nav__today" onClick={onToday}>
          Back to current
        </button>
      )}
    </div>
  );
}
