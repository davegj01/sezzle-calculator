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
