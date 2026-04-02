export type PfcSummary = {
  proteinKcal: number;
  fatKcal: number;
  carbsKcal: number;
  totalKcal: number;
  proteinPercent: number;
  fatPercent: number;
  carbsPercent: number;
};

export function calculatePfcSummary(
  protein: number,
  fat: number,
  carbs: number,
): PfcSummary {
  const proteinKcal = protein * 4;
  const fatKcal = fat * 9;
  const carbsKcal = carbs * 4;
  const totalKcal = proteinKcal + fatKcal + carbsKcal;

  if (totalKcal === 0) {
    return {
      proteinKcal,
      fatKcal,
      carbsKcal,
      totalKcal,
      proteinPercent: 0,
      fatPercent: 0,
      carbsPercent: 0,
    };
  }

  return {
    proteinKcal,
    fatKcal,
    carbsKcal,
    totalKcal,
    proteinPercent: (proteinKcal / totalKcal) * 100,
    fatPercent: (fatKcal / totalKcal) * 100,
    carbsPercent: (carbsKcal / totalKcal) * 100,
  };
}

export function safeParseNumber(value: string): number | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}
