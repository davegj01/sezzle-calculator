/** Operation identifiers accepted by the API. */
export type Operation =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'power'
  | 'sqrt'
  | 'percentage'

/** Body of POST /api/v1/calculate. */
export interface CalculateRequest {
  operation: Operation
  operands: number[]
}

/** Body of a successful response. */
export interface CalculateResponse {
  result: number
}

/** Body of every error response. */
export interface ApiErrorResponse {
  error: {
    code: string
    message: string
  }
}

/** A completed calculation, as shown in the result and the history. */
export interface Calculation {
  id: number
  expression: string
  result: number
}

/** What the result panel is currently showing. */
export type Status =
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'success'; calculation: Calculation }
  | { type: 'error'; message: string }
