# `@g43/deno-server` API index

> Snapshot of every public export, generated from `deno doc workspaces/deno-server/src/index.ts`. Run that command for
> the live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/deno-server/AGENTS.md`](../../workspaces/deno-server/AGENTS.md).

## [`g43-server-route.ts`](../../workspaces/deno-server/src/g43-server-route.ts)

- `type G43ServerRouteHandler = (params: G43ServerRouteHandlerParams) => Response | Promise<Response>`: Handles a single
  request.

### `interface G43ServerRouteHandlerParams`

Parameters passed to every `G43ServerRouteHandler`.

- **Properties**: `url: URL`, `request: Request`

### `interface G43ServerRoute`

A route of the server.

- **Properties**: `pattern: URLPattern`, `handler: G43ServerRouteHandler`

## [`g43-server.ts`](../../workspaces/deno-server/src/g43-server.ts)

- `createRequestHandler({routes, defaultHandler, errorHandler}: CreateRequestHandlerParams): (request: Request) => Promise<Response>`:
  Creates a request handler that dispatches requests to the first matching route.
- `createServer({port, ...handlerParams}: CreateServerParams): Deno.HttpServer`: Starts an HTTP server dispatching
  requests with `createRequestHandler`.

### `interface CreateRequestHandlerParams`

Routing configuration of `createRequestHandler`.

- **Properties**: `routes: readonly G43ServerRoute[]`,
  `errorHandler?: (error: any, params: G43ServerRouteHandlerParams) => Response | Promise<Response>`,
  `defaultHandler: G43ServerRouteHandler`

### `interface CreateServerParams extends CreateRequestHandlerParams`

Configuration of `createServer`.

- **Properties**: `port?: number`

## [`response-utils.ts`](../../workspaces/deno-server/src/response-utils.ts)

- `createRedirectResponse(url: string, headers: Headers, body: unknown): Response`: Creates a HTTP redirect response
  with the specified URL.
- `createErrorResponse(error: string): Response`: Creates a HTTP error response with a 500 status code.
- `createUnauthorizedResponse(error: string): Response`: Creates a HTTP unauthorized response with a 401 status code.
- `createUnathorizedResponse(error: string): Response` (**deprecated**)
- `createSuccessResponse(body: Record<string, string | number | boolean>): Response`: Creates a HTTP success response
  with a `200` status code.
