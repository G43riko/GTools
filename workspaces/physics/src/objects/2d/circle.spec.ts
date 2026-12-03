import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { Sphere } from "../3d/sphere.ts";
import { Circle } from "./circle.ts";
import { Ray2D, RayCast2D, RaycastResult, RayMode } from "./ray-2d.ts";

describe("Circle", () => {
    const circle = new Circle(2, { x: 0, y: 0 });

    it("has correct derived values", () => {
        expect(circle.area).toBeCloseTo(Math.PI * 4);
        expect(circle.circuit).toBeCloseTo(Math.PI * 4);
        expect(circle.momentOfInertia).toBe(2);
        expect(circle.boundingRadius).toBe(2);
        expect(circle.toMinMax()).toEqual({ min: { x: -2, y: -2 }, max: { x: 2, y: 2 } });
    });

    it("fromMinMax uses half of the chosen size as the radius", () => {
        const box = { min: { x: 0, y: 0 }, max: { x: 4, y: 2 } };
        expect(Circle.fromMinMax(box)).toEqual(new Circle(2, { x: 2, y: 1 }));
        expect(Circle.fromMinMax(box, "min")).toEqual(new Circle(1, { x: 2, y: 1 }));
        expect(Circle.fromPosSize({ position: { x: 0, y: 0 }, size: { x: 4, y: 2 } }, "min"))
            .toEqual(new Circle(1, { x: 2, y: 1 }));
    });

    describe("raycast", () => {
        const cast = (from: { x: number; y: number }, to: { x: number; y: number }, mode = RayMode.CLOSEST) => {
            const ray = new RayCast2D(Ray2D.fromLine(from, to));
            ray.mode = mode;
            const result = new RaycastResult();
            circle.raycast(result, ray);

            return { ray, result };
        };

        it("reports the closest hit", () => {
            const { ray, result } = cast({ x: -10, y: 0 }, { x: 10, y: 0 });
            expect(result.hasHit()).toBe(true);
            expect(result.fraction).toBeCloseTo(0.4);
            expect(result.getHitPoint(ray).x).toBeCloseTo(-2);
            expect(result.getHitDistance(ray)).toBeCloseTo(8);
            expect(result.normal.x).toBeCloseTo(-1);
        });

        it("reports tangent hits at the touching point", () => {
            const { ray, result } = cast({ x: -10, y: 2 }, { x: 10, y: 2 });
            expect(result.hasHit()).toBe(true);
            expect(result.getHitPoint(ray).x).toBeCloseTo(0);
            expect(result.normal.y).toBeCloseTo(1);
        });

        it("misses", () => {
            expect(cast({ x: -10, y: 5 }, { x: 10, y: 5 }).result.hasHit()).toBe(false);
            // segment ends before the circle
            expect(cast({ x: -10, y: 0 }, { x: -5, y: 0 }).result.hasHit()).toBe(false);
        });

        it("ALL mode reports both hits", () => {
            const fractions: number[] = [];
            const ray = new RayCast2D(Ray2D.fromLine({ x: -10, y: 0 }, { x: 10, y: 0 }));
            ray.mode = RayMode.ALL;
            ray.callback = (result: RaycastResult) => fractions.push(result.fraction);
            circle.raycast(new RaycastResult(), ray);
            expect(fractions.length).toBe(2);
            expect(fractions[0]).toBeCloseTo(0.4);
            expect(fractions[1]).toBeCloseTo(0.6);
        });

        it("ANY mode stops after the first hit", () => {
            const { result } = cast({ x: -10, y: 0 }, { x: 10, y: 0 }, RayMode.ANY);
            expect(result.fraction).toBeCloseTo(0.4);
        });
    });
});

describe("Sphere.fromPoints", () => {
    it("contains all points", () => {
        const points = [{ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }];
        const sphere = Sphere.fromPoints(points);
        expect(sphere.radius).toBeCloseTo(Math.sqrt(1.25));
        expect(sphere.center).toEqual({ x: 1, y: 0.5, z: 0 });
        for (const point of points) {
            expect(Math.hypot(point.x - 1, point.y - 0.5, point.z)).toBeLessThanOrEqual(sphere.radius + 1e-9);
        }
    });

    it("throws for less than two points", () => {
        expect(() => Sphere.fromPoints([{ x: 0, y: 0, z: 0 }])).toThrow();
    });
});
