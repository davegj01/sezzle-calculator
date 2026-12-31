import type { ApiErrorResponse, CalculateRequest, CalculateResponse } from '../types/calculator'

const CALCULATE_URL = '/api/v1/calculate'
const TIMEOUT_MS = 10_000

const UNREACHABLE_MESSAGE =
  'Could not reach the calculator service. Check your connection and try again.'
const UNAVAILABLE_MESSAGE = 'The calculator service is not available right now. Try again later.'

/** An error whose message can be shown to the user. */
export class CalculatorApiError extends Error {}

/** Asks the backend to perform a calculation, and returns its result. */
export async function calculate(request: CalculateRequest): Promise<number> {
  let response: Response
  try {
    response = await fetch(CALCULATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    // fetch only rejects when no response arrives. HTTP errors do not reject.
    throw new CalculatorApiError(UNREACHABLE_MESSAGE)
  }

  // A proxy in front of a stopped backend answers with a body that is not JSON.
  const body: unknown = await response.json().catch(() => null)

  if (response.ok && isCalculateResponse(body)) {
    return body.result
  }
  if (!response.ok && isApiErrorResponse(body)) {
    throw new CalculatorApiError(body.error.message)
  }
  throw new CalculatorApiError(UNAVAILABLE_MESSAGE)
}

// TypeScript types do not exist at runtime, so the shape of a response has to
// be checked before trusting it.

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCalculateResponse(body: unknown): body is CalculateResponse {
  return isObject(body) && typeof body.result === 'number'
}

function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  return isObject(body) && isObject(body.error) && typeof body.error.message === 'string'
}
