import type { ReadonlySimpleVector2 } from "@g43/types";

/**
 * Spatial index answering "which clients are near this area" queries.
 *
 * Clients are axis-aligned rectangles described by their `position` (minimal corner) and a size.
 */
export interface NearestItem<T extends { position: ReadonlySimpleVector2 }> {
    /**
     * Registers a new client.
     *
     * @param position - Minimal corner of the client.
     * @param size - Size of the client.
     * @returns The client handle used for updates.
     */
    newClient(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T;

    /**
     * Returns clients near the area starting at `position` with the given `size`.
     *
     * Implementations may return a superset of the overlapping clients (e.g. all clients in touched cells).
     */
    findNear(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): readonly T[];

    /** Must be called after the position or size of a client changed. */
    updateClient(client: T): void;
}
