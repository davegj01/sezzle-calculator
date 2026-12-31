import { describe, expect, it } from 'vitest'
import type { Operation } from '../src/types/calculator'
import { formatNumber } from '../src/utils/format'
import { describeCalculation } from '../src/utils/operations'

describe('formatNumber', () => {
  it.each([
    [30, '30'],
    [2.5, '2.5'],
    [0.30000000000000004, '0.3'],
    [7.000000000000001, '7'],
    [9007199254740991, '9007199254740991'],
    [1e21, '1e+21'],
    [1.0000000000000006e300, '1e+300'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatNumber(value)).toBe(expected)
  })
})

describe('describeCalculation', () => {
  it.each<[Operation, number[], string]>([
    ['add', [10, 20], '10 + 20'],
    ['subtract', [10, 4], '10 − 4'],
    ['multiply', [6, 7], '6 × 7'],
    ['divide', [10, 4], '10 ÷ 4'],
    ['power', [2, 10], '2 ^ 10'],
    ['sqrt', [144], '√144'],
    ['percentage', [15, 200], '15% of 200'],
    ['power', [-2, 2], '(-2) ^ 2'],
  ])('describes %s %j', (operation, operands, expected) => {
    expect(describeCalculation(operation, operands)).toBe(expected)
  })
})
