// Real-month boundaries, anchored to whatever day-of-month the user
// actually started on (not the calendar 1st). Everything here works on
// plain 'YYYY-MM-DD' strings via integer arithmetic — never through
// `Date#toISOString()` — so period math can't drift with the browser's
// timezone the way a UTC round-trip could.

function pad(n) {
  return String(n).padStart(2, '0');
}

function toISO(year, monthIndex, day) {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

function parseISO(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return { year, monthIndex: month - 1, day };
}

export function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

// A reset day of 31 still has to land somewhere in a 30-day (or 28/29-day)
// month — clamp it to the last real day of that month.
function clampResetDay(year, monthIndex, resetDay) {
  return Math.min(resetDay, daysInMonth(year, monthIndex));
}

function addMonths(year, monthIndex, delta) {
  const total = monthIndex + delta;
  const newYear = year + Math.floor(total / 12);
  const newMonthIndex = ((total % 12) + 12) % 12;
  return { year: newYear, monthIndex: newMonthIndex };
}

// The start date of the period containing `dateStr`.
export function periodStartForDate(dateStr, resetDay) {
  const { year, monthIndex, day } = parseISO(dateStr);
  const thisMonthReset = clampResetDay(year, monthIndex, resetDay);

  if (day >= thisMonthReset) {
    return toISO(year, monthIndex, thisMonthReset);
  }

  const prev = addMonths(year, monthIndex, -1);
  const prevReset = clampResetDay(prev.year, prev.monthIndex, resetDay);
  return toISO(prev.year, prev.monthIndex, prevReset);
}

// { start, end } for the period beginning at `periodStartStr`. `end` is
// exclusive — the next period's start — so filtering is a plain
// `date >= start && date < end` string comparison.
export function periodBounds(periodStartStr, resetDay) {
  const { year, monthIndex } = parseISO(periodStartStr);
  const next = addMonths(year, monthIndex, 1);
  const nextReset = clampResetDay(next.year, next.monthIndex, resetDay);
  return { start: periodStartStr, end: toISO(next.year, next.monthIndex, nextReset) };
}

// The adjacent period's start, one step in `direction` (+1 or -1).
export function shiftPeriod(periodStartStr, resetDay, direction) {
  if (direction > 0) {
    return periodBounds(periodStartStr, resetDay).end;
  }
  const { year, monthIndex } = parseISO(periodStartStr);
  const prev = addMonths(year, monthIndex, -1);
  const prevReset = clampResetDay(prev.year, prev.monthIndex, resetDay);
  return toISO(prev.year, prev.monthIndex, prevReset);
}

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatDateLabel(dateStr) {
  const { monthIndex, day } = parseISO(dateStr);
  return `${MONTH_LABELS[monthIndex]} ${day}`;
}

// `endExclusive` is the next period's start — the label shows the last
// day actually in this period, one day before that.
export function formatPeriodLabel(startStr, endExclusiveStr) {
  const start = parseISO(startStr);
  const end = parseISO(endExclusiveStr);

  const lastDayDate = new Date(end.year, end.monthIndex, end.day - 1);
  const lastDay = {
    year: lastDayDate.getFullYear(),
    monthIndex: lastDayDate.getMonth(),
    day: lastDayDate.getDate(),
  };

  const startLabel = `${MONTH_LABELS[start.monthIndex]} ${start.day}`;
  const endLabel =
    lastDay.monthIndex === start.monthIndex
      ? `${lastDay.day}`
      : `${MONTH_LABELS[lastDay.monthIndex]} ${lastDay.day}`;

  return `${startLabel} – ${endLabel}`;
}
