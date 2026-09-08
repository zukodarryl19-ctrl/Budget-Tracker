export function formatMoney(amount, currency = 'USD') {
  const value = Number(amount) || 0;
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function makeId() {
  return Math.random().toString(36).slice(2, 10);
}
