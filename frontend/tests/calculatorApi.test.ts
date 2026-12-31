import { describe, expect, it, vi } from 'vitest'
import { calculate, CalculatorApiError } from '../src/services/calculatorApi'

const request = { operation: 'add' as const, operands: [10, 20] }

function stubFetch(implementation: typeof fetch) {
  const fetchMock = vi.fn(implementation)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('calculate', () => {
  it('posts the request as JSON and returns the result', async () => {
    const fetchMock = stubFetch(async () => Response.json({ result: 30 }))

    await expect(calculate(request)).resolves.toBe(30)

    const [url, options] = fetchMock.mock.calls[0]!
    expect(url).toBe('/api/v1/calculate')
    expect(options).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"operation":"add","operands":[10,20]}',
    })
  })

  it('reports the message sent by the API', async () => {
    stubFetch(async () =>
      Response.json({ error: { code: 'DIVISION_BY_ZERO', message: 'No zero.' } }, { status: 422 }),
    )

    await expect(calculate(request)).rejects.toThrow(new CalculatorApiError('No zero.'))
  })

  it('reports a network failure', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch')
    })

    await expect(calculate(request)).rejects.toThrow('Could not reach the calculator service')
  })

  it.each([
    ['an error that is not JSON', () => new Response('', { status: 500 })],
    ['a success that is not JSON', () => new Response('<html></html>')],
    ['a result of the wrong type', () => Response.json({ result: '30' })],
    ['an error of the wrong shape', () => Response.json({ error: 'x' }, { status: 400 })],
  ])('reports %s as unavailable', async (_name, respond) => {
    stubFetch(async () => respond())

    await expect(calculate(request)).rejects.toThrow('not available right now')
  })
})
