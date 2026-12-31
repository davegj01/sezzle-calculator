// From here on, JavaScript prints numbers in exponential notation.
const EXPONENTIAL_FROM = 1e21

/**
 * Formats a number for display. Values are rounded to 15 significant digits,
 * which hides floating-point noise such as 0.30000000000000004. Integers that
 * are printed in full are left alone, so that none of their digits change.
 */
export function formatNumber(value: number): string {
  const isPlainInteger = Number.isInteger(value) && Math.abs(value) < EXPONENTIAL_FROM
  return String(isPlainInteger ? value : Number(value.toPrecision(15)))
}
