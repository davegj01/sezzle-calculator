# Sezzle Calculator

A full-stack calculator, built as a technical assessment for Sezzle. The goal is a React and TypeScript frontend that sends calculations to a Go REST API, with the backend as the only place where math is done.

## Status

The project is being built in stages. **Only the calculation engine exists today: there is no server or user interface to run yet.**

| Part | Status |
|---|---|
| Calculation engine (Go), with unit tests | Implemented |
| REST API | Planned |
| React frontend | Planned |
| Dockerfiles | Written, but they cannot build until the API and frontend exist |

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
│   ├── internal/calculator/   # Calculation engine and tests
│   ├── Dockerfile
│   └── go.mod
├── frontend/
│   ├── .dockerignore
│   └── Dockerfile
├── CLAUDE.md                  # Project guidelines for AI-assisted development
├── PROMPTS.md                 # AI prompts used
└── README.md
```

## Planned architecture

```text
React frontend  -- HTTP/JSON -->  HTTP handlers  -->  Calculation engine
   (planned)                        (planned)           (implemented)
```

- **Backend:** `cmd/api` will start the server, `internal/handler` will process HTTP requests and `internal/model` will define the request and response types. It will use only the Go standard library.
- **Frontend:** React, TypeScript, Vite and Tailwind CSS, tested with Vitest and React Testing Library. API calls will live in a service layer, separate from the components.

### Planned API

`POST /api/v1/calculate`

```json
{ "operation": "add", "operands": [10, 20] }
```

Success:

```json
{ "result": 30 }
```

Error:

```json
{
  "error": {
    "code": "DIVISION_BY_ZERO",
    "message": "Division by zero is not allowed."
  }
}
```

### Docker

The backend image will compile the API and run it as a non-root user on port 8080. The frontend image will build the static files and serve them with nginx on port 80. How the frontend reaches the API will be decided when both exist.

## Design decisions and assumptions

- **The engine is independent of HTTP and JSON**, so it can be tested on its own and reused by any transport.
- **Numbers are 64-bit floats**, so some decimal results carry tiny rounding differences: `0.1 + 0.2` gives `0.30000000000000004`. The engine returns full precision.
- **`0^0` is `1`**, following Go's `math.Pow`.
- **Results too small to represent become `0`** rather than an error.
