// A warm-to-cool gradient so the budget ring's color communicates how much
// is left at a glance: plenty left reads green, a little left reads red.
const HEALTH_STOPS = [
  { pct: 0, rgb: [194, 59, 46] },
  { pct: 0.25, rgb: [221, 127, 44] },
  { pct: 0.5, rgb: [217, 178, 58] },
  { pct: 0.75, rgb: [127, 174, 63] },
  { pct: 1, rgb: [47, 143, 82] },
];

export function budgetHealthColor(remainingFraction) {
  const pct = Math.min(1, Math.max(0, remainingFraction));
  let lower = HEALTH_STOPS[0];
  let upper = HEALTH_STOPS[HEALTH_STOPS.length - 1];

  for (let i = 0; i < HEALTH_STOPS.length - 1; i++) {
    if (pct >= HEALTH_STOPS[i].pct && pct <= HEALTH_STOPS[i + 1].pct) {
      lower = HEALTH_STOPS[i];
      upper = HEALTH_STOPS[i + 1];
      break;
    }
  }

  const span = upper.pct - lower.pct || 1;
  const t = (pct - lower.pct) / span;
  const rgb = lower.rgb.map((c, idx) => Math.round(c + (upper.rgb[idx] - c) * t));
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}
