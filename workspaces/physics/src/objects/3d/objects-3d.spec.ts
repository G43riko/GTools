import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { Box } from "./box.ts";
import { Capsule } from "./capsule.ts";
import { Cylinder } from "./cylinder.ts";
import { Line3D } from "./line-3d.ts";
import { Ray3D } from "./ray-3d.ts";
import { Sphere } from "./sphere.ts";

const origin = { x: 0, y: 0, z: 0 };

describe("Box", () => {
    const box = new Box({ x: 0, y: 0, z: 0 }, { x: 2, y: 4, z: 6 });

    it("derived values", () => {
        expect(box.volume).toBe(48);
        expect(box.getCenter()).toEqual({ x: 1, y: 2, z: 3 });
        expect(box.toMinMax()).toEqual({ min: { x: 0, y: 0, z: 0 }, max: { x: 2, y: 4, z: 6 } });
        expect(box.equals(new Box({ x: 0, y: 0, z: 0 }, { x: 2, y: 4, z: 6 }))).toBe(true);
        expect(box.equals(new Box({ x: 1, y: 0, z: 0 }, { x: 2, y: 4, z: 6 }))).toBe(false);
        expect(box.equals(null)).toBe(false);
        expect(box.equals({ position: box.position, size: box.size })).toBe(false);
    });

    it("factories", () => {
        expect(Box.fromMinMax({ x: 0, y: 0, z: 0 }, { x: 2, y: 4, z: 6 }).equals(box)).toBe(true);
        expect(Box.fromMinMax({ x: 1, y: 1, z: 1 }, { x: 1, y: 3, z: 5 }, { x: 1, y: 1, z: 1 }).equals(box))
            .toBe(true);
        expect(Box.fromPoints([{ x: 2, y: 0, z: 6 }, { x: 0, y: 4, z: 0 }]).equals(box)).toBe(true);
        // end before start
        expect(Box.fromLine({ x: 2, y: 4, z: 6 }, { x: 0, y: 0, z: 0 }).equals(box)).toBe(true);
    });

    it("collisions and intersections", () => {
        expect(box.collideWith.point({ x: 1, y: 1, z: 1 })).toBe(true);
        expect(box.collideWith.point({ x: 3, y: 1, z: 1 })).toBe(false);
        expect(box.collideWith.sphere(new Sphere({ x: 3, y: 1, z: 1 }, 1.5))).toBe(true);
        expect(box.collideWith.sphere(new Sphere({ x: 5, y: 1, z: 1 }, 1))).toBe(false);
        expect(box.collideWith.minMax({ min: { x: 1, y: 1, z: 1 }, max: { x: 5, y: 5, z: 5 } })).toBe(true);
        expect(box.collideWith.minMax({ min: { x: 3, y: 1, z: 1 }, max: { x: 5, y: 5, z: 5 } })).toBe(false);
        expect(box.collideWith.cylinder(new Cylinder({ x: 1, y: -1, z: 1 }, 0.5, 2))).toBe(true);
        expect(box.intersectionWith.line(new Line3D({ x: -5, y: 1, z: 1 }, { x: 5, y: 1, z: 1 })))
            .toEqual({ x: 0, y: 1, z: 1 });
    });
});

describe("Line3D", () => {
    const line = Line3D.fromPoints(0, 0, 0, 4, 0, 0);

    it("derived values", () => {
        expect(line.length).toBe(4);
        expect(line.lengthSQ).toBe(16);
        expect(line.boundingRadius).toBe(2);
        expect(line.getCenter()).toEqual({ x: 2, y: 0, z: 0 });
        expect({ ...line.vectorToPointA }).toEqual({ x: -4, y: 0, z: 0 });
        expect({ ...line.vectorToPointB }).toEqual({ x: 4, y: 0, z: 0 });
        expect(line.toMinMax()).toEqual({ min: { x: 0, y: 0, z: 0 }, max: { x: 4, y: 0, z: 0 } });
        expect(line.equals(Line3D.fromPoints(0, 0, 0, 4, 0, 0))).toBe(true);
        expect(line.equals(Line3D.fromPoints(0, 0, 0, 5, 0, 0))).toBe(false);
        expect(line.equals(undefined)).toBe(false);
    });

    it("point distance and collision", () => {
        expect(line.distanceTo.point({ x: 2, y: 3, z: 0 })).toBeCloseTo(3);
        expect(line.collideWith.point({ x: 2, y: 0, z: 0 })).toBe(true);
        expect(line.collideWith.point({ x: 2, y: 1, z: 0 })).toBe(false);
    });

    it("collides with boxes only when the segment reaches them", () => {
        expect(line.collideWith.minMax({ min: { x: 3, y: -1, z: -1 }, max: { x: 5, y: 1, z: 1 } })).toBe(true);
        expect(line.collideWith.minMax({ min: { x: 5, y: -1, z: -1 }, max: { x: 6, y: 1, z: 1 } })).toBe(false);
        expect(line.collideWith.minMax({ min: { x: 1, y: 1, z: 1 }, max: { x: 2, y: 2, z: 2 } })).toBe(false);
    });

    it("collides with cylinders only when the segment reaches them", () => {
        expect(line.collideWith.cylinder(new Cylinder({ x: 4.5, y: -1, z: 0 }, 1, 2))).toBe(true);
        expect(line.collideWith.cylinder(new Cylinder({ x: 6, y: -1, z: 0 }, 1, 2))).toBe(false);
    });

    it("sphere", () => {
        expect(line.collideWith.sphere(new Sphere({ x: 2, y: 0.5, z: 0 }, 1))).toBe(true);
        expect(line.collideWith.sphere(new Sphere({ x: 2, y: 5, z: 0 }, 1))).toBe(false);
        expect(line.intersectionWith.sphere(new Sphere({ x: 2, y: 0, z: 0 }, 1))).toEqual({ x: 1, y: 0, z: 0 });
    });
});

