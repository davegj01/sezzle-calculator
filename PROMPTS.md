# AI Prompts

Meaningful prompts used while building this project with Claude Code, in the order they were used.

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

## 2. HTTP API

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
