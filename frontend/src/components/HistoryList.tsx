import type { Calculation } from '../types/calculator'
import { formatNumber } from '../utils/format'

interface HistoryListProps {
  history: Calculation[]
  onClear: () => void
}

export function HistoryList({ history, onClear }: HistoryListProps) {
  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-3xl bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="history-heading" className="font-semibold">
          History
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer rounded text-sm text-stone-600 underline-offset-4 hover:underline"
          >
            Clear history
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-stone-500">Your calculations will be listed here.</p>
      ) : (
        <ol className="max-h-112 divide-y divide-stone-100 overflow-y-auto">
          {history.map(({ id, expression, result }) => (
            <li key={id} className="py-2.5 pr-1 text-right wrap-anywhere">
              <p className="text-sm text-stone-500">{expression} =</p>
              <p className="text-lg font-medium tabular-nums">{formatNumber(result)}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
