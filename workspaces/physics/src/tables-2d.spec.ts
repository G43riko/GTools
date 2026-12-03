import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { CollisionTable2d } from "./collision-table-2d.ts";
import { DistanceTable2d } from "./distance-table-2d.ts";
import { IntersectionTable2d } from "./intersection-table-2d.ts";
import { Circle } from "./objects/2d/circle.ts";
import { Line2D } from "./objects/2d/line-2d.ts";

const rect = { position: { x: 0, y: 0 }, size: { x: 4, y: 2 } };

describe("CollisionTable2d", () => {
    it("circleRectangle", () => {
        expect(CollisionTable2d.circleRectangle(new Circle(1, { x: 5, y: 1 }), rect)).toBe(true);
        expect(CollisionTable2d.circleRectangle(new Circle(1, { x: 6, y: 1 }), rect)).toBe(false);
    });

    it("rectangleRectangle and rectangleMinMax", () => {
        const other = { position: { x: 3, y: 1 }, size: { x: 2, y: 2 } };
        const far = { position: { x: 10, y: 10 }, size: { x: 1, y: 1 } };
        expect(CollisionTable2d.rectangleRectangle(rect, other)).toBe(true);
        expect(CollisionTable2d.rectangleRectangle(rect, far)).toBe(false);
        expect(CollisionTable2d.rectangleMinMax(rect, { min: { x: 3, y: 1 }, max: { x: 5, y: 3 } })).toBe(true);
        expect(CollisionTable2d.rectangleMinMax(rect, { min: { x: 10, y: 10 }, max: { x: 11, y: 11 } })).toBe(false);
    });

    it("minMaxMinMax", () => {
        const box = { min: { x: 0, y: 0 }, max: { x: 2, y: 2 } };
        expect(CollisionTable2d.minMaxMinMax(box, { min: { x: 1, y: 1 }, max: { x: 3, y: 3 } })).toBe(true);
        expect(CollisionTable2d.minMaxMinMax(box, { min: { x: 3, y: 3 }, max: { x: 4, y: 4 } })).toBe(false);
    });

    it("point checks", () => {
        expect(CollisionTable2d.pointCircle(1, 1, 0, 0, 2)).toBe(true);
        expect(CollisionTable2d.pointCircle(2, 2, 0, 0, 2)).toBe(false);
        expect(CollisionTable2d.pointMinMax({ x: 1, y: 1 }, { min: { x: 0, y: 0 }, max: { x: 2, y: 2 } })).toBe(true);
        expect(CollisionTable2d.pointMinMax({ x: 3, y: 1 }, { min: { x: 0, y: 0 }, max: { x: 2, y: 2 } })).toBe(false);
        expect(CollisionTable2d.pointMinMaxFlat({ x: 1, y: 1 }, { minX: 0, minY: 0, maxX: 2, maxY: 2 })).toBe(true);
        expect(CollisionTable2d.pointMinMaxFlat({ x: 1, y: 3 }, { minX: 0, minY: 0, maxX: 2, maxY: 2 })).toBe(false);
    });
});

describe("IntersectionTable2d", () => {
    it("lineLineIntersection", () => {
        const point = IntersectionTable2d.lineLineIntersection(
            Line2D.fromPoints(0, 0, 4, 4),
            Line2D.fromPoints(0, 4, 4, 0),
        );
        expect(point?.x).toBeCloseTo(2);
        expect(point?.y).toBeCloseTo(2);
        expect(IntersectionTable2d.lineLineIntersection(Line2D.fromPoints(0, 0, 4, 0), Line2D.fromPoints(0, 1, 4, 1)))
            .toBeUndefined();
    });

    it("circleCircle", () => {
        const points = IntersectionTable2d.circleCircle(new Circle(5, { x: 0, y: 0 }), new Circle(5, { x: 8, y: 0 }));
        expect(points?.length).toBe(2);
        for (const point of points ?? []) {
            expect(point.x).toBeCloseTo(4);
            expect(Math.abs(point.y)).toBeCloseTo(3);
        }
        expect(IntersectionTable2d.circleCircle(new Circle(1, { x: 0, y: 0 }), new Circle(1, { x: 5, y: 0 })))
            .toBeUndefined();
    });
});

describe("DistanceTable2d", () => {
    it("pointLine measures the distance to the infinite line", () => {
        const line = Line2D.fromPoints(0, 0, 10, 0);
        expect(DistanceTable2d.pointLine({ x: 20, y: 3 }, line)).toBeCloseTo(3);
        expect(DistanceTable2d.pointLine({ x: 5, y: 3 }, line, true)).toBeCloseTo(-3);
    });

    it("other distances", () => {
        expect(DistanceTable2d.pointPoint({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
        expect(DistanceTable2d.pointPointSqr({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(25);
        expect(DistanceTable2d.pointCircle({ x: 0, y: 10 }, new Circle(4, { x: 0, y: 0 }))).toBe(6);
        expect(DistanceTable2d.circleCircle(new Circle(1, { x: 0, y: 0 }), new Circle(2, { x: 10, y: 0 }))).toBe(7);
    });
});
