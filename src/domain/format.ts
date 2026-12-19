const MINUS = '\u2212';
const NAIRA = '\u20a6';

function trim(value: number, digits = 1): string {
  return Number(value.toFixed(digits)).toString();
}

/** Compact naira for headlines: 420000000 -> ₦420m, -80000000 -> −₦80m. */
export function formatNairaCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? MINUS : '';

  if (abs >= 1_000_000_000_000) return `${sign}${NAIRA}${trim(abs / 1_000_000_000_000, 2)}tn`;
  if (abs >= 1_000_000_000) return `${sign}${NAIRA}${trim(abs / 1_000_000_000, 2)}bn`;
  if (abs >= 1_000_000) return `${sign}${NAIRA}${trim(abs / 1_000_000)}m`;
  if (abs >= 1_000) return `${sign}${NAIRA}${trim(abs / 1_000)}k`;
  return `${sign}${NAIRA}${trim(abs, 0)}`;
}

/** Full naira with thousands separators: 100000000 -> ₦100,000,000. */
export function formatNairaFull(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? MINUS : '';
  return `${sign}${NAIRA}${Math.round(abs).toLocaleString('en-US')}`;
}

/** 0.232 -> "23.2%". */
export function formatPercent(fraction: number, digits = 1): string {
  return `${(fraction * 100).toFixed(digits)}%`;
}

/** 0.65 -> "65%" (drops trailing zeroes for headline ratios). */
export function formatRatioPercent(fraction: number): string {
  return `${trim(fraction * 100, 1)}%`;
}

export function formatSignedPoints(points: number): string {
  return `${points > 0 ? '+' : points < 0 ? MINUS : ''}${trim(Math.abs(points), 1)}`;
}

/** 1.27 -> "1.27×", 1.9 -> "1.9×". */
export function formatMultiple(value: number, digits = 1): string {
  return `${trim(value, digits)}×`;
}
