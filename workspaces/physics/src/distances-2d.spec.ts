import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import {
    distance2dCircleCircle,
    distance2dCircleCircleSqr,
    distance2dCircleMinMax,
    distance2dCircleMinMaxSqr,
    distance2dPointCircle,
    distance2dPointCircleSqr,
    distance2dPointLine,
    distance2dPointLineNew,
    distance2dPointLineSqr,
    distance2dPointPoint,
    distance2dPointPointSqr,
} from "./distances-2d.ts";

describe("Distances2d", () => {
    describe("point-point", () => {
        it("It should test two point distance", () => {
            expect(distance2dPointPoint(0, 0, 0, 0)).toEqual(0);
            expect(distance2dPointPoint(0, 10, 0, 0)).toEqual(10);
            expect(distance2dPointPoint(0, 0, 0, 10)).toEqual(10);
        });
    });
    describe("line-point", () => {
        it("It should check points on line", () => {
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                0,
                0,
            )).toEqual(0);
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                0,
                20,
            )).toEqual(0);
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                0,
                10,
            )).toEqual(0);
        });

        it("It should check vertical line", () => {
            /**
             * |
             * |.x
             * |
             */
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                10,
                10,
            )).toEqual(10);
            /**
             * |
             * |
             * |.x
             */
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                10,
                0,
            )).toEqual(10);

            /**
             *   |
             *   |
             * x.|
             */
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                -10,
                0,
            )).toEqual(10);

            /**
             * |
             * |
             * |
             * .
             * x
             */
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                0,
                -10,
            )).toEqual(10);

            /**
             * x
             * .
             * |
             * |
             * |
             */
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                0,
                30,
            )).toEqual(10);
            /**
             *   x
             *  .
             * |
             * |
             */
            expect(distance2dPointLine(
                0,
                0,
                0,
                20,
                10,
                30,
            )).toEqual(distance2dPointPoint(0, 20, 10, 30));
        });
    });
    describe("circle-circle", () => {
        it("It should check same circles", () => {
            expect(distance2dCircleCircle(0, 0, 5, 0, 0, 10)).toEqual(0);
        });
        it("It should check touching circles", () => {
            expect(distance2dCircleCircle(0, 0, 5, 5, 0, 5)).toEqual(0);
            expect(distance2dCircleCircle(0, 0, 5, 8, 0, 10)).toEqual(0);
            expect(distance2dCircleCircle(0, 0, 5, 10, 0, 5)).toEqual(0);
            expect(distance2dCircleCircle(0, 0, 6, 10, 0, 6)).toEqual(0);
        });
        it("It should calc real distance between circle", () => {
            expect(distance2dCircleCircle(0, 0, 5, 20, 0, 5)).toEqual(10);
            expect(distance2dCircleCircle(0, 0, 5, 20, 0, 10)).toEqual(5);
        });
    });
    describe("squared variants", () => {
        it("are squares of the plain distances", () => {
            expect(distance2dPointPointSqr(0, 0, 3, 4)).toBe(25);
            expect(distance2dCircleCircleSqr(0, 0, 1, 10, 0, 2)).toBe(49);
            expect(distance2dCircleCircleSqr(0, 0, 5, 1, 0, 5)).toBe(0);
            expect(distance2dPointCircleSqr(10, 0, 0, 0, 4)).toBe(36);
            expect(distance2dPointCircleSqr(1, 0, 0, 0, 4)).toBe(0);
            expect(distance2dPointLineSqr(0, 0, 10, 0, 5, 3)).toBe(9);
        });
    });

    describe("point-circle", () => {
        it("is zero inside and the boundary distance outside", () => {
            expect(distance2dPointCircle(1, 1, 0, 0, 5)).toBe(0);
            expect(distance2dPointCircle(0, 8, 0, 0, 5)).toBe(3);
        });
    });

    describe("circle-minMax", () => {
        it("returns the distance from the circle boundary to the rectangle", () => {
            expect(distance2dCircleMinMax(0, 0, 1, 4, -1, 6, 1)).toBe(3);
            expect(distance2dCircleMinMaxSqr(0, 0, 1, 4, -1, 6, 1)).toBe(9);
            // diagonal: closest corner (3, 4) is 5 away
            expect(distance2dCircleMinMax(0, 0, 2, 3, 4, 6, 8)).toBe(3);
        });
        it("is zero when overlapping or inside", () => {
            expect(distance2dCircleMinMax(0, 0, 5, 4, -1, 6, 1)).toBe(0);
            expect(distance2dCircleMinMax(5, 0, 1, 4, -1, 6, 1)).toBe(0);
            expect(distance2dCircleMinMaxSqr(5, 0, 1, 4, -1, 6, 1)).toBe(0);
        });
    });

    describe("point-infinite-line", () => {
        it("measures the distance to the infinite line", () => {
            expect(distance2dPointLineNew(0, 0, 10, 0, 20, 3)).toBeCloseTo(3);
            expect(distance2dPointLineNew(0, 0, 10, 0, 5, -3)).toBeCloseTo(3);
            expect(distance2dPointLineNew(0, 0, 10, 0, 5, 3, true)).toBeCloseTo(-3);
            expect(distance2dPointLineNew(0, 0, 10, 0, 5, -3, true)).toBeCloseTo(3);
        });
    });
});
