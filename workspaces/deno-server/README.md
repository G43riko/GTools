[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/deno-server)](https://jsr.io/@g43/deno-server)
[![JSR Score](https://jsr.io/badges/@g43/deno-server/score)](https://jsr.io/@g43/deno-server)

# @g43/deno-server

A minimal router and response helpers for `Deno.serve`.

## Installation

```bash
deno add jsr:@g43/deno-server
```

## Features

- **`createRequestHandler`**: dispatches requests to the first route whose `URLPattern` matches, with a default handler
  for unmatched requests and an optional error handler.
- **`createServer`**: starts `Deno.serve` with such a handler.
- **Response helpers**: `createSuccessResponse`, `createErrorResponse`, `createUnauthorizedResponse` and
  `createRedirectResponse`.

## Usage

```typescript
import { createErrorResponse, createServer, createSuccessResponse } from "@g43/deno-server";

createServer({
    port: 8080,
    routes: [
        {
            pattern: new URLPattern({ pathname: "/hello/:name" }),
            handler: ({ url }) => createSuccessResponse({ path: url.pathname }),
        },
    ],
    defaultHandler: () => new Response("Not found", { status: 404 }),
    errorHandler: (error) => createErrorResponse(String(error)),
});
```

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).
