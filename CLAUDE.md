# CLAUDE.md

# Sezzle Calculator

## 1. Project Overview

This project is a full-stack calculator application developed as part of a technical assessment for Sezzle.

The application consists of:

- A React frontend built with TypeScript.
- A Go backend exposing a REST API.
- Communication between frontend and backend through HTTP and JSON.

The objective is to demonstrate software engineering fundamentals, clean code, maintainable architecture, proper error handling, testing practices, and technical documentation.

This is an evaluation project, not a production-scale enterprise application.

## 2. Main Objectives

Prioritize the following:

1. Correctness and reliability.
2. Clean, readable, and idiomatic code.
3. Separation of concerns.
4. Maintainable and testable architecture.
5. Appropriate input validation and error handling.
6. Meaningful unit tests.
7. Clear documentation.

Avoid unnecessary complexity, overengineering, and dependencies that do not provide meaningful value.

## 3. Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Vitest
- React Testing Library

### Backend

- Go
- Go standard library (`net/http`)
- Standard JSON encoding and decoding (`encoding/json`)
- Go testing package

Prefer the standard library over third-party frameworks unless there is a clear technical justification.

### Development Tools

- Visual Studio Code
- Git and GitHub
- Claude Code

## 4. Project Structure

Use the following structure:

```
sezzle-calculator/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── tests/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── cmd/
│   │   └── api/
│   │       └── main.go
│   ├── internal/
│   │   ├── calculator/
│   │   └── handler/
│   ├── Dockerfile
│   └── go.mod
│
├── compose.yaml
├── CLAUDE.md
├── README.md
├── PROMPTS.md
└── .gitignore
```

Keep the architecture simple. Only introduce additional packages or layers when they provide a clear benefit.

## 5. Backend Guidelines

### Architecture

Separate responsibilities:

- `cmd/api`: Application entry point and server initialization.
- `internal/calculator`: Mathematical business logic.
- `internal/handler`: HTTP handlers, request processing, and response generation. The request and response structures live here, unexported, because nothing else uses them.

Business logic must not depend on HTTP handlers or transport-specific concerns.

Keep the calculator independently testable.

### API Design

Expose a REST endpoint:

`POST /api/v1/calculate`

Example request:

```json
{
  "operation": "add",
  "operands": [10, 20]
}
```

Example successful response:

```json
{
  "result": 30
}
```

Example error response:

```json
{
  "error": {
    "code": "DIVISION_BY_ZERO",
    "message": "Division by zero is not allowed."
  }
}
```

Use appropriate HTTP status codes and a consistent JSON response structure.

### Supported Operations

Implement:

| Operation | Identifier | Arguments |
|---|---|---|
| Addition | `add` | 2 |
| Subtraction | `subtract` | 2 |
| Multiplication | `multiply` | 2 |
| Division | `divide` | 2 |
| Exponentiation | `power` | 2 |
| Square root | `sqrt` | 1 |
| Percentage | `percentage` | 2 |

Percentage calculation follows:

`(percentage / 100) * value`

### Validation and Edge Cases

Handle at least:

- Missing or malformed JSON.
- Unsupported operations.
- Incorrect operand counts.
- Division by zero.
- Square roots of negative numbers.
- NaN and infinite values.
- Overflow or invalid mathematical results.
- Unsupported HTTP methods.
- Invalid content types.

Never return non-finite floating-point values in JSON responses.

Avoid silently accepting invalid input.

## 6. Go Coding Conventions

Follow idiomatic Go practices:

- Use `gofmt` for formatting.
- Use meaningful package and variable names.
- Prefer short, descriptive names.
- Keep functions focused and small.
- Return errors explicitly.
- Avoid unnecessary interfaces.
- Use interfaces when they provide meaningful abstraction or facilitate testing.
- Avoid global mutable state.
- Keep dependencies minimal.
- Use unexported identifiers unless external package access is required.
- Follow Go naming conventions.

Do not replicate Java patterns unnecessarily. Use Go's native approach to composition, interfaces, and error handling.