describe("Cylinder and Capsule", () => {
    const cylinder = new Cylinder(origin, 1, 4);
    const capsule = new Capsule(origin, 1, 4);

    it("cylinder values", () => {
        expect(cylinder.volume).toBeCloseTo(4 * Math.PI);
        expect(cylinder.getCenter()).toEqual({ x: 0, y: 2, z: 0 });
        expect(cylinder.toMinMax()).toEqual({ min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 4, z: 1 } });
        expect(cylinder.equals(Cylinder.fromCapsule(capsule))).toBe(true);
        expect(cylinder.equals(capsule)).toBe(false);
        expect(cylinder.collideWith.point({ x: 0, y: 2, z: 0.5 })).toBe(true);
        expect(cylinder.intersectionWith.line(new Line3D({ x: -5, y: 1, z: 0 }, { x: 5, y: 1, z: 0 })))
            .toEqual({ x: -1, y: 1, z: 0 });
    });

    it("capsule volume is a cylinder plus a sphere", () => {
        // middle cylinder of height 2 + sphere of radius 1
        expect(capsule.volume).toBeCloseTo(2 * Math.PI + (4 / 3) * Math.PI);
        expect(capsule.getCenter()).toEqual({ x: 0, y: 2, z: 0 });
        expect(capsule.toMinMax()).toEqual(cylinder.toMinMax());
        expect(capsule.equals(Capsule.fromCylinder(cylinder))).toBe(true);
        expect(capsule.equals(cylinder)).toBe(false);
        expect(capsule.collideWith.point({ x: 0, y: 2, z: 0 })).toBe(true);
    });
});

describe("Ray3D", () => {
    const box = { min: { x: 4, y: -1, z: -1 }, max: { x: 6, y: 1, z: 1 } };

    it("works with infinite length", () => {
        const ray = new Ray3D(origin, { x: 1, y: 0, z: 0 });
        expect(ray.getMinMaxIntersection(box)).toEqual({ x: 4, y: 0, z: 0 });
        expect(ray.getSphereIntersection({ x: 10, y: 0, z: 0 }, 1)).toEqual({ x: 9, y: 0, z: 0 });
    });

    it("respects its length", () => {
        const ray = new Ray3D(origin, { x: 1, y: 0, z: 0 }, 3);
        expect(ray.end).toEqual({ x: 3, y: 0, z: 0 });
        expect(ray.getMinMaxIntersection(box)).toBeUndefined();
        expect(new Ray3D(origin, { x: 1, y: 0, z: 0 }, 4).getMinMaxIntersection(box)).toEqual({ x: 4, y: 0, z: 0 });
        expect(ray.getSphereIntersection({ x: 10, y: 0, z: 0 }, 1)).toBeUndefined();
    });

    it("fromLine", () => {
        const ray = Ray3D.fromLine(origin, { x: 0, y: 5, z: 0 });
        expect(ray.length).toBe(5);
        expect({ ...ray.direction }).toEqual({ x: 0, y: 1, z: 0 });
        expect(ray.getSphereIntersection({ x: 0, y: 10, z: 0 }, 1)).toBeUndefined();
        expect(ray.getSphereIntersection({ x: 0, y: 5, z: 0 }, 1)).toEqual({ x: 0, y: 4, z: 0 });
    });
});
