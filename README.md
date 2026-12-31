# Sezzle Calculator

A full-stack calculator, built as a technical assessment for Sezzle. The goal is a React and TypeScript frontend that sends calculations to a Go REST API, with the backend as the only place where math is done.

## Status

The project is being built in stages. **The backend is working. There is no user interface yet.**

| Part | Status |
|---|---|
| Calculation engine (Go), with unit tests | Implemented |
| REST API (Go), with HTTP tests | Implemented |
| React frontend | Planned |
| Backend Dockerfile | Written, but the image has not been built or tested yet |
| Frontend Dockerfile | Written, but it cannot build until the frontend exists |

## Implemented: calculation engine

The `backend/internal/calculator` package has one entry point:

```go
func Calculate(op Operation, operands []float64) (float64, error)
```

| Operation | Identifier | Operands | Result |
|---|---|---|---|
| Addition | `add` | `a, b` | `a + b` |
| Subtraction | `subtract` | `a, b` | `a - b` |
| Multiplication | `multiply` | `a, b` | `a * b` |
| Division | `divide` | `a, b` | `a / b` |
| Exponentiation | `power` | `a, b` | `a` to the power of `b` |
| Square root | `sqrt` | `a` | square root of `a` |
| Percentage | `percentage` | `a, b` | `a` percent of `b`: `(a / 100) * b` |

It returns an error for:

- unsupported operations and incorrect operand counts
- NaN or infinite operands
- division by zero
- square roots of negative numbers
- results that are undefined for real numbers, such as `(-8)^0.5`
- results too large to represent

A successful result is always a finite number.

## Implemented: REST API

### Running the server

```sh
cd backend
go run ./cmd/api
```

The server listens on port 8080. Set the `PORT` environment variable to change it.

### `POST /api/v1/calculate`

The request must have the header `Content-Type: application/json`. For example, in a Unix shell or Git Bash:

```sh
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "add", "operands": [10, 20]}'
```

Success (`200`):

```json
{ "result": 30 }
```

Every error has the same structure:

```json
{
  "error": {
    "code": "DIVISION_BY_ZERO",
    "message": "Division by zero is not allowed."
  }
}
```

| Status | Code | Cause |
|---|---|---|
| 400 | `INVALID_JSON` | The body is empty or is not valid JSON |
| 400 | `INVALID_REQUEST` | A field is missing, unknown or has the wrong type |
| 400 | `UNSUPPORTED_OPERATION` | The operation does not exist |
| 400 | `INVALID_OPERAND_COUNT` | Too few or too many operands |
| 404 | `NOT_FOUND` | Unknown path |
| 405 | `METHOD_NOT_ALLOWED` | A method other than `POST` |
| 413 | `REQUEST_TOO_LARGE` | The body is larger than 4 KiB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | The content type is not `application/json` |
| 422 | `DIVISION_BY_ZERO` | Division by zero |
| 422 | `NEGATIVE_SQUARE_ROOT` | Square root of a negative number |
| 422 | `UNDEFINED_RESULT` | No real result, such as `(-8)^0.5` |
| 422 | `RESULT_OVERFLOW` | The result is too large to represent |

## Running the tests

You need [Go](https://go.dev/dl/) 1.27.5 or later. There are no other dependencies.

```sh
cd backend
go test ./...
go test -cover ./...
```

## Project structure

What exists today:

```text
sezzle-calculator/
├── backend/
│   ├── cmd/api/               # Server entry point
│   ├── internal/
│   │   ├── calculator/        # Calculation engine and tests
│   │   └── handler/           # HTTP handlers and tests
│   ├── Dockerfile
│   └── go.mod
├── frontend/
│   ├── .dockerignore
│   └── Dockerfile
├── CLAUDE.md                  # Project guidelines for AI-assisted development
├── PROMPTS.md                 # AI prompts used
└── README.md
```

## Architecture

```text
React frontend  -- HTTP/JSON -->  HTTP handlers  -->  Calculation engine
   (planned)                      (implemented)         (implemented)
```

- **Backend:** `cmd/api` starts the server, `internal/handler` validates requests and builds responses, and `internal/calculator` does the math. It uses only the Go standard library.
- **Frontend:** React, TypeScript, Vite and Tailwind CSS, tested with Vitest and React Testing Library. API calls will live in a service layer, separate from the components.

### Docker

The backend image compiles the API and runs it as a non-root user on port 8080. The frontend image will build the static files and serve them with nginx on port 80. How the frontend reaches the API will be decided when both exist.

## Design decisions and assumptions

- **The engine is independent of HTTP and JSON**, so it can be tested on its own and reused by any transport.
- **`400` or `422`:** `400` means the request is wrong (bad JSON, unknown operation). `422` means the request is valid but has no valid mathematical result.
- **Invalid input is never guessed at**: unknown fields and `null` operands are rejected.
- **Numbers are 64-bit floats**, so some decimal results carry tiny rounding differences: `0.1 + 0.2` gives `0.30000000000000004`. The engine returns full precision.
- **`0^0` is `1`**, following Go's `math.Pow`.
- **Results too small to represent become `0`** rather than an error.
