import type { Operation } from '../types/calculator'
import { OPERATION_IDS, OPERATIONS } from '../utils/operations'

interface OperationSelectorProps {
  selected: Operation
  onSelect: (operation: Operation) => void
}

/** Radio buttons styled as tiles, which keeps the native keyboard support. */
export function OperationSelector({ selected, onSelect }: OperationSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-stone-700">Operation</legend>
      <div className="grid grid-cols-4 gap-2">
        {OPERATION_IDS.map((id) => (
          <label
            key={id}
            className="relative flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-stone-200 px-1 py-2.5 text-stone-700 transition-colors last:col-span-2 hover:border-stone-400 has-checked:border-teal-700 has-checked:bg-teal-700 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-teal-700 has-focus-visible:ring-offset-2"
          >
            <input
              type="radio"
              name="operation"
              value={id}
              checked={id === selected}
              onChange={() => onSelect(id)}
              className="sr-only"
            />
            <span aria-hidden="true" className="text-xl leading-7">
              {OPERATIONS[id].symbol}
            </span>
            <span className="text-center text-[0.6875rem] leading-4 sm:text-xs">
              {OPERATIONS[id].label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
