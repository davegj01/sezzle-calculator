import type { Status } from '../types/calculator'
import { formatNumber } from '../utils/format'

export function ResultPanel({ status }: { status: Status }) {
  return (
    <div className="flex min-h-32 flex-col justify-center rounded-xl bg-stone-900 px-5 py-4 text-right wrap-anywhere">
      {/* This element is always present so that screen readers announce changes. */}
      <div role="status">
        {status.type === 'idle' && <p className="text-stone-400">Your result will appear here.</p>}
        {status.type === 'loading' && <p className="text-stone-400">Calculating…</p>}
        {status.type === 'success' && (
          <>
            <p className="text-stone-400">{status.calculation.expression} =</p>
            <p className="mt-1 text-3xl font-semibold text-white tabular-nums sm:text-4xl">
              {formatNumber(status.calculation.result)}
            </p>
          </>
        )}
      </div>
      {status.type === 'error' && (
        <p role="alert" className="text-left text-red-300">
          {status.message}
        </p>
      )}
    </div>
  )
}
