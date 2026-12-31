import { useId, type FormEvent } from 'react'
import { HistoryList } from './components/HistoryList'
import { Keypad } from './components/Keypad'
import { OperandField } from './components/OperandField'
import { OperationSelector } from './components/OperationSelector'
import { Screen } from './components/Screen'
import { useCalculator } from './hooks/useCalculator'
import { useCalculatorInput } from './hooks/useCalculatorInput'

export function App() {
  const calculator = useCalculator()
  const input = useCalculatorInput(calculator)
  const errorId = useId()

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // Stops the browser from reloading the page.
    void calculator.submit()
  }

  const [first, second] = calculator.operandLabels.map((label, index) => (
    <OperandField
      key={index}
      label={label}
      value={calculator.operands[index] ?? ''}
      placeholder={index === 0 ? '0' : undefined}
      isInvalid={calculator.operandErrors[index] !== undefined}
      errorId={errorId}
      autoFocus={index === 0}
      onChange={(text) => calculator.changeOperand(index, text)}
      {...input.fieldProps(index)}
    />
  ))
  const operator = input.operator && (
    <span key="operator" aria-hidden="true" className="text-teal-300">
      {input.operator}
    </span>
  )

  return (
    <div className="min-h-screen bg-linear-to-b from-teal-50 to-stone-200 px-3 py-6 text-stone-900 sm:px-4 sm:py-12">
      <main className="mx-auto grid max-w-md grid-cols-1 items-start gap-5 md:max-w-4xl md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] md:gap-8">
        <div>
          <h1 className="mb-4 text-2xl font-semibold tracking-tight">Calculator</h1>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-3xl bg-stone-900 p-4 shadow-2xl shadow-stone-900/30 sm:p-5"
          >
            <Screen
              status={calculator.status}
              operandError={calculator.operandErrors.find((error) => error !== undefined)}
              errorId={errorId}
              isLong={calculator.operands.join('').length > 12}
            >
              {/* A single operand follows its operator, as in √9. */}
              {second ? [first, operator, second] : [operator, first]}
            </Screen>
            <OperationSelector selected={calculator.operation} onSelect={input.chooseOperation} />
            <Keypad
              isLoading={calculator.status.type === 'loading'}
              onType={input.type}
              onErase={input.erase}
              onToggleSign={input.toggleSign}
              onClear={input.clear}
            />
          </form>
        </div>

        <div className="md:mt-12">
          <HistoryList history={calculator.history} onClear={calculator.clearHistory} />
          <p className="mt-4 hidden px-2 text-sm text-stone-600 md:block">
            You can also type: <kbd>+ − * / ^ %</kbd> choose an operation, <kbd>P</kbd> is power,{' '}
            <kbd>R</kbd> is square root, <kbd>Enter</kbd> calculates and <kbd>Esc</kbd> clears.
          </p>
        </div>
      </main>
    </div>
  )
}
