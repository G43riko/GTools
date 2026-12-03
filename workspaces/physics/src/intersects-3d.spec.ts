import { SimpleVector, Vector3 } from "@g43/math";
import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import {
    cylinderLine,
    intersection3dLineCylinder,
    intersection3dLineMinMax,
    intersection3dLineSphere,
    intersection3dPlaneLine,
    intersection3dPlaneLineIntersectionAdvanced,
    intersection3dVectorSquare,
    intersection3dVectorSquare_2,
} from "./intersects-3d.ts";

describe("Intersections3d", () => {
    describe("intersection3dPlaneLineIntersectionAdvanced", () => {
        it("should find intersection point between plane and line", () => {
            const point = intersection3dPlaneLineIntersectionAdvanced(
                SimpleVector.ZERO_3,
                SimpleVector.UP_3,
                SimpleVector.UP_3,
                SimpleVector.DOWN_3,
            );

            expect(point).toEqual(SimpleVector.empty3());
        });

        it("should return undefined when line is parallel to plane", () => {
            const point = intersection3dPlaneLineIntersectionAdvanced(
                SimpleVector.ZERO_3,
                SimpleVector.UP_3,
                SimpleVector.ZERO_3,
                SimpleVector.RIGHT_3,
            );

            expect(point).toBeUndefined();
        });
    });

    describe("intersection3dPlaneLine", () => {
        it("should find intersection point between plane and line", () => {
            const point = intersection3dPlaneLine(
                0,
                0,
                0, // plane point
                0,
                1,
                0, // plane normal
                0,
                1,
                0, // line point
                0,
                -1,
                0, // line direction
            );

            expect(point?.x).toBe(0);
            expect(point?.y).toBe(0);
            expect(point?.z).toBe(0);
        });

        it("should return undefined when line is parallel to plane", () => {
            const point = intersection3dPlaneLine(
                0,
                0,
                0, // plane point
                0,
                1,
                0, // plane normal
                0,
                0,
                0, // line point
                1,
                0,
                0, // line direction
            );

            expect(point).toBeUndefined();
        });
    });

    describe("intersection3dLineSphere", () => {
        it("should find intersection point when line passes through sphere", () => {
            const point = intersection3dLineSphere(
                { x: -10, y: 0, z: 0 }, // start
                { x: 10, y: 0, z: 0 }, // end
                { x: 0, y: 0, z: 0 }, // center
                5, // radius
            );

            expect(point).toBeDefined();
            expect(point?.x).toBeCloseTo(-5);
            expect(point?.y).toBeCloseTo(0);
            expect(point?.z).toBeCloseTo(0);
        });

        it("should find intersection point when line starts inside sphere", () => {
            const point = intersection3dLineSphere(
                { x: 0, y: 0, z: 0 }, // start (inside sphere)
                { x: 10, y: 0, z: 0 }, // end
                { x: 0, y: 0, z: 0 }, // center
                5, // radius
            );

            expect(point).toBeDefined();
            expect(point?.x).toBeCloseTo(5);
            expect(point?.y).toBeCloseTo(0);
            expect(point?.z).toBeCloseTo(0);
        });

        it("should return undefined when line does not intersect sphere", () => {
            const point = intersection3dLineSphere(
                { x: 0, y: 10, z: 0 }, // start
                { x: 10, y: 10, z: 0 }, // end
                { x: 0, y: 0, z: 0 }, // center
                5, // radius
            );

            expect(point).toBeUndefined();
        });
    });

    describe("intersection3dVectorSquare_2", () => {
        it("should detect intersection when vector passes through square", () => {
            const result = intersection3dVectorSquare_2(
                new Vector3(0, 0, -5), // R1
                new Vector3(0, 0, 5), // R2
                new Vector3(-5, -5, 0), // S1
                new Vector3(5, -5, 0), // S2
                new Vector3(-5, 5, 0), // S3
            );

            expect(result).toBeTruthy();
        });

        it("should not detect intersection when vector misses square", () => {
            const result = intersection3dVectorSquare_2(
                new Vector3(10, 0, -5), // R1
                new Vector3(10, 0, 5), // R2
                new Vector3(-5, -5, 0), // S1
                new Vector3(5, -5, 0), // S2
                new Vector3(-5, 5, 0), // S3
            );

            expect(result).toBeFalsy();
        });

        it("should not detect intersection when vector is parallel to square", () => {
            const result = intersection3dVectorSquare_2(
                new Vector3(0, 0, 0), // R1
                new Vector3(10, 0, 0), // R2
                new Vector3(-5, -5, 0), // S1
                new Vector3(5, -5, 0), // S2
                new Vector3(-5, 5, 0), // S3
            );

            expect(result).toBeFalsy();
        });
    });

    describe("intersection3dVectorSquare", () => {
        it("should detect intersection when vector passes through square", () => {
            const result = intersection3dVectorSquare(
                0,
                0,
                -5, // r1
                0,
                0,
                5, // r2
                -5,
                -5,
                0, // s1
                5,
                -5,
                0, // s2
                -5,
                5,
                0, // s3
            );

            expect(result).toBeTruthy();
        });

        it("should not detect intersection when vector misses square", () => {
            const result = intersection3dVectorSquare(
                10,
                0,
                -5, // r1
                10,
                0,
                5, // r2
                -5,
                -5,
                0, // s1
                5,
                -5,
                0, // s2
                -5,
                5,
                0, // s3
            );

            expect(result).toBeFalsy();
        });
    });

    describe("cylinderLine", () => {
        it("should find intersection point when line passes through cylinder", () => {
            const point = cylinderLine(
                { x: 0, y: 0, z: 0 }, // center
                5, // radius
                10, // height
                { x: -10, y: 0, z: 0 }, // start
                { x: 10, y: 0, z: 0 }, // end
            );

            expect(point).toBeDefined();
            expect(point?.x).toBeCloseTo(-5);
            expect(point?.y).toBeCloseTo(0);
            expect(point?.z).toBeCloseTo(0);
        });

        it("should handle line passing through cylinder cap", () => {
            const point = cylinderLine(
                { x: 0, y: 0, z: 0 }, // center
                5, // radius
                10, // height
                { x: 0, y: -10, z: 0 }, // start
                { x: 0, y: 10, z: 0 }, // end
            );

            expect(point).toEqual({ x: 0, y: -5, z: 0 });
        });

        it("should return undefined when line does not intersect cylinder", () => {
            expect(cylinderLine({ x: 0, y: 0, z: 0 }, 5, 10, { x: 10, y: 10, z: 0 }, { x: 20, y: 10, z: 0 }))
                .toBeUndefined();
            // parallel to the axis, outside of the radius
            expect(cylinderLine({ x: 0, y: 0, z: 0 }, 5, 10, { x: 6, y: -10, z: 0 }, { x: 6, y: 10, z: 0 }))
                .toBeUndefined();
            // cylinder is behind the start
            expect(cylinderLine({ x: 0, y: 0, z: 0 }, 5, 10, { x: 10, y: 0, z: 0 }, { x: 20, y: 0, z: 0 }))
                .toBeUndefined();
            // passes above the top cap
            expect(cylinderLine({ x: 0, y: 0, z: 0 }, 5, 10, { x: -10, y: 6, z: 0 }, { x: 10, y: 6, z: 0 }))
                .toBeUndefined();
        });

        it("returns the exit point when starting inside", () => {
            expect(cylinderLine({ x: 0, y: 0, z: 0 }, 5, 10, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }))
                .toEqual({ x: 5, y: 0, z: 0 });
        });

        it("intersection3dLineCylinder uses the bottom center", () => {
            const point = intersection3dLineCylinder({ x: 1, y: 2, z: 3 }, 1, 2, { x: 1, y: 10, z: 3 }, {
                x: 1,
                y: 0,
                z: 3,
            });
            expect(point).toEqual({ x: 1, y: 4, z: 3 });
            expect(intersection3dLineCylinder({ x: 0, y: 0, z: 0 }, 1, 2, { x: -5, y: -0.5, z: 0 }, {
                x: 5,
                y: -0.5,
                z: 0,
            })).toBeUndefined();
        });
    });

    describe("intersection3dLineMinMax", () => {
        const box = { min: { x: -5, y: -5, z: -5 }, max: { x: 5, y: 5, z: 5 } };

        it("should handle line passing through box", () => {
            expect(intersection3dLineMinMax({ x: -10, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, box))
                .toEqual({ x: -5, y: 0, z: 0 });
            expect(intersection3dLineMinMax({ x: 10, y: 1, z: 2 }, { x: -10, y: 1, z: 2 }, box))
                .toEqual({ x: 5, y: 1, z: 2 });
        });

        it("should return undefined when line does not intersect box", () => {
            expect(intersection3dLineMinMax({ x: -10, y: 10, z: 0 }, { x: 10, y: 10, z: 0 }, box)).toBeUndefined();
            expect(intersection3dLineMinMax({ x: 10, y: 0, z: 0 }, { x: 20, y: 0, z: 0 }, box)).toBeUndefined();
            expect(intersection3dLineMinMax({ x: -10, y: 0, z: 10 }, { x: 0, y: 10, z: 10 }, box)).toBeUndefined();
        });

        it("should handle zero direction components", () => {
            expect(intersection3dLineMinMax({ x: 0, y: 0, z: -10 }, { x: 0, y: 0, z: 10 }, box))
                .toEqual({ x: 0, y: 0, z: -5 });
        });

        it("should handle diagonal lines", () => {
            const point = intersection3dLineMinMax({ x: -10, y: -10, z: -10 }, { x: 0, y: 0, z: 0 }, box);
            expect(point).toEqual({ x: -5, y: -5, z: -5 });
        });

        it("returns the exit point when starting inside", () => {
            expect(intersection3dLineMinMax({ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, box))
                .toEqual({ x: 0, y: 5, z: 0 });
        });

        it("matches a brute-force march", () => {
            let seed = 7;
            const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 20 - 10;
            for (let i = 0; i < 500; i++) {
                const start = { x: rand(), y: rand(), z: rand() };
                const end = { x: rand(), y: rand(), z: rand() };
                const point = intersection3dLineMinMax(start, end, box);
                // sample the ray up to t = 4
                let firstInside: number | undefined;
                for (let step = 0; step <= 4000; step++) {
                    const t = step / 1000;
                    const x = start.x + (end.x - start.x) * t;
                    const y = start.y + (end.y - start.y) * t;
                    const z = start.z + (end.z - start.z) * t;
                    if (Math.abs(x) <= 5 && Math.abs(y) <= 5 && Math.abs(z) <= 5) {
                        firstInside = t;
                        break;
                    }
                }
                if (firstInside !== undefined) {
                    expect(point).toBeDefined();
                }
            }
        });
    });
});
