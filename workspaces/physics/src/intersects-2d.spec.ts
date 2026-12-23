import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import {
    intersection2dCircleMinMax,
    intersection2dLineLine,
    intersection2dRectCenterRay,
    intersectionCircleCircle,
} from "./intersects-2d.ts";

describe("Intersections2d", () => {
    describe("line-line", () => {
        it("should find intersection point when lines cross", () => {
            /**
             *   X
             *   |
             * X-X-X
             *   |
             *   X
             */
            expect(intersection2dLineLine(5, 0, 5, 10, 0, 5, 10, 5)).toEqual({ x: 5, y: 5 });
        });

        it("should return undefined when lines are parallel", () => {
            /**
             * X-A-X
             * X-B-X
             */
            expect(intersection2dLineLine(0, 0, 5, 0, 0, 1, 5, 1)).toBeUndefined();

            /**
             * XX
             * ||
             * AB
             * ||
             * XX
             */
            expect(intersection2dLineLine(0, 0, 0, 5, 1, 0, 1, 5)).toBeUndefined();
        });

        it("should return undefined when lines don't intersect within their segments", () => {
            // Lines would intersect if extended, but not within their segments
            expect(intersection2dLineLine(0, 0, 5, 5, 10, 0, 15, 5)).toBeUndefined();
        });
    });

    describe("circle-circle", () => {
        it("should find intersection points when circles overlap", () => {
            const result = intersectionCircleCircle(0, 0, 10, 10, 0, 10);

            expect(result).toBeDefined();
            if (result && result.length === 2) {
                // The intersection points should be at (5, ±8.66) approximately
                expect(result[0].x).toBeCloseTo(5);
                expect(Math.abs(result[0].y)).toBeCloseTo(8.66, 2);
                expect(result[1].x).toBeCloseTo(5);
                expect(Math.abs(result[1].y)).toBeCloseTo(8.66, 2);
                // The two y-values should have opposite signs
                expect(result[0].y * result[1].y).toBeLessThan(0);
            }
        });

        it("should return a single point when circles touch", () => {
            const result = intersectionCircleCircle(0, 0, 10, 20, 0, 10);

            expect(result).toEqual([{ x: 10, y: 0 }]);
        });

        it("should return undefined for concentric circles", () => {
            expect(intersectionCircleCircle(1, 1, 5, 1, 1, 5)).toBeUndefined();
        });

        it("should return undefined when circles don't intersect", () => {
            const result = intersectionCircleCircle(0, 0, 10, 30, 0, 10);

            expect(result).toBeUndefined();
        });

        it("should return undefined when one circle is inside the other", () => {
            const result = intersectionCircleCircle(0, 0, 20, 0, 0, 5);

            expect(result).toBeUndefined();
        });
    });

    describe("circle-minmax", () => {
        it("should return circle center when it's inside the rectangle", () => {
            const result = intersection2dCircleMinMax(5, 5, 3, 0, 0, 10, 10);

            expect(result).toEqual({ x: 5, y: 5 });
        });

        it("should return the closest rectangle point when circle overlaps an edge", () => {
            expect(intersection2dCircleMinMax(5, 15, 10, 0, 0, 10, 10)).toEqual({ x: 5, y: 10 });
            expect(intersection2dCircleMinMax(12, 13, 5, 0, 0, 10, 10)).toEqual({ x: 10, y: 10 });
            expect(intersection2dCircleMinMax(-3, 5, 4, 0, 0, 10, 10)).toEqual({ x: 0, y: 5 });
        });

        it("should return undefined when circle doesn't overlap rectangle", () => {
            const result = intersection2dCircleMinMax(20, 20, 5, 0, 0, 10, 10);

            expect(result).toBeUndefined();
        });
    });

    describe("rect-center-ray", () => {
        it("should hit every side", () => {
            expect(intersection2dRectCenterRay(20, 5, 0, 0, 10, 10)).toEqual({ x: 10, y: 5 });
            expect(intersection2dRectCenterRay(-20, 5, 0, 0, 10, 10)).toEqual({ x: 0, y: 5 });
            expect(intersection2dRectCenterRay(5, -20, 0, 0, 10, 10)).toEqual({ x: 5, y: 0 });
            expect(intersection2dRectCenterRay(5, 30, 0, 0, 10, 10)).toEqual({ x: 5, y: 10 });
            expect(intersection2dRectCenterRay(20, 20, 0, 0, 10, 10)).toEqual({ x: 10, y: 10 });
        });

        it("should project points inside the rectangle unless validated", () => {
            expect(intersection2dRectCenterRay(7, 5, 0, 0, 10, 10)).toEqual({ x: 10, y: 5 });
            expect(() => intersection2dRectCenterRay(7, 5, 0, 0, 10, 10, true)).toThrow();
            expect(intersection2dRectCenterRay(5, 5, 0, 0, 10, 10)).toEqual({ x: 5, y: 5 });
        });
    });
});
