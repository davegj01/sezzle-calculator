import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import type { Operation } from '../types/calculator'
import { OPERATIONS } from '../utils/operations'
import type { useCalculator } from './useCalculator'

const OPERATION_KEYS: Record<string, Operation> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
  '^': 'power',
  // On many keyboards ^ is a dead key, which browsers do not report.
  p: 'power',
  r: 'sqrt',
  '%': 'percentage',
}

/** Connects the on-screen keypad and the physical keyboard to the operand fields. */
export function useCalculatorInput(calculator: ReturnType<typeof useCalculator>) {
  const { operation, operands, status } = calculator
  const fields = useRef<(HTMLInputElement | null)[]>([])
  // The field that receives keys, even while a button has the focus.
  const activeIndex = useRef(0)

  function activeField() {
    return fields.current[activeIndex.current] ?? fields.current[0]
  }

  /** Selects the whole text too, so that typing replaces it. */
  function focusField(index: number) {
    fields.current[index]?.focus()
    fields.current[index]?.select()
  }

  /** Replaces part of the active field, as if the user had typed it. */
  function edit(replace: (field: HTMLInputElement, start: number, end: number) => void) {
    const field = activeField()
    if (!field) return
    field.focus()
    replace(field, field.selectionStart ?? 0, field.selectionEnd ?? 0)
    // Changing the DOM does not notify React. This event triggers onInput.
    field.dispatchEvent(new Event('input', { bubbles: true }))
  }

  function type(text: string) {
    edit((field, start, end) => field.setRangeText(text, start, end, 'end'))
  }

  function erase() {
    edit((field, start, end) =>
      field.setRangeText('', start === end ? Math.max(0, start - 1) : start, end, 'end'),
    )
  }

  function toggleSign() {
    if (status.type === 'success') {
      const result = String(status.calculation.result)
      flushSync(() =>
        calculator.changeOperand(0, result.startsWith('-') ? result.slice(1) : `-${result}`),
      )
      fields.current[0]?.focus()
      return
    }
    edit((field) =>
      field.value.startsWith('-')
        ? field.setRangeText('', 0, 1, 'preserve')
        : field.setRangeText('-', 0, 0, field.value === '' ? 'end' : 'preserve'),
    )
  }

  function chooseOperation(next: Operation) {
    const hasFirstOperand = status.type === 'success' || operands[0] !== ''
    // Render immediately, because the field to focus may not exist yet.
    flushSync(() => calculator.selectOperation(next))
    focusField(hasFirstOperand && OPERATIONS[next].operandLabels.length > 1 ? 1 : 0)
  }

  function clear() {
    calculator.clear()
    focusField(0)
  }

  /** Whether + or - is the sign of a number, as in -3 or 1e-3, not an operation. */
  function isSign(key: string) {
    const field = activeField()
    if ((key !== '+' && key !== '-') || status.type === 'success' || !field) return false
    const textBefore = field.value.slice(0, field.selectionStart ?? 0)
    return textBefore === '' || /\de$/i.test(textBefore)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return

    const isInField = fields.current.some((field) => field === event.target)
    const nextOperation = OPERATION_KEYS[event.key.toLowerCase()]

    if (nextOperation && !isSign(event.key)) {
      chooseOperation(nextOperation)
    } else if (event.key === 'Escape') {
      clear()
    } else if (event.code === 'NumpadDecimal' && event.key === ',') {
      type('.') // Some layouts have a comma on the numeric keypad.
    } else if (isInField) {
      return // The browser already handles typing in a field.
    } else if (/^[\d.+-]$/.test(event.key)) {
      type(event.key)
    } else if (event.key === 'Backspace') {
      erase()
    } else if (event.key === 'Enter' && event.target === document.body) {
      if (status.type !== 'loading') void calculator.submit()
    } else {
      return
    }
    event.preventDefault()
  }

  // Without a dependency list, the listener always sees the latest state.
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  // After a result, the next digit typed starts a new calculation.
  useEffect(() => {
    if (status.type === 'success') focusField(0)
  }, [status])

  return {
    /** Props that connect the operand field at the given index. */
    fieldProps: (index: number) => ({
      ref: (element: HTMLInputElement | null) => {
        fields.current[index] = element
      },
      onFocus: () => {
        activeIndex.current = index
      },
    }),
    /** The operator shown next to the fields, such as "+" or "√". */
    operator: operation ? OPERATIONS[operation].describe('', '').trim() : '',
    type,
    erase,
    toggleSign,
    chooseOperation,
    clear,
  }
}
