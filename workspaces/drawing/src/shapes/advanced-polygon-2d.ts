import { SimpleVector } from "@g43/math";
import { Color } from "@g43/tools";
import type { ReadonlySimpleVector2, ShadowOptions } from "@g43/types";
import { DrawingObjectType } from "../drawing-object-type.ts";
import type { Polygon2d } from "./polygon-2d.ts";

/**
 * Polygon with fill, stroke and bounding box helpers.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const polygon = new AdvancedPolygon2d([{ x: 1, y: 5 }, { x: 3, y: 2 }, { x: -1, y: 4 }]);
 * assertEquals(polygon.getMin(), { x: -1, y: 2 });
 * assertEquals(polygon.getMax(), { x: 3, y: 5 });
 * ```
 */
export class AdvancedPolygon2d implements Polygon2d {
    /** Discriminator of the object type. */
    public readonly type: typeof DrawingObjectType.POLYGON = DrawingObjectType.POLYGON;
    /** Fill color. */
    public fillColor: Color = Color.WHITE;
    /** Fill opacity (0..1). */
    public fillOpacity = 1;
    /** Stroke color. */
    public strokeColor: Color = Color.BLACK;
    /** Stroke opacity (0..1). */
    public strokeOpacity = 1;
    /** Stroke width. */
    public strokeWidth = 1;
    /** Shadow settings. */
    public shadowOptions?: ShadowOptions;
    /** Vertices. */
    public readonly points: readonly ReadonlySimpleVector2[];

    /**
     * Creates a new {@link AdvancedPolygon2d}.
     *
     * @param points - Polygon vertices.
     */
    public constructor(points: readonly ReadonlySimpleVector2[]) {
        this.points = points;
    }

    /**
     * Returns minimal x and y of all points (`Infinity` for an empty polygon).
     *
     * @returns Minimal x and y of all points (`Infinity` for an empty polygon).
     */
    public getMin(): ReadonlySimpleVector2 {
        let minX = Infinity;
        let minY = Infinity;
        for (const point of this.points) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
        }

        return SimpleVector.createReadonly(minX, minY);
    }

    /**
     * Returns maximal x and y of all points (`-Infinity` for an empty polygon).
     *
     * @returns Maximal x and y of all points (`-Infinity` for an empty polygon).
     */
    public getMax(): ReadonlySimpleVector2 {
        // used to start at `Infinity`, so the result was always `Infinity`
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const point of this.points) {
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }

        return SimpleVector.createReadonly(maxX, maxY);
    }

    /**
     * Returns copy of the polygon including its styles.
     *
     * @returns Copy of the polygon including its styles.
     */
    public clone(): AdvancedPolygon2d {
        const result = new AdvancedPolygon2d([...this.points]);
        result.fillColor = this.fillColor;
        result.fillOpacity = this.fillOpacity;
        result.strokeColor = this.strokeColor;
        result.strokeOpacity = this.strokeOpacity;
        result.strokeWidth = this.strokeWidth;
        result.shadowOptions = this.shadowOptions;

        return result;
    }
}
