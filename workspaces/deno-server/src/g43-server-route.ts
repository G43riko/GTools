/** Parameters passed to every {@link G43ServerRouteHandler}. */
export interface G43ServerRouteHandlerParams {
    /** Parsed request URL. */
    readonly url: URL;
    /** The original request. */
    readonly request: Request;
}

/** Handles a single request. */
export type G43ServerRouteHandler = (params: G43ServerRouteHandlerParams) => Response | Promise<Response>;

/** A route of the server. */
export interface G43ServerRoute {
    /** Pattern tested against the full request URL. */
    readonly pattern: URLPattern;
    /** Handler of matched requests. */
    readonly handler: G43ServerRouteHandler;
}
