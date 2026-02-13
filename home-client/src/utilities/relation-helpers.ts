export function ensurePopulated<T extends object>(
  value: number | string | T | null | undefined
): T | undefined {
  if (typeof value === 'number' || typeof value === 'string' || value == null) {
    return undefined;
  }
  return value;
}