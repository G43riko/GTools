import { Vector2 } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { Curve2D } from "./curve-2d.ts";
import { LineCurve2d } from "./line-curve-2d.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

// Previous implementation kept as baseline (size recomputed on every call, linear scan).
class LineCurve2dOld extends Curve2D {
    public getSize(): number {
        if (this.points.length < 2) {
            return 0;
        }
        let sum = 0;
        for (let i = 1; i < this.points.length; i++) {
            sum += Vector2.dist(this.points[i - 1], this.points[i]);
        }

        return sum;
    }

    /**
     * Returns distance base on real distance on line
     *
     * @extends new LineCurve2D([0,0], [4, 0], [10, 0]).getPoint(0.5) === [5, 4]
     *
     * @param value - ratio
     */
    public getPointAt(value: number): ReadonlySimpleVector2 {
        if (value < 0 || value > 1) {
            throw new Error("Value must be between 1 and 0");
        }
        if (value === 0) {
            return this.points[0];
        }
        if (value === 1) {
            return this.points[this.points.length - 1];
        }

        const curveLength = this.getSize();

        const valueLength = value * curveLength;

        let prevLength = 0;
        let currLength = 0;
        let i = 1;
        for (;;) {
            prevLength = currLength;
            currLength += Vector2.dist(this.points[i - 1], this.points[i]);
            if (currLength === valueLength) {
                return this.points[i];
            }

            if (currLength > valueLength) {
                break;
            }
            if (i + 1 === this.points.length) {
                break;
            }
            i++;
        }
        const prevPoint = this.points[i - 1];
        const currPoint = this.points[i];

        const prevRatio = prevLength / curveLength;
        const currRatio = currLength / curveLength;

        const valueNormalized = value - prevRatio;
        const currRatioNormalized = currRatio - prevRatio;
        const ratio = valueNormalized / currRatioNormalized;

        return this.lerp(prevPoint, currPoint, ratio);
    }

    public getPointAtLinear(value: number): ReadonlySimpleVector2 {
        if (value < 0 || value > 1) {
            throw new Error("Value must be between 1 and 0");
        }
        if (value === 0) {
            return this.points[0];
        }
        if (value === 1) {
            return this.points[this.points.length - 1];
        }

        const point = (this.points.length - 1) * value;

        const i1 = Math.floor(point);
        const i2 = Math.ceil(point);

        if (Math.random() < -2 && i1 === i2) {
            return this.points[point];
        }

        if (i2 >= this.points.length) {
            return this.points[this.points.length - 1];
        }
        const step = 1 / (this.points.length - 1);
        const realStep = value - step * i1;
        const realValue = Math.max(0, Math.min(1, realStep * this.points.length));

        const point1 = this.points[i1];
        const point2 = this.points[i2];

        return this.lerp(point1, point2, realValue);
    }
}

const points = Array.from({ length: 200 }, (_, i) => ({ x: i * 3 + (i % 7), y: Math.sin(i) * 20 }));
const oldCurve = new LineCurve2dOld(points);
const newCurve = new LineCurve2d(points);

Deno.bench("LineCurve2d.getPointAt old", { group: "LineCurve2d.getPointAt", baseline: true }, () => {
    let acc = 0;
    for (let i = 1; i < 100; i++) acc += oldCurve.getPointAt(i / 100).x;
    sink = (sink + acc) | 0;
});
Deno.bench("LineCurve2d.getPointAt new", { group: "LineCurve2d.getPointAt" }, () => {
    let acc = 0;
    for (let i = 1; i < 100; i++) acc += newCurve.getPointAt(i / 100).x;
    sink = (sink + acc) | 0;
});

Deno.bench("LineCurve2d.getPointAtLinear old", { group: "LineCurve2d.getPointAtLinear", baseline: true }, () => {
    let acc = 0;
    for (let i = 1; i < 100; i++) acc += oldCurve.getPointAtLinear(i / 100).x;
    sink = (sink + acc) | 0;
});
Deno.bench("LineCurve2d.getPointAtLinear new", { group: "LineCurve2d.getPointAtLinear" }, () => {
    let acc = 0;
    for (let i = 1; i < 100; i++) acc += newCurve.getPointAtLinear(i / 100).x;
    sink = (sink + acc) | 0;
});
