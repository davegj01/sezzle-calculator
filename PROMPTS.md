# AI Prompts

Meaningful prompts used while building this project with Claude Code, in the order they were used.

 I also used Claude Code for other parts of the project, such as the documentation and the visual design of the calculator.

## 1. Calculator engine

**Outcome:** the `backend/internal/calculator` package and its unit tests.

```markdown
First, review `CLAUDE.md` and inspect the current repository structure and Go module configuration.

Our immediate goal is to build the foundational calculator engine, which will serve as the core of the backend.

For this first task, focus exclusively on:

1. Implementing the calculator business logic for all seven operations defined in `CLAUDE.md`.
2. Handling mathematical edge cases and returning appropriate errors.
3. Writing comprehensive unit tests using Go's standard testing package.
4. Ensuring the implementation follows idiomatic Go practices.

Keep the calculator independent of HTTP, JSON, and transport-related concerns.

### Important considerations

- Design the implementation so it can be easily integrated into an HTTP API later.
- Consider floating-point edge cases, including NaN, infinity, and undefined mathematical results.
- Avoid unnecessary abstractions and dependencies.
- Use table-driven tests where appropriate.

### Working approach

Before writing code, briefly explain your proposed implementation and any relevant Go concepts.

Then implement this first stage only.

Do not implement HTTP handlers, API endpoints, server configuration, or frontend code yet.

After implementation:

- Run gofmt.
- Execute go test ./....
- Execute go test -cover ./....
- Report the actual results.
- Explain the implementation and important Go concepts, particularly error handling, structs, methods, and package organization.

Do not proceed to the next development stage without my review.
```

## 2. Documentation and project setup

**Outcome:** `.gitignore`, the first versions of `README.md` and `PROMPTS.md`, and a Dockerfile for each part.

```markdown
Review the current repository structure.

The calculator business logic has already been implemented under `backend/internal/calculator/`, and its tests are passing.

1. Edit an initial root-level `README.md` describing the project, its current status, and the planned architecture. Clearly distinguish implemented functionality from planned functionality.
2. Do not create empty directories or placeholder source files.
3. Add A DockerFile for both, Backend And FrontEnd

Explain each change and why it is needed.

Finally, run the relevant checks and report the actual results. Do not proceed with HTTP implementation yet.
```

## 3. HTTP API

**Outcome:** the `backend/cmd/api` server, the `backend/internal/handler` package and its HTTP tests.

```markdown
The calculator engine is implemented and its unit tests are passing. Now let's build the HTTP API on top of it.

First, inspect `CLAUDE.md`, the current repository structure, and the existing calculator implementation. Reuse the existing business logic without duplicating or rewriting it.

### Goal

Build a functional REST API using Go's standard `net/http` package.

### Requirements

1. Create `backend/cmd/api/main.go` as the application entry point.
2. Create `backend/internal/handler/` for HTTP handlers.
3. Implement `POST /api/v1/calculate`.
4. Accept JSON requests using the existing calculator operations and operand conventions.
5. Return JSON responses with the calculation result.
6. Validate malformed JSON, missing or invalid fields, unsupported operations, incorrect operand counts, and invalid mathematical operations.
7. Return appropriate HTTP status codes and consistent JSON error responses.
8. Handle unsupported HTTP methods and content types.
9. Configure the HTTP server with sensible timeouts.
10. Read the server port from an environment variable, defaulting to `8080`.
11. Add automated HTTP tests using Go's `net/http/httptest` package.

### Architecture

Keep responsibilities separated:

- `internal/calculator`: mathematical business logic.
- `internal/handler`: HTTP request handling, validation and response serialization.
- `cmd/api`: server initialization and application entry point.

Avoid unnecessary abstractions, frameworks and external dependencies.

### Working approach

Before implementing, explain the proposed HTTP architecture and how requests will flow through the application.

Then implement the API and its tests.

Run:

- `gofmt`
- `go vet ./...`
- `go test ./...`
- `go test -cover ./...`

Test the endpoint with valid requests and representative error cases.

Explain the implementation, particularly how Go's `net/http`, handlers, JSON encoding/decoding and `httptest` work, comparing them with Spring Boot concepts where useful.

Do not implement the frontend yet. Report the files created, tests executed and actual results.
```

## 4. React frontend

**Outcome:** the `frontend` application, its tests and the Vite proxy to the Go API.

```markdown
Let's implement the React + TypeScript frontend and integrate it with the existing Go REST API.

First, inspect the current repository, CLAUDE.md, README.md, PROMPTS.md, and the existing backend implementation.

### Goal

Build a complete, polished, responsive calculator interface that consumes the existing backend API.

### Requirements

1. Set up the frontend using React, TypeScript and Vite.
2. Build a clean, modern calculator interface.
3. Support all seven operations currently implemented by the backend.
4. Allow users to enter operands and select operations intuitively.
5. Display calculation results clearly.
6. Display a history of previous calculations.
7. Validate user input before submitting requests.
8. Handle API errors and network failures gracefully.
9. Integrate with the existing `POST /api/v1/calculate` endpoint.
10. Configure a Vite development proxy so frontend requests reach the Go backend without requiring CORS changes.
11. Implement unit tests for important frontend logic and components.

### Architecture

Separate API communication, calculator logic, UI components and application state where appropriate.

Avoid unnecessary state management libraries and dependencies.

Do not duplicate mathematical calculations in the frontend. The backend must remain the source of truth for calculation results.

### Working approach

Before implementing, explain the proposed frontend structure and how it will communicate with the Go API.

Implement the frontend, tests and development configuration.

Update README.md with the actual frontend setup and execution instructions.

Add this prompt to PROMPTS.md as the next numbered entry.

Update CLAUDE.md if the actual architecture differs from its current description.

Run the frontend tests and production build. Also verify the integration with the existing backend.

Explain the React and TypeScript concepts used, comparing them with Java and Spring Boot where useful.

Do not modify working backend business logic unless an integration issue requires it.
```

## 5. Visual design and keyboard input

**Outcome:** improved the calculator's visual design, added physical keyboard support, and implemented an on-screen numeric keypad. The original prompts were written in Spanish.

```text
Improve the calculator's visual design to give it a cleaner, more polished appearance, similar to a traditional calculator. It should support entering numbers and operations using either the physical keyboard or an integrated on-screen numeric keypad.
```