## 7. Frontend Guidelines

Build an intuitive, responsive calculator interface.

Requirements:

- Support all implemented mathematical operations.
- Provide clear input fields.
- Display calculation results.
- Validate user input.
- Display understandable error messages.
- Handle API failures gracefully.
- Include a clear/reset action.
- Provide basic mobile responsiveness.

Keep components focused and reusable.

Separate API communication from presentation logic using a dedicated service layer.

Use TypeScript types for API requests and responses.

Avoid using `any` unless there is a compelling reason.

Do not implement mathematical operations directly in the frontend. The backend must remain the source of truth for calculations.

An optional calculation history can be maintained in frontend state without introducing a database.

## 8. Testing Requirements

### Backend

Use Go's standard testing package.

Cover:

- Every supported mathematical operation.
- Invalid operations.
- Incorrect operand counts.
- Division by zero.
- Negative square roots.
- Invalid numerical results.
- HTTP handler success and failure scenarios.

Use table-driven tests where appropriate.

### Frontend

Use Vitest and React Testing Library.

Cover:

- Component rendering.
- User interactions.
- Input validation.
- Successful calculations.
- API errors.
- Loading and result states.

Tests should validate observable behavior rather than implementation details.

Do not fabricate test results or coverage percentages.

## 9. Documentation

Maintain a useful README.md containing:

- Project overview.
- Technology stack.
- Architecture explanation.
- Prerequisites.
- Installation instructions.
- Frontend execution instructions.
- Backend execution instructions.
- API endpoint documentation.
- Request and response examples.
- Testing commands.
- Design decisions and assumptions.

Maintain PROMPTS.md to document meaningful AI prompts used during development.

Do not claim that a prompt was used if it was not actually used.

## 10. Development Workflow

Follow an incremental implementation process.

Before implementing a feature:

1. Understand the existing project structure.
2. Identify the files and components involved.
3. Explain the proposed approach briefly.
4. Implement only the required changes.
5. Run relevant tests.
6. Report the results and any remaining issues.

Do not modify unrelated files.

Do not introduce dependencies without explaining why they are needed.

Do not overwrite existing work without inspecting it first.

Do not claim that code works unless it has been verified through execution or testing.

Keep the project runnable after each major implementation stage.

## 11. AI Collaboration and Learning

The developer has professional experience with Java, Spring Boot, React, TypeScript, REST APIs, and software development practices, but is new to Go.

Therefore:

- Explain relevant Go concepts when introducing them.
- Highlight differences between Go and Java when useful.
- Explain structs, methods, interfaces, pointers, packages, and error handling.
- Avoid generating large amounts of unexplained code.
- Prefer teaching idiomatic Go rather than translating Java patterns literally.
- Explain architectural decisions and their trade-offs.
- Do not assume the developer understands Go-specific syntax.

The developer must understand and be able to explain the submitted implementation during a technical interview.

## 12. Scope and Time Constraints

The assignment is expected to take approximately 2–4 hours.

Prioritize required functionality over optional features.

Do not spend excessive time on:

- Complex authentication.
- Database integration.
- Distributed infrastructure.
- Kubernetes.
- Unnecessary abstractions.
- Excessive UI animations.
- Features outside the assessment requirements.

Docker support is optional and should only be added if the core application is complete.

## 13. Final Quality Checklist

Before considering the project complete, verify:

- [ ] All required operations work.
- [ ] Backend validation is implemented.
- [ ] Frontend validation is implemented.
- [ ] Errors are handled consistently.
- [ ] Frontend and backend communicate correctly.
- [ ] Backend unit tests pass.
- [ ] Frontend unit tests pass.
- [ ] Code is formatted.
- [ ] No unnecessary dependencies exist.
- [ ] README contains setup and API documentation.
- [ ] PROMPTS.md documents actual AI assistance.
- [ ] No secrets, credentials, or unnecessary generated files are committed.
- [ ] The project can be cloned and executed by another developer.

**Final principle:** Prefer simple, correct, maintainable, and well-tested software over unnecessary complexity.