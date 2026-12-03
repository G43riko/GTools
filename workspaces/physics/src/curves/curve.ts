/**
 * Base class of parametric curves defined by control points.
 *
 * Two parametrizations are available:
 * - `t` ({@link getPointAt}): the natural parameter of the curve, not proportional to the travelled distance,
 * - `u` ({@link getPointAtArc}): arc-length parameter, `u = 0.5` is in the middle of the curve length.
 *
 * Arc lengths are sampled once and cached (control points are immutable).
 *
 * @typeParam T - Point type.
 */
export abstract class Curve<T> {
    /** Control points of the curve. */
    public readonly points: readonly T[];
    /** Number of control points. */
    public readonly length: number;
    /** Cumulative arc lengths sampled at `t = i / (lengths.length - 1)`. */
    private cachedLengths?: Float64Array;

    /**
     * Creates a new {@link Curve}.
     *
     * @param points - Control points (must not be mutated afterwards).
     */
    public constructor(
        points: readonly T[],
    ) {
        this.points = points;
        this.length = points.length;
    }

    /** Returns the control point at `index`. */
    public getPoint(index: number): T {
        return this.points[index];
    }

    /**
     * Returns the point at the natural curve parameter `t` (`0` start, `1` end).
     */
    public abstract getPointAt(t: number): T;

    /** Euclidean distance of two points, used to measure the curve. */
    protected abstract distance(a: T, b: T): number;

    /**
     * Returns cumulative arc lengths sampled at `divisions + 1` uniformly distributed `t` values.
     *
     * The result is cached; asking for a different number of divisions recomputes it.
     *
     * @param divisions - Number of sampled segments (default `200`).
     */
    public getLengths(divisions = 200): Float64Array {
        if (this.cachedLengths && this.cachedLengths.length === divisions + 1) {
            return this.cachedLengths;
        }

        const lengths = new Float64Array(divisions + 1);
        let previous = this.getPointAt(0);
        let sum = 0;
        for (let i = 1; i <= divisions; i++) {
            const current = this.getPointAt(i / divisions);
            sum += this.distance(previous, current);
            lengths[i] = sum;
            previous = current;
        }
        this.cachedLengths = lengths;

        return lengths;
    }

    /** Returns the (approximated, cached) total length of the curve. */
    public getCurveLength(): number {
        const lengths = this.getLengths();

        return lengths[lengths.length - 1];
    }

    /**
     * Converts the arc-length parameter `u` to the natural parameter `t`.
     *
     * @param u - Ratio of the curve length (`0..1`).
     * @returns The corresponding `t`.
     */
    public getUtoTmapping(u: number): number {
        const lengths = this.getLengths();
        const segments = lengths.length - 1;
        const total = lengths[segments];
        if (u <= 0 || total === 0) {
            return 0;
        }
        if (u >= 1) {
            return 1;
        }
        const target = u * total;

        // binary search for the last sample not longer than the target
        let low = 0;
        let high = segments;
        while (low < high - 1) {
            const middle = (low + high) >>> 1;
            if (lengths[middle] <= target) {
                low = middle;
            } else {
                high = middle;
            }
        }

        const segmentLength = lengths[low + 1] - lengths[low];
        const fraction = segmentLength > 0 ? (target - lengths[low]) / segmentLength : 0;

        return (low + fraction) / segments;
    }

    /**
     * Returns the point at the arc-length parameter `u` (points for equidistant `u` are equidistant on the curve).
     */
    public getPointAtArc(u: number): T {
        return this.getPointAt(this.getUtoTmapping(u));
    }

    /**
     * Returns `divisions + 1` points for uniformly distributed `t` values (including both ends).
     */
    public getPoints(divisions = 5): readonly T[] {
        const result = new Array<T>(divisions + 1);

        for (let i = 0; i <= divisions; i++) {
            result[i] = this.getPointAt(i / divisions);
        }

        return result;
    }

    /**
     * Returns `divisions + 1` points equally spaced along the curve (including both ends).
     */
    public getSpacedPoints(divisions = 5): readonly T[] {
        const result = new Array<T>(divisions + 1);

        for (let i = 0; i <= divisions; i++) {
            result[i] = this.getPointAtArc(i / divisions);
        }

        return result;
    }
}
