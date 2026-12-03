import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { Line2D } from "./line-2d.ts";
import { Ray2D } from "./ray-2d.ts";
import { Rect } from "./rect.ts";

describe("Rect", () => {
    const rect = new Rect({ x: 1, y: 2 }, { x: 4, y: 3 });

    it("derived values", () => {
        expect(rect.area).toBe(12);
        expect(rect.circuit).toBe(14);
        expect(rect.center).toEqual({ x: 3, y: 3.5 });
        expect(rect.boundingRadius).toBe(2.5);
        expect(rect.momentOfInertia).toBeCloseTo(25 / 12);
        expect(rect.toMinMax()).toEqual({ min: { x: 1, y: 2 }, max: { x: 5, y: 5 } });
    });

    it("fromMinMax copies the min corner", () => {
        const min = { x: 1, y: 2 };
        const created = Rect.fromMinMax({ min, max: { x: 5, y: 5 } });
        expect(created).toEqual(rect);
        expect(created.position).not.toBe(min);
    });

    it("fromSphere bounds the circle", () => {
        expect(Rect.fromSphere({ radius: 2, center: { x: 0, y: 1 } }).toMinMax())
            .toEqual({ min: { x: -2, y: -1 }, max: { x: 2, y: 3 } });
    });

    it("fromRay bounds the ray segment", () => {
        const ray = new Ray2D({ x: 0, y: 0 }, { x: -1, y: 0 }, 5);
        expect(Rect.fromRay(ray).toMinMax()).toEqual({ min: { x: -5, y: 0 }, max: { x: 0, y: 0 } });
        expect(Rect.fromRay(ray, 2).toMinMax()).toEqual({ min: { x: -2, y: 0 }, max: { x: 0, y: 0 } });
        expect(() => Rect.fromRay(new Ray2D({ x: 0, y: 0 }, { x: 1, y: 0 }))).toThrow("infinite");
    });

    it("fromPoints with and without padding", () => {
        const points = [{ x: 0, y: 0 }, { x: 4, y: -2 }, { x: 1, y: 3 }];
        expect(Rect.fromPoints(points).toMinMax()).toEqual({ min: { x: 0, y: -2 }, max: { x: 4, y: 3 } });
        expect(Rect.fromPoints(points, 1).toMinMax()).toEqual({ min: { x: -1, y: -3 }, max: { x: 5, y: 4 } });
        expect(Rect.fromPoints(points, 1, 0).toMinMax()).toEqual({ min: { x: -1, y: -2 }, max: { x: 5, y: 3 } });
    });
});

describe("Line2D", () => {
    const line = Line2D.fromPoints(0, 0, 3, 4);

    it("derived values", () => {
        expect(line.length).toBe(5);
        expect(line.boundingRadius).toBe(2.5);
        expect(line.momentOfInertia).toBeCloseTo(25 / 12);
        expect(line.direction).toEqual({ x: 3, y: 4 });
        expect(line.angle()).toBeCloseTo(Math.atan2(4, 3));
        expect(line.getPoints()).toEqual([{ x: 0, y: 0 }, { x: 3, y: 4 }]);
        expect(line.points).toEqual(line.getPoints());
        expect(line.toMinMax()).toEqual({ min: { x: 0, y: 0 }, max: { x: 3, y: 4 } });
        expect(Line2D.fromArray([{ x: 0, y: 0 }, { x: 3, y: 4 }])).toEqual(line);
    });

    it("normal is perpendicular and normalized", () => {
        const normal = line.getNormal();
        expect(Math.hypot(normal.x, normal.y)).toBeCloseTo(1);
        expect(normal.x * 3 + normal.y * 4).toBeCloseTo(0);
    });

    it("below tells the side of a point", () => {
        const horizontal = Line2D.fromPoints(0, 0, 10, 0);
        expect(horizontal.below({ x: 5, y: 1 })).toBe(true);
        expect(horizontal.below({ x: 5, y: -1 })).toBe(false);
    });

    it("clip keeps the part with dot(direction, point) <= length", () => {
        const horizontal = Line2D.fromPoints(0, 0, 10, 0);
        const clipped = horizontal.clip({ x: 1, y: 0 }, 4);
        expect(clipped?.pointA).toEqual({ x: 0, y: 0 });
        expect(clipped?.pointB.x).toBeCloseTo(4);
        // fully inside
        expect(horizontal.clip({ x: 1, y: 0 }, 20)?.getPoints()).toEqual(horizontal.getPoints());
        // fully outside
        expect(horizontal.clip({ x: 1, y: 0 }, -1)).toBeUndefined();
    });
});
