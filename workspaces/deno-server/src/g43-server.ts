import type { G43ServerRoute, G43ServerRouteHandler, G43ServerRouteHandlerParams } from "./g43-server-route.ts";

/** Routing configuration of {@link createRequestHandler}. */
export interface CreateRequestHandlerParams {
    /** Routes tested in order; the first route whose `pattern` matches the request URL handles it. */
    readonly routes: readonly G43ServerRoute[];
    /** Converts errors (thrown synchronously or rejected) into a response. Defaults to a JSON `500` response. */
    readonly errorHandler?: (error: any, params: G43ServerRouteHandlerParams) => Response | Promise<Response>;
    /** Handles requests not matched by any route. */
    readonly defaultHandler: G43ServerRouteHandler;
}

/** Configuration of {@link createServer}. */
export interface CreateServerParams extends CreateRequestHandlerParams {
    /** Port to listen on (Deno's default when omitted). */
    readonly port?: number;
}

/**
 * Creates a request handler that dispatches requests to the first matching route.
 *
 * Errors of async handlers are caught as well (previously only synchronous errors reached the `errorHandler`).
 *
 * @param params - Routes and fallback handlers.
 * @returns A handler usable with `Deno.serve`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const handler = createRequestHandler({
 *     routes: [{ pattern: new URLPattern({ pathname: "/hello" }), handler: () => new Response("hi") }],
 *     defaultHandler: () => new Response("not found", { status: 404 }),
 * });
 *
 * assertEquals(await (await handler(new Request("http://localhost/hello"))).text(), "hi");
 * assertEquals((await handler(new Request("http://localhost/other"))).status, 404);
 * ```
 */
export function createRequestHandler(
    { routes, defaultHandler, errorHandler }: CreateRequestHandlerParams,
): (request: Request) => Promise<Response> {
    return async (request: Request): Promise<Response> => {
        const params: G43ServerRouteHandlerParams = {
            url: new URL(request.url),
            request,
        };
        try {
            for (const { pattern, handler } of routes) {
                if (pattern.test(request.url)) {
                    return await handler(params);
                }
            }

            return await defaultHandler(params);
        } catch (error: any) {
            if (errorHandler) {
                return errorHandler(error, params);
            }

            return Response.json({ success: false, error: String(error?.message ?? error) }, { status: 500 });
        }
    };
}

/**
 * Starts an HTTP server dispatching requests with {@link createRequestHandler}.
 *
 * @param params - Port, routes and fallback handlers.
 * @returns The running server (use `server.shutdown()` to stop it).
 */
export function createServer({ port, ...handlerParams }: CreateServerParams): Deno.HttpServer {
    return Deno.serve({ port }, createRequestHandler(handlerParams));
}
