export function formatPrice(amount, currencyLabel = 'UZS') {
  const num = Number(amount || 0);
  return `${num.toLocaleString('en-US').replace(/,/g, ' ')} ${currencyLabel}`;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
