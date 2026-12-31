import { useRef, useState } from 'react'
import { calculate, CalculatorApiError } from '../services/calculatorApi'
import type { Calculation, Operation, Status } from '../types/calculator'
import { describeCalculation, OPERATIONS } from '../utils/operations'
import { parseOperand } from '../utils/validation'

const MAX_HISTORY = 20
const EMPTY_OPERANDS = ['', '']

/** Holds the state of the calculator and the actions that change it. */
export function useCalculator() {
  const [operation, setOperation] = useState<Operation | null>(null)
  // Operands stay as text while editing, because '-' or '1.' are not numbers yet.
  const [operands, setOperands] = useState(EMPTY_OPERANDS)
  const [operandErrors, setOperandErrors] = useState<(string | undefined)[]>([])
  const [status, setStatus] = useState<Status>({ type: 'idle' })
  const [history, setHistory] = useState<Calculation[]>([])
  // Identifies the newest request, so that the response to an older one, or to
  // one that was cleared, can be ignored.
  const latestRequest = useRef(0)

  const operandLabels = operation ? OPERATIONS[operation].operandLabels : ['First number']

  /** Removes the result or error, and ignores the response to a pending request. */
  function resetStatus() {
    latestRequest.current++
    setStatus({ type: 'idle' })
  }

  /** Changes the operation. After a result, it becomes the first operand. */
  function selectOperation(next: Operation) {
    if (status.type === 'success') {
      setOperands([String(status.calculation.result), ''])
    }
    setOperation(next)
    setOperandErrors([])
    resetStatus()
  }

  /** Changes an operand. After a result, the first one starts a new calculation. */
  function changeOperand(index: number, text: string) {
    if (status.type === 'success' && index === 0) {
      setOperation(null)
      setOperands([text, ''])
    } else {
      setOperands((current) => current.map((value, i) => (i === index ? text : value)))
    }
    setOperandErrors((current) => current.map((error, i) => (i === index ? undefined : error)))
    resetStatus()
  }

  function clear() {
    setOperation(null)
    setOperands(EMPTY_OPERANDS)
    setOperandErrors([])
    resetStatus()
  }

  function clearHistory() {
    setHistory([])
  }

  async function submit() {
    if (!operation) return // There is nothing to calculate yet.

    const parsed = operands.slice(0, operandLabels.length).map(parseOperand)
    setOperandErrors(parsed.map((operand) => (operand.ok ? undefined : operand.error)))

    const values = parsed.flatMap((operand) => (operand.ok ? [operand.value] : []))
    if (values.length !== parsed.length) {
      setStatus({ type: 'idle' })
      return
    }

    const id = ++latestRequest.current
    setStatus({ type: 'loading' })
    try {
      const result = await calculate({ operation, operands: values })
      if (id !== latestRequest.current) return

      const calculation = { id, expression: describeCalculation(operation, values), result }
      setStatus({ type: 'success', calculation })
      setHistory((current) => [calculation, ...current].slice(0, MAX_HISTORY))
    } catch (error) {
      if (id !== latestRequest.current) return

      const message =
        error instanceof CalculatorApiError ? error.message : 'Something went wrong. Try again.'
      setStatus({ type: 'error', message })
    }
  }

  return {
    operation,
    operandLabels,
    operands,
    operandErrors,
    status,
    history,
    selectOperation,
    changeOperand,
    clear,
    clearHistory,
    submit,
  }
}
