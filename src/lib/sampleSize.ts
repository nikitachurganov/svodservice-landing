const quantiles = { 90: 1.6448536269514722, 95: 1.959963984540054, 99: 2.5758293035489004 };
export type Confidence = keyof typeof quantiles;

export function parsePercent(input: string) {
  const value = input.trim().replace(',', '.');
  const percent = Number(value);
  return /^\d*\.?\d+$/.test(value) && percent > 0 && percent < 100 ? percent : null;
}

// Двусторонний интервал для доли при простой случайной выборке без возвращения.
export function sampleSize(confidence: Confidence, margin: number, share = 50, population?: number) {
  if (!(margin > 0 && margin < 100 && share > 0 && share < 100)) return null;
  if (population !== undefined && (!Number.isSafeInteger(population) || population < 1)) return null;
  const p = share / 100;
  const initial = quantiles[confidence] ** 2 * p * (1 - p) / (margin / 100) ** 2;
  const size = Math.ceil(population === undefined ? initial : population / (1 + (population - 1) / initial));
  return Number.isSafeInteger(size) && size > 0 ? size : null;
}
