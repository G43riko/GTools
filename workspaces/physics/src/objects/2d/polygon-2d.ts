import { Vector2 } from "@g43/math";
import type { MinMax2D, ReadonlySimpleVector2 } from "@g43/types";
import type { MassAble2D } from "./object-2d.ts";

/**
 * @see https://github.com/excaliburjs/Excalibur/blob/main/src/engine/Collision/Colliders/PolygonCollider.ts
 */
/**
 * Represents a 2D polygon shape defined by a collection of points.
 * Used for collision detection and physics calculations.
 */
export class Polygon2d implements MassAble2D {
    private readonly points: readonly ReadonlySimpleVector2[];
    /**
     * Gets the radius of a circle around the {@link centroid} that completely contains the polygon
     * (the largest distance between the centroid and a vertex).
     */
    public get boundingRadius(): number {
        const centroid = this.centroid;
        let maxSq = 0;
        for (const point of this.points) {
            const dx = point.x - centroid.x;
            const dy = point.y - centroid.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > maxSq) {
                maxSq = distSq;
            }
        }

        return Math.sqrt(maxSq);
    }

    /**
     * Gets the center of mass of the polygon (falls back to the average of the vertices for degenerated polygons).
     */
    public get centroid(): ReadonlySimpleVector2 {
        const points = this.points;
        let area2 = 0;
        let cx = 0;
        let cy = 0;
        for (let i = 0; i < points.length; i++) {
            const a = points[i];
            const b = points[i + 1 === points.length ? 0 : i + 1];
            const cross = a.x * b.y - b.x * a.y;
            area2 += cross;
            cx += (a.x + b.x) * cross;
            cy += (a.y + b.y) * cross;
        }

        if (area2 === 0) {
            let sumX = 0;
            let sumY = 0;
            for (const point of points) {
                sumX += point.x;
                sumY += point.y;
            }

            return { x: sumX / points.length, y: sumY / points.length };
        }

        return { x: cx / (3 * area2), y: cy / (3 * area2) };
    }

    /**
     * Get the moment of inertia for an arbitrary polygon
     * @see https://en.wikipedia.org/wiki/List_of_moments_of_inertia
     */
    public get momentOfInertia(): number {
        let numerator = 0;
        let denominator = 0;
        for (let i = 0; i < this.points.length; i++) {
            const iplusone = (i + 1) % this.points.length;
            const crossTerm = Vector2.cross(this.points[iplusone], this.points[i]);

            numerator += crossTerm *
                (Vector2.dot(this.points[i], this.points[i]) +
                    Vector2.dot(this.points[i], this.points[iplusone]) +
                    Vector2.dot(this.points[iplusone], this.points[iplusone]));
            denominator += crossTerm;
        }

        return numerator / denominator;
    }
    /**
     * Creates a new Polygon2d instance
     * @param points An array of 2D vectors defining the polygon's vertices in counter-clockwise order
     */
    public constructor(points: readonly ReadonlySimpleVector2[]) {
        this.points = points;
    }

    /**
     * @see https://stackoverflow.com/questions/16285134/calculating-polygon-area
     * @param mass
     */
    /**
     * Calculates the moment of inertia for the polygon with given mass
     * @param mass The mass of the polygon
     * @returns The moment of inertia value
     */
    public getInertia(mass: number): number {
        return (mass / 6) * this.momentOfInertia;
    }

    /**
     * @see https://stackoverflow.com/questions/16285134/calculating-polygon-area
     */
    /**
     * Gets the total area of the polygon
     * Calculated using the shoelace formula (also known as surveyor's formula)
     */
    public get area(): number {
        const vertices = this.points;
        let total = 0;

        for (let i = 0, l = vertices.length; i < l; i++) {
            const addX = vertices[i].x;
            const addY = vertices[i === vertices.length - 1 ? 0 : i + 1].y;
            const subX = vertices[i === vertices.length - 1 ? 0 : i + 1].x;
            const subY = vertices[i].y;

            total += addX * addY * 0.5;
            total -= subX * subY * 0.5;
        }

        return Math.abs(total);
    }

    /**
     * Determines whether the polygon is convex
     * A polygon is convex if all its interior angles are less than 180 degrees
     * @returns true if the polygon is convex, false otherwise
     */
    public isConvex(): boolean {
        // From SO: https://stackoverflow.com/a/45372025
        if (this.points.length < 3) {
            return false;
        }
        let oldPoint = this.points[this.points.length - 2];
        let newPoint = this.points[this.points.length - 1];
        let direction = Math.atan2(newPoint.y - oldPoint.y, newPoint.x - oldPoint.x);
        let oldDirection = 0;
        let orientation = 0;
        let angleSum = 0;
        for (const [i, point] of this.points.entries()) {
            oldPoint = newPoint;
            oldDirection = direction;
            newPoint = point;
            direction = Math.atan2(newPoint.y - oldPoint.y, newPoint.x - oldPoint.x);
            if (Vector2.equals(oldPoint, newPoint)) {
                return false; // repeat point
            }
            let angle = direction - oldDirection;
            if (angle <= -Math.PI) {
                angle += Math.PI * 2;
            } else if (angle > Math.PI) {
                angle -= Math.PI * 2;
            }
            if (i === 0) {
                if (angle === 0.0) {
                    return false;
                }
                orientation = angle > 0 ? 1 : -1;
            } else if (orientation * angle <= 0) {
                return false;
            }
            angleSum += angle;
        }

        return Math.abs(Math.round(angleSum / (Math.PI * 2))) === 1;
    }

    /**
     * Decomposes a simple (non self-intersecting) polygon into triangles using ear clipping (`O(n²)`).
     *
     * Works for both clockwise and counter-clockwise vertex order.
     *
     * @see https://github.com/excaliburjs/Excalibur/blob/57443406c943ceebc208d120ece978fc46297dc2/src/engine/Collision/Colliders/PolygonCollider.ts#L140
     * @returns `n - 2` triangles (fewer for degenerated input).
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const square = new Polygon2d([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]);
     * assertEquals(square.triangulate().length, 2);
     * ```
     */
    public triangulate(): [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2][] {
        const result: [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2][] = [];
        const points = this.points;
        if (points.length < 3) {
            return result;
        }

        // signed area decides the orientation
        let area2 = 0;
        for (let i = 0; i < points.length; i++) {
            const a = points[i];
            const b = points[(i + 1) % points.length];
            area2 += a.x * b.y - b.x * a.y;
        }
        const orientation = area2 >= 0 ? 1 : -1;
        const cross = (a: ReadonlySimpleVector2, b: ReadonlySimpleVector2, c: ReadonlySimpleVector2) =>
            ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) * orientation;

        const indices = points.map((_, i) => i);
        let guard = indices.length * indices.length;
        while (indices.length > 3 && guard-- > 0) {
            let earFound = false;
            for (let i = 0; i < indices.length; i++) {
                const prev = points[indices[(i + indices.length - 1) % indices.length]];
                const current = points[indices[i]];
                const next = points[indices[(i + 1) % indices.length]];
                if (cross(prev, current, next) <= 0) {
                    continue; // reflex or collinear vertex
                }

                let containsOther = false;
                for (let j = 0; j < indices.length; j++) {
                    const point = points[indices[j]];
                    if (point === prev || point === current || point === next) {
                        continue;
                    }
                    if (
                        cross(prev, current, point) >= 0 && cross(current, next, point) >= 0 &&
                        cross(next, prev, point) >= 0
                    ) {
                        containsOther = true;
                        break;
                    }
                }
                if (containsOther) {
                    continue;
                }

                result.push([prev, current, next]);
                indices.splice(i, 1);
                earFound = true;
                break;
            }

            if (!earFound) {
                // degenerated polygon (e.g. collinear points), drop a vertex to make progress
                indices.splice(0, 1);
            }
        }

        if (indices.length === 3) {
            result.push([points[indices[0]], points[indices[1]], points[indices[2]]]);
        }

        return result;
    }

    /**
     * Gets the perimeter length of the polygon
     * Calculated as the sum of distances between consecutive vertices
     */
    public get circuit(): number {
        let sum = 0;
        for (let i = 1; i < this.points.length; i++) {
            const p1 = this.points[i - 1];
            const p2 = this.points[i];
            sum += Vector2.dist(p1, p2);
        }

        return sum + Vector2.dist(this.points[this.points.length - 1], this.points[0]);
    }

    /**
     * Converts the polygon to its axis-aligned bounding box
     * @returns The minimum and maximum coordinates of the bounding box
     */
    public toMinMax(): MinMax2D {
        return Vector2.createOutlineMinMax(this.points);
    }
}
