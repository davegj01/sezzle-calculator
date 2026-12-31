import type { ReactNode } from 'react'
import type { Status } from '../types/calculator'
import { formatNumber } from '../utils/format'

interface ScreenProps {
  status: Status
  operandError?: string
  errorId: string
  /** Uses smaller text, so that long expressions fit. */
  isLong: boolean
  /** The expression being typed. */
  children: ReactNode
}

/** The calculator screen: the expression, and its result or error below. */
export function Screen({ status, operandError, errorId, isLong, children }: ScreenProps) {
  const hasResult = status.type === 'success'
  const error = status.type === 'error' ? status.message : operandError

  return (
    <div className="flex min-h-36 flex-col justify-end gap-1 rounded-2xl bg-stone-950 px-4 py-4 text-right wrap-anywhere">
      <div
        className={`flex flex-wrap items-baseline justify-end gap-x-2 ${
          // The first number stays selected after a result, so that typing
          // replaces it. Hiding the selection makes it look like a calculator.
          hasResult
            ? 'text-xl text-stone-400 *:caret-transparent *:selection:bg-transparent'
            : `${isLong ? 'text-2xl' : 'text-4xl'} text-white *:selection:bg-teal-700`
        }`}
      >
        {children}
        {hasResult && <span aria-hidden="true">=</span>}
      </div>
      {/* This element is always present so that screen readers announce changes. */}
      <div role="status">
        {status.type === 'loading' && <p className="text-stone-400">Calculating…</p>}
        {hasResult && (
          <p className="text-4xl font-semibold text-white tabular-nums sm:text-5xl">
            {formatNumber(status.calculation.result)}
          </p>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}
