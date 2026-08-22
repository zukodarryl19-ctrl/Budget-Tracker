import { formatMoney } from '../utils/format';
import { budgetHealthColor } from '../utils/colors';

const SEGMENTS = 10;
const CENTER = 100;
const RADIUS = 78;
const STROKE_WIDTH = 18;
const GAP_DEGREES = 2.5;
const SEGMENT_SPAN = 360 / SEGMENTS - GAP_DEGREES;

function polarToCartesian(angleDeg) {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + RADIUS * Math.sin(angleRad),
    y: CENTER - RADIUS * Math.cos(angleRad),
  };
}

function arcPath(startAngle, endAngle) {
  const start = polarToCartesian(startAngle);
  const end = polarToCartesian(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

// The ring is 10 arc segments packed tight, like a classic circular progress
// bar. Each segment is worth 1/10th of the total budget. A spent segment
// stays put at full size — it just loses its color, like an emptied slot on
// the track — while the remaining segments' color shifts along a
// green-to-red gradient based on how much budget is left overall.
export default function BudgetRing({ total, spent }) {
  const safeTotal = total > 0 ? total : 0;
  const segmentValue = safeTotal / SEGMENTS;
  const isOver = safeTotal > 0 && spent > safeTotal;
  const droppedCount =
    segmentValue > 0 ? Math.min(SEGMENTS, Math.floor(spent / segmentValue + 1e-9)) : 0;

  const remainingFraction = safeTotal > 0 ? (safeTotal - spent) / safeTotal : 1;
  const activeColor = budgetHealthColor(remainingFraction);
  const dangerColor = budgetHealthColor(0);

  return (
    <div className={`budget-ring ${isOver ? 'budget-ring--over' : ''}`}>
      <svg className="budget-ring__bars" viewBox="0 0 200 200" aria-hidden="true">
        {Array.from({ length: SEGMENTS }).map((_, i) => {
          const start = i * (360 / SEGMENTS) + GAP_DEGREES / 2;
          const end = start + SEGMENT_SPAN;
          const dropped = i < droppedCount;
          const stroke = isOver ? dangerColor : dropped ? undefined : activeColor;

          return (
            <path
              key={i}
              className={`budget-ring__bar ${dropped && !isOver ? 'budget-ring__bar--dropped' : ''}`}
              d={arcPath(start, end)}
              fill="none"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              style={{ stroke }}
            />
          );
        })}
      </svg>

      <div className="budget-ring__center">
        <span className={`budget-ring__total ${isOver ? 'is-over' : ''}`}>
          {isOver ? formatMoney(spent - safeTotal) : formatMoney(safeTotal - spent)}
        </span>
        <span className="budget-ring__label">{isOver ? 'over budget' : 'left this month'}</span>
      </div>
    </div>
  );
}
