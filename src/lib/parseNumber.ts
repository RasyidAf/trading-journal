/** Parses user input that may use comma as decimal separator (e.g. "0,15"). */
export function parseLocaleNumber(value: string): number {
  const normalized = value.trim().replace(/\s/g, '').replace(',', '.');
  return parseFloat(normalized);
}

export function isValidNumber(value: string): boolean {
  const n = parseLocaleNumber(value);
  return Number.isFinite(n);
}
