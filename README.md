# Sezzle Calculator

A full-stack calculator, built as a technical assessment for Sezzle. A React and TypeScript frontend sends calculations to a Go REST API, and the backend is the only place where math is done.

## Features

- Seven operations: addition, subtraction, multiplication, division, exponentiation, square root and percentage.
- Input validation and clear error messages.
- A history of the last 20 calculations, kept until the page is reloaded.
- An on-screen keypad and full keyboard support: `+ - * / ^ %` choose an operation, `P` is power, `R` is square root, `Enter` calculates and `Esc` clears.
- Choosing an operation after a result continues from that result.
- A responsive interface for phones and desktops.

## Getting started

### With Docker

This only needs [Docker](https://docs.docker.com/get-docker/) with Compose. From the project root:

```sh
docker compose up --build
```

Then open <http://localhost:3000>. Press `Ctrl+C` to stop, and run `docker compose down` to remove the containers.

Start both parts with Compose, not one image at a time from Docker Desktop: Compose creates the network that connects them and publishes port 3000.

### Without Docker

You need:

- [Go](https://go.dev/dl/) 1.27.5 or later
- [Node.js](https://nodejs.org/) 24 or later, with npm

Start the backend, which listens on port 8080:

```sh
cd backend
go run ./cmd/api
```

In a second terminal, start the frontend:

```sh
cd frontend
npm ci
npm run dev
```

Then open <http://localhost:5173>.

The `PORT` environment variable changes the backend port. If you change it, update the proxy address in `frontend/vite.config.ts` to match.

## Calculation engine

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

## REST API

### `POST /api/v1/calculate`

The request must have the header `Content-Type: application/json`. For example, in a Unix shell or Git Bash:

```sh
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "add", "operands": [10, 20]}'
```

With Docker, use port 3000 instead of 8080.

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

Backend:

```sh
cd backend
go test ./...
```

Frontend:

```sh
cd frontend
npm test
```

`npm run build` checks the types and creates a production build in `frontend/dist`.

### Coverage report

| Part | Statements covered |
|---|---|
| Calculation engine (`internal/calculator`) | 100% |
| HTTP API (`internal/handler`) | 96.6% |
| Server startup (`cmd/api`) | 0%, no automated tests |
| Frontend | 95.2% |

To generate the backend report and open it in a browser:

```sh
cd backend
go test "-coverprofile=coverage.out" ./...
go tool cover "-html=coverage.out"
```

To generate the frontend report, which is saved in `frontend/coverage/index.html`:

```sh
cd frontend
npm run test:coverage
```

## Project structure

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
│   ├── src/
│   │   ├── components/        # Presentation only
│   │   ├── hooks/             # Calculator state, keypad and keyboard input
│   │   ├── services/          # API communication
│   │   ├── types/             # API and state types
│   │   └── utils/             # Validation, formatting and operation labels
│   ├── tests/
│   ├── Dockerfile
│   ├── nginx.conf             # Static files and API proxy in Docker
│   └── vite.config.ts         # Build, development proxy and test settings
├── compose.yaml               # Runs both parts with Docker
├── CLAUDE.md                  # Guidelines for the AI assistant, generated with AI
├── PROMPTS.md                 # AI prompts used
└── README.md
```

## Architecture

```text
React frontend  -- HTTP/JSON -->  HTTP handlers  -->  Calculation engine
```

- **Backend:** `cmd/api` starts the server, `internal/handler` validates requests and builds responses, and `internal/calculator` does the math. It uses only the Go standard library.
- **Frontend:** React, TypeScript, Vite and Tailwind CSS, tested with Vitest and React Testing Library. The `useCalculator` hook holds the state, `useCalculatorInput` connects the keypad and keyboard, a service calls the API, and the components only display what they receive.
- **Connection:** the frontend calls `/api` on its own address. In development, Vite forwards those requests to the backend, so the backend needs no CORS configuration.

### Docker

`compose.yaml` runs one container for each part:

- **Frontend:** nginx serves the production build on port 3000 and forwards `/api` to the backend, as Vite does in development.
- **Backend:** the compiled API, running as a non-root user. It is only reachable through nginx.

## Design decisions and assumptions

- **The engine is independent of HTTP and JSON**, so it can be tested on its own and reused by any transport.
- **`400` or `422`:** `400` means the request is wrong (bad JSON, unknown operation). `422` means the request is valid but has no valid mathematical result.
- **Invalid input is never guessed at**: unknown fields and `null` operands are rejected.
- **Validation is split.** The frontend checks that each field contains a number. Mathematical rules, such as division by zero, exist only in the backend, and its error message is shown to the user.
- **Each calculation has one operation.** Longer calculations are done step by step, continuing from the previous result. Full expressions such as `5 + 3 * 2` would need a parser with operator precedence, which is outside the scope of this assignment.
- **Numbers are 64-bit floats**, so some decimal results carry tiny rounding differences: `0.1 + 0.2` gives `0.30000000000000004`. The API returns full precision, and the frontend rounds decimals to 15 significant digits for display.
- **`0^0` is `1`**, following Go's `math.Pow`.
- **Results too small to represent become `0`** rather than an error.
