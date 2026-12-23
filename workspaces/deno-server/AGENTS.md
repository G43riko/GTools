# AGENTS.md: @g43/deno-server

Small router over `Deno.serve`. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/deno-server.md),
[request flow](../../documentation/data-flows.md#http-request-deno-server).

- `createServer({ routes, defaultHandler, errorHandler, port })` starts a server; `createRequestHandler` creates only
  the function, which is what tests use.
- `createSuccessResponse` (200), `createErrorResponse` (500), `createRedirectResponse` (302),
  `createUnauthorizedResponse` (401).

## Traps

- The first matching route wins, so order matters.
- The HTTP method is not checked and `URLPattern` groups are not passed to the handler.
- Without `errorHandler` the client receives the message of the error.
- `createUnathorizedResponse` is a deprecated typo.

## Rules

- Works only in Deno; do not import this package from browser code.
- No dependencies. Page content is created by `@g43/html`; status numbers are in `HttpStatusCodes` of `enums`.
- Tests that open a port need `--allow-net=0.0.0.0,localhost` (`deno task test` has it).
