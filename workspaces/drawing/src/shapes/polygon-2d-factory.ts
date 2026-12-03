import { Vector2 } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { AdvancedPolygon2d } from "./advanced-polygon-2d.ts";
import type { Polygon2d } from "./polygon-2d.ts";

/** Transformation flags of {@link Polygon2dFactory}. */
export interface Polygon2dFactoryParams {
    /** Scale the points (uniformly, keeping the aspect ratio) into `0..1`, or `-1..1` when also centered. */
    normalized?: boolean;
    /** Move the points so their average is at the origin. */
    centered?: boolean;
}

/**
 * Builds polygons from points, optionally centering and/or normalizing them.
 *
 * The flags are always applied to the original points, so they can be toggled freely.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const square = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }];
 * const factory = new Polygon2dFactory(square, { centered: true });
 * assertEquals(factory.getAdvancedPolygon2d().points[0], { x: -2, y: -2 });
 *
 * factory.setNormalized(true);
 * assertEquals(factory.getAdvancedPolygon2d().points[0], { x: -1, y: -1 });
 *
 * factory.setCentered(false);
 * assertEquals(factory.getAdvancedPolygon2d().points[2], { x: 1, y: 1 });
 * ```
 */
export class Polygon2dFactory {
    private normalized: boolean;
    private centered: boolean;
    private sourcePoints!: readonly ReadonlySimpleVector2[];
    private points!: readonly ReadonlySimpleVector2[];

    /**
     * Creates a new {@link Polygon2dFactory}.
     *
     * @param points - Source points.
     * @param params - Transformation flags.
     */
    public constructor(
        points: readonly ReadonlySimpleVector2[],
        params: Polygon2dFactoryParams = {},
    ) {
        this.normalized = !!params.normalized;
        this.centered = !!params.centered;

        this.setPoints(points);
    }

    /**
     * - `centered` only: points are moved so their average is at the origin,
     * - `normalized` only: points are moved and uniformly scaled into `0..1`,
     * - both: points are centered and uniformly scaled into `-1..1`.
     */
    private static transformPoints(
        points: readonly ReadonlySimpleVector2[],
        centered: boolean,
        normalized: boolean,
    ): readonly ReadonlySimpleVector2[] {
        if (points.length === 0 || (!centered && !normalized)) {
            return points;
        }

        if (centered) {
            const center = Vector2.center(points);
            let maxDistance = 0;
            if (normalized) {
                for (const point of points) {
                    maxDistance = Math.max(maxDistance, Math.abs(point.x - center.x), Math.abs(point.y - center.y));
                }
            }
            const scale = maxDistance > 0 ? 1 / maxDistance : 1;

            return points.map((p) => ({
                x: (p.x - center.x) * scale,
                y: (p.y - center.y) * scale,
            }));
        }

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const point of points) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }
        const extent = Math.max(maxX - minX, maxY - minY);
        const scale = extent > 0 ? 1 / extent : 1;

        return points.map((p) => ({
            x: (p.x - minX) * scale,
            y: (p.y - minY) * scale,
        }));
    }

    /**
     * Sets whether the points are moved so that their center is at the origin.
     *
     * @param centered - New `centered` flag.
     * @returns This factory.
     */
    public setCentered(centered: boolean): this {
        this.centered = centered;

        return this.setPoints(this.sourcePoints);
    }

    /**
     * Sets whether the points are scaled into the `0..1` range.
     *
     * @param normalized - New `normalized` flag.
     * @returns This factory.
     */
    public setNormalized(normalized: boolean): this {
        this.normalized = normalized;

        return this.setPoints(this.sourcePoints);
    }

    /**
     * Replaces the source points (the current flags are applied).
     *
     * @param points - New source points.
     * @returns This factory.
     */
    public setPoints(points: readonly ReadonlySimpleVector2[]): this {
        this.sourcePoints = points;
        // the flags used to be passed in the wrong order
        this.points = Polygon2dFactory.transformPoints(points, this.centered, this.normalized);

        return this;
    }

    /**
     * Returns polygon with default styles.
     *
     * @returns Polygon with default styles.
     */
    public getPolygon2d(): Polygon2d {
        return this.getAdvancedPolygon2d();
    }

    /**
     * Returns new polygon of the transformed points.
     *
     * @returns New polygon of the transformed points.
     */
    public getAdvancedPolygon2d(): AdvancedPolygon2d {
        return new AdvancedPolygon2d(this.points);
    }
}
