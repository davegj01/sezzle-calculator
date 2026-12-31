import type { FormEvent } from 'react'
import { HistoryList } from './components/HistoryList'
import { OperandField } from './components/OperandField'
import { OperationSelector } from './components/OperationSelector'
import { ResultPanel } from './components/ResultPanel'
import { useCalculator } from './hooks/useCalculator'
import { OPERATIONS } from './utils/operations'

export function App() {
  const calculator = useCalculator()
  const isLoading = calculator.status.type === 'loading'

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // Stops the browser from reloading the page.
    void calculator.submit()
  }

  return (
    <div className="min-h-screen bg-stone-100 px-4 py-8 text-stone-900 sm:py-14">
      <main className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Calculator</h1>

        <div className="grid items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6"
          >
            <ResultPanel status={calculator.status} />

            <OperationSelector
              selected={calculator.operation}
              onSelect={calculator.selectOperation}
            />

            <div className="flex flex-col gap-4 sm:flex-row">
              {OPERATIONS[calculator.operation].operandLabels.map((label, index) => (
                <OperandField
                  key={index}
                  label={label}
                  value={calculator.operands[index] ?? ''}
                  error={calculator.operandErrors[index]}
                  onChange={(text) => calculator.changeOperand(index, text)}
                />
              ))}
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 cursor-pointer rounded-xl bg-teal-700 px-5 py-3 font-medium text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-wait disabled:opacity-60"
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={calculator.clear}
                className="cursor-pointer rounded-xl border border-stone-300 px-5 py-3 font-medium transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Clear
              </button>
            </div>
          </form>

          <HistoryList history={calculator.history} onClear={calculator.clearHistory} />
        </div>
      </main>
    </div>
  )
}
