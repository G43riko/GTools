import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { createRequestHandler, createServer } from "./g43-server.ts";
import {
    createErrorResponse,
    createRedirectResponse,
    createSuccessResponse,
    createUnathorizedResponse,
    createUnauthorizedResponse,
} from "./response-utils.ts";

describe("response-utils", () => {
    it("redirect", async () => {
        const response = createRedirectResponse("/login", new Headers({ "x-test": "1" }));
        expect(response.status).toBe(302);
        expect(response.headers.get("location")).toBe("/login");
        expect(response.headers.get("x-test")).toBe("1");
        expect(await response.json()).toBe(null);
    });

    it("error, unauthorized and success", async () => {
        const error = createErrorResponse("boom");
        expect(error.status).toBe(500);
        expect(await error.json()).toEqual({ error: "boom" });

        const unauthorized = createUnauthorizedResponse();
        expect(unauthorized.status).toBe(401);
        expect(await unauthorized.json()).toEqual({ error: "Unauthorized" });
        expect(createUnathorizedResponse).toBe(createUnauthorizedResponse);

        const success = createSuccessResponse({ id: 1, name: "a", ok: true });
        expect(success.status).toBe(200);
        expect(await success.json()).toEqual({ success: true, id: 1, name: "a", ok: true });
    });
});

describe("createRequestHandler", () => {
    const routes = [
        {
            pattern: new URLPattern({ pathname: "/sync-error" }),
            handler: () => {
                throw new Error("sync");
            },
        },
        {
            pattern: new URLPattern({ pathname: "/async-error" }),
            handler: () => Promise.reject(new Error("async")),
        },
        {
            pattern: new URLPattern({ pathname: "/items/:id" }),
            handler: ({ url }: { url: URL }) => Response.json({ path: url.pathname }),
        },
    ];
    const defaultHandler = () => new Response("fallback", { status: 404 });

    it("dispatches to the first matching route", async () => {
        const handler = createRequestHandler({ routes, defaultHandler });
        expect(await (await handler(new Request("http://localhost/items/5"))).json()).toEqual({ path: "/items/5" });
        expect((await handler(new Request("http://localhost/unknown"))).status).toBe(404);
    });

    it("converts sync and async errors into a 500 response", async () => {
        const handler = createRequestHandler({ routes, defaultHandler });
        const paths = ["sync-error", "async-error"];
        const responses = await Promise.all(paths.map((path) => handler(new Request(`http://localhost/${path}`))));
        expect(responses.map((response) => response.status)).toEqual([500, 500]);
        expect(await Promise.all(responses.map((response) => response.json()))).toEqual([
            { success: false, error: "sync" },
            { success: false, error: "async" },
        ]);
    });

    it("uses a custom error handler", async () => {
        const handler = createRequestHandler({
            routes,
            defaultHandler,
            errorHandler: (error, { url }) => new Response(`${url.pathname}:${error.message}`, { status: 418 }),
        });
        const response = await handler(new Request("http://localhost/async-error"));
        expect(response.status).toBe(418);
        expect(await response.text()).toBe("/async-error:async");
    });
});

describe("createServer", () => {
    it("serves requests", async () => {
        const server = createServer({ port: 0, routes: [], defaultHandler: () => new Response("ok") });
        try {
            const response = await fetch(`http://localhost:${(server.addr as Deno.NetAddr).port}/`);
            expect(await response.text()).toBe("ok");
        } finally {
            await server.shutdown();
        }
    });
});
