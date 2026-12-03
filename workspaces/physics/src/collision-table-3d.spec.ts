import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { CollisionTable3d } from "./collision-table-3d.ts";
import { IntersectionTable3d } from "./intersection-table-3d.ts";
import { Box } from "./objects/3d/box.ts";
import { Capsule } from "./objects/3d/capsule.ts";
import { Cylinder } from "./objects/3d/cylinder.ts";
import { Line3D } from "./objects/3d/line-3d.ts";
import { Sphere } from "./objects/3d/sphere.ts";

const origin = { x: 0, y: 0, z: 0 };
const cylinder = new Cylinder(origin, 1, 2);
const sphere = new Sphere(origin, 1);

describe("CollisionTable3d", () => {
    it("sphereSphere", () => {
        expect(CollisionTable3d.sphereSphere(sphere, new Sphere({ x: 1.5, y: 0, z: 0 }, 1))).toBe(true);
        expect(CollisionTable3d.sphereSphere(sphere, new Sphere({ x: 3, y: 0, z: 0 }, 1))).toBe(false);
    });

    it("spherePoint", () => {
        expect(CollisionTable3d.spherePoint(sphere, { x: 0.5, y: 0.5, z: 0 })).toBe(true);
        expect(CollisionTable3d.spherePoint(sphere, { x: 1, y: 1, z: 0 })).toBe(false);
    });

    it("sphereMinMax", () => {
        const box = { min: { x: 0.5, y: -1, z: -1 }, max: { x: 2, y: 1, z: 1 } };
        expect(CollisionTable3d.sphereMinMax(sphere, box)).toBe(true);
        expect(CollisionTable3d.sphereMinMax(new Sphere({ x: -3, y: 0, z: 0 }, 1), box)).toBe(false);
    });

    it("sphereCylinder", () => {
        expect(CollisionTable3d.sphereCylinder(new Sphere({ x: 1.5, y: 1, z: 0 }, 1), cylinder)).toBe(true);
        expect(CollisionTable3d.sphereCylinder(new Sphere({ x: 5, y: 1, z: 0 }, 1), cylinder)).toBe(false);
        expect(CollisionTable3d.sphereCylinder(new Sphere({ x: 0, y: 5, z: 0 }, 1), cylinder)).toBe(false);
    });

    it("pointCapsule", () => {
        const capsule = new Capsule(origin, 1, 4);
        expect(CollisionTable3d.pointCapsule({ x: 0, y: 2, z: 0.5 }, capsule)).toBe(true);
        expect(CollisionTable3d.pointCapsule({ x: 2, y: 2, z: 0 }, capsule)).toBe(false);
        expect(CollisionTable3d.pointCapsule({ x: 0, y: 10, z: 0 }, capsule)).toBe(false);
    });

    it("cylinderPoint", () => {
        expect(CollisionTable3d.cylinderPoint(cylinder, { x: 0.5, y: 1, z: 0 })).toBe(true);
        expect(CollisionTable3d.cylinderPoint(cylinder, { x: 0.5, y: 3, z: 0 })).toBe(false);
        expect(CollisionTable3d.cylinderPoint(cylinder, { x: 2, y: 1, z: 0 })).toBe(false);
    });

    it("cylinderCylinder", () => {
        expect(CollisionTable3d.cylinderCylinder(cylinder, new Cylinder({ x: 1.5, y: 1, z: 0 }, 1, 2))).toBe(true);
        expect(CollisionTable3d.cylinderCylinder(cylinder, new Cylinder({ x: 3, y: 0, z: 0 }, 1, 2))).toBe(false);
        expect(CollisionTable3d.cylinderCylinder(cylinder, new Cylinder({ x: 0, y: 5, z: 0 }, 1, 2))).toBe(false);
    });

    it("cylinderBox and cylinderMinMax agree", () => {
        const near = new Box({ x: 0.5, y: 0.5, z: -0.5 }, { x: 1, y: 1, z: 1 });
        const far = new Box({ x: 5, y: 0, z: 0 }, { x: 1, y: 1, z: 1 });
        expect(CollisionTable3d.cylinderBox(cylinder, near)).toBe(true);
        expect(CollisionTable3d.cylinderBox(cylinder, far)).toBe(false);
        expect(CollisionTable3d.cylinderMinMax(cylinder, near.toMinMax())).toBe(true);
        expect(CollisionTable3d.cylinderMinMax(cylinder, far.toMinMax())).toBe(false);
    });
});

describe("IntersectionTable3d", () => {
    it("sphereLine returns the first hit", () => {
        const hit = IntersectionTable3d.sphereLine(sphere, new Line3D({ x: -5, y: 0, z: 0 }, { x: 5, y: 0, z: 0 }));
        expect(hit?.x).toBeCloseTo(-1);
        expect(hit?.y).toBeCloseTo(0);
        expect(IntersectionTable3d.sphereLine(sphere, new Line3D({ x: -5, y: 3, z: 0 }, { x: 5, y: 3, z: 0 })))
            .toBeUndefined();
    });

    it("minMaxLine", () => {
        const box = { min: { x: -1, y: -1, z: -1 }, max: { x: 1, y: 1, z: 1 } };
        const hit = IntersectionTable3d.minMaxLine(box, { x: -5, y: 0, z: 0 }, { x: 5, y: 0, z: 0 });
        expect(hit?.x).toBeCloseTo(-1);
        expect(IntersectionTable3d.minMaxLine(box, { x: -5, y: 3, z: 0 }, { x: 5, y: 3, z: 0 })).toBeUndefined();
    });

    it("cylinderLine", () => {
        const hit = IntersectionTable3d.cylinderLine(cylinder, { x: -5, y: 1, z: 0 }, { x: 5, y: 1, z: 0 });
        expect(hit?.x).toBeCloseTo(-1);
        expect(hit?.y).toBeCloseTo(1);
        expect(IntersectionTable3d.cylinderLine(cylinder, { x: -5, y: 1, z: 3 }, { x: 5, y: 1, z: 3 }))
            .toBeUndefined();
    });
});
