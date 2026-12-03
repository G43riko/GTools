import type { ReadonlyMinMax2D, ReadonlySimpleVector2 } from "@g43/types";
import type { NearestItem } from "./nearest-item.ts";

/** Client of {@link NaiveNearestItem}: an axis-aligned rectangle. */
export interface NaiveNearestItemClient {
    /** Minimal corner of the client. */
    position: ReadonlySimpleVector2;
    /** Size of the client. */
    size: ReadonlySimpleVector2;
}

/**
 * Brute-force {@link NearestItem} implementation: every query checks all clients (`O(n)`).
 *
 * Useful as a reference implementation and for small numbers of clients, where it beats
 * spatial structures thanks to zero bookkeeping. Unlike the spatial hash grids it returns
 * exactly the overlapping clients.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const index = new NaiveNearestItem();
 * const a = index.newClient({ x: 0, y: 0 }, { x: 2, y: 2 });
 * index.newClient({ x: 10, y: 10 }, { x: 1, y: 1 });
 *
 * assertEquals(index.findNear({ x: 1, y: 1 }, { x: 1, y: 1 }), [a]);
 * assertEquals(index.findNearest({ x: -5, y: 0 }), a);
 * ```
 */
export class NaiveNearestItem implements NearestItem<NaiveNearestItemClient> {
    /** Optional bounds of the indexed area (kept for API compatibility with the spatial hash grids). */
    public readonly bounds?: ReadonlyMinMax2D;
    /** Optional grid dimensions (kept for API compatibility with the spatial hash grids). */
    public readonly dimensions?: ReadonlySimpleVector2;
    private readonly clients = new Set<NaiveNearestItemClient>();

    /**
     * Creates a new {@link NaiveNearestItem}.
     *
     * @param bounds - Not used by the naive implementation.
     * @param dimensions - Not used by the naive implementation.
     */
    public constructor(bounds?: ReadonlyMinMax2D, dimensions?: ReadonlySimpleVector2) {
        this.bounds = bounds;
        this.dimensions = dimensions;
    }

    /** Number of registered clients. */
    public get length(): number {
        return this.clients.size;
    }

    /** Registers a new client. */
    public newClient(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): NaiveNearestItemClient {
        const client: NaiveNearestItemClient = { position, size };
        this.clients.add(client);

        return client;
    }

    /** Returns clients whose rectangle overlaps (or touches) the queried rectangle. */
    public findNear(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): NaiveNearestItemClient[] {
        const result: NaiveNearestItemClient[] = [];
        const maxX = position.x + size.x;
        const maxY = position.y + size.y;

        for (const client of this.clients) {
            const clientMinX = client.position.x;
            const clientMinY = client.position.y;
            if (
                clientMinX <= maxX &&
                clientMinY <= maxY &&
                clientMinX + client.size.x >= position.x &&
                clientMinY + client.size.y >= position.y
            ) {
                result.push(client);
            }
        }

        return result;
    }

    /**
     * Returns the client whose rectangle is closest to `position`, or `undefined` when there are no clients.
     */
    public findNearest(position: ReadonlySimpleVector2): NaiveNearestItemClient | undefined {
        let nearest: NaiveNearestItemClient | undefined;
        let nearestDistanceSq = Infinity;

        for (const client of this.clients) {
            // Distance from the point to the rectangle (0 when inside).
            const dx = Math.max(client.position.x - position.x, 0, position.x - (client.position.x + client.size.x));
            const dy = Math.max(client.position.y - position.y, 0, position.y - (client.position.y + client.size.y));
            const distanceSq = dx * dx + dy * dy;
            if (distanceSq < nearestDistanceSq) {
                nearestDistanceSq = distanceSq;
                nearest = client;
            }
        }

        return nearest;
    }

    /** No-op: clients are read directly, so changed positions are picked up automatically. */
    public updateClient(_client: NaiveNearestItemClient): void {
        // nothing to update, there is no index
    }

    /** Unregisters a client. */
    public remove(client: NaiveNearestItemClient): void {
        this.clients.delete(client);
    }
}
