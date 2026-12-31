import type { Operation } from '../types/calculator'
import { formatNumber } from './format'

interface OperationDetails {
  label: string
  symbol: string
  /** One label per operand, so its length is the number of operands. */
  operandLabels: string[]
  /** Builds the expression from operands that are already formatted. */
  describe: (a: string, b: string) => string
}

/** How each operation is presented. The calculations happen in the backend. */
export const OPERATIONS: Record<Operation, OperationDetails> = {
  add: {
    label: 'Add',
    symbol: '+',
    operandLabels: ['First number', 'Second number'],
    describe: (a, b) => `${a} + ${b}`,
  },
  subtract: {
    label: 'Subtract',
    symbol: '−',
    operandLabels: ['First number', 'Number to subtract'],
    describe: (a, b) => `${a} − ${b}`,
  },
  multiply: {
    label: 'Multiply',
    symbol: '×',
    operandLabels: ['First number', 'Second number'],
    describe: (a, b) => `${a} × ${b}`,
  },
  divide: {
    label: 'Divide',
    symbol: '÷',
    operandLabels: ['Number to divide', 'Divide by'],
    describe: (a, b) => `${a} ÷ ${b}`,
  },
  power: {
    label: 'Power',
    symbol: 'xʸ',
    operandLabels: ['Base', 'Exponent'],
    describe: (a, b) => `${a} ^ ${b}`,
  },
  sqrt: {
    label: 'Square root',
    symbol: '√',
    operandLabels: ['Number'],
    describe: (a) => `√${a}`,
  },
  percentage: {
    label: 'Percentage',
    symbol: '%',
    operandLabels: ['Percentage', 'Of number'],
    describe: (a, b) => `${a}% of ${b}`,
  },
}

export const OPERATION_IDS = Object.keys(OPERATIONS) as Operation[]

/** Describes a calculation as text, for example "10 + 20". */
export function describeCalculation(operation: Operation, operands: number[]): string {
  // Parentheses keep expressions such as (-2) ^ 2 unambiguous.
  const [a = '', b = ''] = operands.map((n) => (n < 0 ? `(${formatNumber(n)})` : formatNumber(n)))
  return OPERATIONS[operation].describe(a, b)
}
