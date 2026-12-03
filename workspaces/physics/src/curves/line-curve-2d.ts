import type { ReadonlySimpleVector2 } from "@g43/types";
import { Curve2D } from "./curve-2d.ts";

/**
 * Polyline: straight segments between consecutive points.
 *
 * {@link getPointAt} is parametrized by the travelled distance (`0.5` is in the middle of the total length),
 * {@link getPointAtLinear} by the point index (`0.5` is in the middle point).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const curve = new LineCurve2d([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 10, y: 0 }]);
 * assertEquals(curve.getSize(), 10);
 * assertEquals(curve.getPointAt(0.5), { x: 5, y: 0 });
 * assertEquals(curve.getPointAtLinear(0.5), { x: 4, y: 0 });
 * ```
 */
export class LineCurve2d extends Curve2D {
    /** Cumulative lengths: `cumulative[i]` is the distance from the first point to `points[i]`. */
    private cumulative?: Float64Array;

    /** Returns the cumulative. */
    private getCumulative(): Float64Array {
        if (this.cumulative) {
            return this.cumulative;
        }
        const points = this.points;
        const cumulative = new Float64Array(points.length);
        for (let i = 1; i < points.length; i++) {
            cumulative[i] = cumulative[i - 1] + this.distance(points[i - 1], points[i]);
        }
        this.cumulative = cumulative;

        return cumulative;
    }

    /** Total length of the polyline (cached). */
    public getSize(): number {
        if (this.points.length < 2) {
            return 0;
        }
        const cumulative = this.getCumulative();

        return cumulative[cumulative.length - 1];
    }

    /** Exact total length (no sampling needed for polylines). */
    public override getCurveLength(): number {
        return this.getSize();
    }

    /**
     * Returns the point at `value` of the total length (`O(log n)`, segment lengths are cached).
     *
     * @param value - Ratio of the total length (`0..1`).
     * @throws Error when `value` is outside of `0..1`.
     */
    public getPointAt(value: number): ReadonlySimpleVector2 {
        if (value < 0 || value > 1) {
            throw new Error("Value must be between 1 and 0");
        }
        const points = this.points;
        if (value === 0) {
            return points[0];
        }
        if (value === 1) {
            return points[points.length - 1];
        }

        const cumulative = this.getCumulative();
        const target = value * cumulative[cumulative.length - 1];

        // first index whose cumulative length is >= target
        let low = 1;
        let high = cumulative.length - 1;
        while (low < high) {
            const middle = (low + high) >>> 1;
            if (cumulative[middle] < target) {
                low = middle + 1;
            } else {
                high = middle;
            }
        }
        if (cumulative[low] === target) {
            return points[low];
        }

        const segmentLength = cumulative[low] - cumulative[low - 1];

        return this.lerp(points[low - 1], points[low], (target - cumulative[low - 1]) / segmentLength);
    }

    /** Same as {@link getPointAt}, which is already parametrized by length. */
    public override getPointAtArc(value: number): ReadonlySimpleVector2 {
        return this.getPointAt(value);
    }

    /**
     * Returns the point at `value` where every segment takes the same share regardless of its length.
     *
     * @param value - `0..1`; `i / (n - 1)` is exactly `points[i]`.
     * @throws Error when `value` is outside of `0..1`.
     */
    public getPointAtLinear(value: number): ReadonlySimpleVector2 {
        if (value < 0 || value > 1) {
            throw new Error("Value must be between 1 and 0");
        }
        const points = this.points;
        if (value === 1 || points.length === 1) {
            return points[points.length - 1];
        }

        const position = (points.length - 1) * value;
        const index = Math.floor(position);
        const ratio = position - index;
        if (ratio === 0) {
            return points[index];
        }

        return this.lerp(points[index], points[index + 1], ratio);
    }
}
