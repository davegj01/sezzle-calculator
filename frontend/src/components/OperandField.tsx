import { useId } from 'react'

interface OperandFieldProps {
  label: string
  value: string
  error?: string
  onChange: (text: string) => void
}

export function OperandField({ label, value, error, onChange }: OperandFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex-1">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-stone-700">
        {label}
      </label>
      {/* A text input rather than type="number", which reports invalid text as
          an empty value and changes when scrolling over it. */}
      <input
        id={id}
        type="text"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg tabular-nums outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 aria-invalid:border-red-600 aria-invalid:focus:ring-red-600"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
