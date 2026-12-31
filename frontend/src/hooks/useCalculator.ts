import { useRef, useState } from 'react'
import { calculate, CalculatorApiError } from '../services/calculatorApi'
import type { Calculation, Operation, Status } from '../types/calculator'
import { describeCalculation, OPERATIONS } from '../utils/operations'
import { parseOperand } from '../utils/validation'

const MAX_HISTORY = 20
const EMPTY_OPERANDS = ['', '']

/** Holds the state of the calculator and the actions that change it. */
export function useCalculator() {
  const [operation, setOperation] = useState<Operation>('add')
  // Operands stay as text while editing, because '-' or '1.' are not numbers yet.
  const [operands, setOperands] = useState(EMPTY_OPERANDS)
  const [operandErrors, setOperandErrors] = useState<(string | undefined)[]>([])
  const [status, setStatus] = useState<Status>({ type: 'idle' })
  const [history, setHistory] = useState<Calculation[]>([])
  // Identifies the newest request, so that the response to an older one, or to
  // one that was cleared, can be ignored.
  const latestRequest = useRef(0)

  function dismissError() {
    setStatus((current) => (current.type === 'error' ? { type: 'idle' } : current))
  }

  function selectOperation(next: Operation) {
    setOperation(next)
    setOperandErrors([])
    dismissError()
  }

  function changeOperand(index: number, text: string) {
    setOperands((current) => current.map((value, i) => (i === index ? text : value)))
    setOperandErrors((current) => current.map((error, i) => (i === index ? undefined : error)))
    dismissError()
  }

  function clear() {
    latestRequest.current++
    setOperands(EMPTY_OPERANDS)
    setOperandErrors([])
    setStatus({ type: 'idle' })
  }

  function clearHistory() {
    setHistory([])
  }

  async function submit() {
    const parsed = operands.slice(0, OPERATIONS[operation].operandLabels.length).map(parseOperand)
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
