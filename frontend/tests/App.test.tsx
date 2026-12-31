import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../src/App'

// Only the network is faked. The components, hook and service are the real ones.
const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

function respondWith(result: number) {
  fetchMock.mockImplementationOnce(async () => Response.json({ result }))
}

/** Makes the next request wait until the returned function is called. */
function respondLater() {
  let respond!: (response: Response) => void
  fetchMock.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)))
  return (result: number) => respond(Response.json({ result }))
}

function sentBody(): unknown {
  return JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))
}

const calculateButton = () => screen.getByRole('button', { name: 'Calculate' })
const historyItems = () => screen.queryAllByRole('listitem')

function setup() {
  render(<App />)
  return userEvent.setup()
}

describe('App', () => {
  it('starts with addition, empty fields and no history', () => {
    setup()

    expect(screen.getAllByRole('radio')).toHaveLength(7)
    expect(screen.getByRole('radio', { name: 'Add' })).toBeChecked()
    expect(screen.getByLabelText('First number')).toHaveValue('')
    expect(screen.getByLabelText('Second number')).toHaveValue('')
    expect(historyItems()).toHaveLength(0)
  })

  it('shows the result returned by the API and adds it to the history', async () => {
    // Deliberately not 30, to prove that the frontend does no math itself.
    respondWith(999)
    const user = setup()

    await user.type(screen.getByLabelText('First number'), '10')
    await user.type(screen.getByLabelText('Second number'), '20{Enter}')

    expect(await within(screen.getByRole('status')).findByText('999')).toBeVisible()
    expect(sentBody()).toEqual({ operation: 'add', operands: [10, 20] })
    expect(historyItems()).toHaveLength(1)
    expect(historyItems()[0]).toHaveTextContent('10 + 20 =999')
  })

  it.each([
    ['Add', 'add'],
    ['Subtract', 'subtract'],
    ['Multiply', 'multiply'],
    ['Divide', 'divide'],
    ['Power', 'power'],
    ['Percentage', 'percentage'],
  ])('sends two operands in order for %s', async (label, operation) => {
    respondWith(1)
    const user = setup()

    await user.click(screen.getByRole('radio', { name: label }))
    const [first, second] = screen.getAllByRole('textbox')
    await user.type(first!, '8')
    await user.type(second!, '2')
    await user.click(calculateButton())

    await waitFor(() => expect(sentBody()).toEqual({ operation, operands: [8, 2] }))
  })

  it('asks for a single operand for the square root', async () => {
    respondWith(12)
    const user = setup()

    await user.type(screen.getByLabelText('Second number'), 'ignored')
    await user.click(screen.getByRole('radio', { name: 'Square root' }))
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    await user.type(screen.getByLabelText('Number'), '144')
    await user.click(calculateButton())

    await waitFor(() => expect(sentBody()).toEqual({ operation: 'sqrt', operands: [144] }))
  })

  it('reports invalid fields without calling the API, until they are edited', async () => {
    const user = setup()

    await user.type(screen.getByLabelText('First number'), 'abc')
    await user.click(calculateButton())

    const first = screen.getByLabelText('First number')
    expect(first).toBeInvalid()
    expect(first).toHaveAccessibleDescription(/valid number/)
    expect(screen.getByLabelText('Second number')).toHaveAccessibleDescription('Enter a number.')
    expect(fetchMock).not.toHaveBeenCalled()

    await user.type(first, '1')
    expect(first).toBeValid()
    expect(screen.getByLabelText('Second number')).toBeInvalid()
  })

  it('shows API errors without adding them to the history', async () => {
    fetchMock.mockImplementationOnce(async () =>
      Response.json(
        { error: { code: 'DIVISION_BY_ZERO', message: 'Division by zero is not allowed.' } },
        { status: 422 },
      ),
    )
    const user = setup()

    await user.click(screen.getByRole('radio', { name: 'Divide' }))
    await user.type(screen.getByLabelText('Number to divide'), '1')
    await user.type(screen.getByLabelText('Divide by'), '0{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('Division by zero is not allowed.')
    expect(historyItems()).toHaveLength(0)

    await user.type(screen.getByLabelText('Divide by'), '5')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('can be retried after a network failure', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    respondWith(3)
    const user = setup()

    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach')

    await user.click(calculateButton())
    expect(await within(screen.getByRole('status')).findByText('3')).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows progress and blocks another submission while waiting', async () => {
    const respond = respondLater()
    const user = setup()

    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2{Enter}')

    expect(screen.getByRole('status')).toHaveTextContent('Calculating…')
    expect(calculateButton()).toBeDisabled()

    respond(3)
    expect(await within(screen.getByRole('status')).findByText('3')).toBeVisible()
    expect(calculateButton()).toBeEnabled()
  })

  it('clears the fields and result, but keeps the history', async () => {
    respondWith(3)
    const user = setup()
    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2{Enter}')
    await waitFor(() => expect(historyItems()).toHaveLength(1))

    await user.click(screen.getByRole('button', { name: 'Clear' }))

    expect(screen.getByLabelText('First number')).toHaveValue('')
    expect(screen.getByLabelText('Second number')).toHaveValue('')
    expect(screen.getByRole('status')).toHaveTextContent('Your result will appear here.')
    expect(historyItems()).toHaveLength(1)
  })

  it('ignores a response that arrives after clearing', async () => {
    const respondToFirst = respondLater()
    const user = setup()
    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2{Enter}')
    await user.click(screen.getByRole('button', { name: 'Clear' }))

    respondToFirst(111)
    respondWith(222)
    await user.type(screen.getByLabelText('First number'), '3')
    await user.type(screen.getByLabelText('Second number'), '4{Enter}')

    expect(await within(screen.getByRole('status')).findByText('222')).toBeVisible()
    expect(historyItems()).toHaveLength(1)
  })

  it('lists the newest calculation first, and can clear the history', async () => {
    respondWith(3)
    respondWith(4)
    const user = setup()
    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2{Enter}')
    await waitFor(() => expect(historyItems()).toHaveLength(1))
    await user.click(calculateButton())
    await waitFor(() => expect(historyItems()).toHaveLength(2))

    expect(historyItems()[0]).toHaveTextContent('=4')
    expect(historyItems()[1]).toHaveTextContent('=3')

    await user.click(screen.getByRole('button', { name: 'Clear history' }))
    expect(historyItems()).toHaveLength(0)
  })
})
