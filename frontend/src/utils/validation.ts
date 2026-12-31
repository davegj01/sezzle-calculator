export type ParsedOperand = { ok: true; value: number } | { ok: false; error: string }

// Number() alone is too permissive: it turns '' into 0 and accepts '0x10'.
const DECIMAL_NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i

/** Converts the text of an input field into a number the API can accept. */
export function parseOperand(text: string): ParsedOperand {
  const trimmed = text.trim()
  if (trimmed === '') {
    return { ok: false, error: 'Enter a number.' }
  }
  if (!DECIMAL_NUMBER.test(trimmed)) {
    return { ok: false, error: 'Enter a valid number, such as 12.5 or -3.' }
  }

  const value = Number(trimmed)
  if (!Number.isFinite(value)) {
    return { ok: false, error: 'This number is too large.' }
  }
  return { ok: true, value }
}
