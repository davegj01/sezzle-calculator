import type { ReactNode } from 'react'

interface KeypadProps {
  isLoading: boolean
  onType: (text: string) => void
  onErase: () => void
  onToggleSign: () => void
  onClear: () => void
}

const KEY =
  'min-h-14 cursor-pointer rounded-2xl font-medium select-none touch-manipulation transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300'
const DIGIT = `${KEY} bg-stone-700 text-xl text-white hover:bg-stone-600`
const DELETE = `${KEY} bg-stone-800 text-xl text-stone-300 hover:bg-stone-700`
const CLEAR = `${KEY} bg-stone-800 text-xl text-amber-300 hover:bg-stone-700`
const EQUALS = `${KEY} row-span-2 bg-teal-700 text-3xl text-white hover:bg-teal-600 disabled:cursor-wait disabled:opacity-60`

interface KeyProps {
  label?: string
  className?: string
  onPress: () => void
  children: ReactNode
}

function Key({ label, className = DIGIT, onPress, children }: KeyProps) {
  return (
    <button type="button" aria-label={label} className={className} onClick={onPress}>
      {children}
    </button>
  )
}

/** The "=" key submits the form that contains the keypad. */
export function Keypad({ isLoading, onType, onErase, onToggleSign, onClear }: KeypadProps) {
  const digit = (value: string) => (
    <Key key={value} onPress={() => onType(value)}>
      {value}
    </Key>
  )

  return (
    <div role="group" aria-label="Keypad" className="grid grid-cols-4 gap-2">
      {['7', '8', '9'].map(digit)}
      <Key label="Delete" className={DELETE} onPress={onErase}>
        ⌫
      </Key>
      {['4', '5', '6'].map(digit)}
      <Key label="Clear" className={CLEAR} onPress={onClear}>
        C
      </Key>
      {['1', '2', '3'].map(digit)}
      <button
        type="submit"
        aria-label="Calculate"
        disabled={isLoading}
        className={EQUALS}
      >
        =
      </button>
      <Key label="Change sign" onPress={onToggleSign}>
        ±
      </Key>
      {digit('0')}
      <Key label="Decimal point" onPress={() => onType('.')}>
        .
      </Key>
    </div>
  )
}
