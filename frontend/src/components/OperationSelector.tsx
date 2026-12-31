import type { Operation } from '../types/calculator'
import { OPERATION_IDS, OPERATIONS } from '../utils/operations'

interface OperationSelectorProps {
  selected: Operation | null
  onSelect: (operation: Operation) => void
}

export function OperationSelector({ selected, onSelect }: OperationSelectorProps) {
  return (
    <div role="group" aria-label="Operation" className="grid grid-cols-4 gap-2">
      {OPERATION_IDS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === selected}
          onClick={() => onSelect(id)}
          className="flex cursor-pointer touch-manipulation flex-col items-center justify-center rounded-2xl bg-stone-800 px-1 py-2 text-teal-300 transition select-none last:col-span-2 hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 active:scale-95 aria-pressed:bg-teal-300 aria-pressed:text-stone-900"
        >
          <span aria-hidden="true" className="text-xl leading-7">
            {OPERATIONS[id].symbol}
          </span>
          <span className="text-[0.6875rem] leading-4 sm:text-xs">{OPERATIONS[id].label}</span>
        </button>
      ))}
    </div>
  )
}
