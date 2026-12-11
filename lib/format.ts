export function formatCOP(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSeconds(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min} min ${sec} s`;
}

/** Turns "1.500.000", "$1,500,000" or "1500000" into 1500000. Returns NaN if invalid. */
export function parseMoney(text: string): number {
  const clean = text.replace(/[$\s.,]/g, "");
  if (!/^\d+$/.test(clean)) return NaN;
  return Number(clean);
}
