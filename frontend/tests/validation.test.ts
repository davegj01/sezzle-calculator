import { describe, expect, it } from 'vitest'
import { parseOperand } from '../src/utils/validation'

describe('parseOperand', () => {
  it.each([
    ['42', 42],
    ['-3', -3],
    ['+7', 7],
    ['12.5', 12.5],
    ['.5', 0.5],
    ['5.', 5],
    ['1e3', 1000],
    ['  8  ', 8],
  ])('accepts %j', (text, value) => {
    expect(parseOperand(text)).toEqual({ ok: true, value })
  })

  it.each(['', '   ', 'abc', '1,5', '1 2', '--1', '-', '.', '0x10', 'NaN', 'Infinity', '1e999'])(
    'rejects %j',
    (text) => {
      expect(parseOperand(text)).toEqual({ ok: false, error: expect.any(String) })
    },
  )
})
