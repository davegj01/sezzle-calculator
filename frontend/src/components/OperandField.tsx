import type { Ref } from 'react'

interface OperandFieldProps {
  /** Read by screen readers. It is not visible. */
  label: string
  value: string
  placeholder?: string
  isInvalid: boolean
  errorId: string
  autoFocus?: boolean
  ref?: Ref<HTMLInputElement>
  onChange: (text: string) => void
  onFocus?: () => void
}

/** A number on the calculator screen. It looks like plain text and grows as you type. */
export function OperandField({
  label,
  value,
  placeholder = '',
  isInvalid,
  errorId,
  autoFocus,
  ref,
  onChange,
  onFocus,
}: OperandFieldProps) {
  const length = Math.max(1, value.length, placeholder.length)

  // A text input rather than type="number", which reports invalid text as an
  // empty value and changes when scrolling over it. inputMode="none" keeps the
  // phone keyboard closed, because the page has its own keypad. onInput rather
  // than onChange, which React skips when the new text equals the old one:
  // typing 2 over a selected 2 still starts a new calculation.
  return (
    <input
      ref={ref}
      type="text"
      inputMode="none"
      autoComplete="off"
      autoFocus={autoFocus}
      aria-label={label}
      aria-invalid={isInvalid}
      aria-describedby={isInvalid ? errorId : undefined}
      placeholder={placeholder}
      value={value}
      onInput={(event) => onChange(event.currentTarget.value)}
      onFocus={onFocus}
      style={{ width: `${length + 0.25}ch` }}
      className="max-w-full border-b-2 border-transparent bg-transparent text-right tabular-nums caret-teal-300 outline-none placeholder:text-inherit aria-invalid:border-red-400"
    />
  )
}
