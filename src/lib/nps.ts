// При вставке из таблицы принимаем пробелы только между разрядами.
export function normalizeCount(raw: string) {
  const value = raw.trim();
  return /^\d{1,3}(?:[ \u00a0\u202f]\d{3})+$/.test(value) ? value.replace(/\s/g, '') : value;
}

export function validCount(value: string) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value));
}

export function calculateNps(counts: string[]) {
  if (counts.length !== 3 || !counts.every(validCount)) return null;
  const [promoters, passive, critics] = counts.map(Number);
  const total = promoters + passive + critics;
  if (!total || !Number.isSafeInteger(total)) return null;
  return {
    total,
    score: (promoters - critics) / total * 100,
    shares: [promoters, passive, critics].map(count => count / total * 100),
  };
}
