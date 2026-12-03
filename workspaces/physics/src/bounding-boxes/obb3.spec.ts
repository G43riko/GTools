import type { MinMax3D, ReadonlySimpleVector3 } from "@g43/types";
import { assert, assertAlmostEquals, assertEquals } from "@std/assert";
import { Obb3, type Obb3Axes } from "./obb3.ts";

function rotationAxes(angleZ: number, angleY: number): Obb3Axes {
    // R = Ry * Rz, columns are the local axes
    const cz = Math.cos(angleZ), sz = Math.sin(angleZ);
    const cy = Math.cos(angleY), sy = Math.sin(angleY);
    const rotate = (v: ReadonlySimpleVector3): ReadonlySimpleVector3 => {
        const x = v.x * cz - v.y * sz;
        const y = v.x * sz + v.y * cz;
        return { x: x * cy + v.z * sy, y, z: -x * sy + v.z * cy };
    };

    return [rotate({ x: 1, y: 0, z: 0 }), rotate({ x: 0, y: 1, z: 0 }), rotate({ x: 0, y: 0, z: 1 })];
}

const overlapsMinMax = (a: MinMax3D, b: MinMax3D) =>
    a.min.x <= b.max.x && a.max.x >= b.min.x && a.min.y <= b.max.y && a.max.y >= b.min.y &&
    a.min.z <= b.max.z && a.max.z >= b.min.z;

Deno.test("Obb3 axis aligned boxes behave like AABBs", () => {
    let seed = 5;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647 * 10;
    };
    for (let i = 0; i < 500; i++) {
        const a = { min: { x: random(), y: random(), z: random() }, max: { x: 0, y: 0, z: 0 } };
        a.max = { x: a.min.x + random() / 2, y: a.min.y + random() / 2, z: a.min.z + random() / 2 };
        const b = { min: { x: random(), y: random(), z: random() }, max: { x: 0, y: 0, z: 0 } };
        b.max = { x: b.min.x + random() / 2, y: b.min.y + random() / 2, z: b.min.z + random() / 2 };

        assertEquals(Obb3.fromMinMax(a).collideWithObb(Obb3.fromMinMax(b)), overlapsMinMax(a, b));
        const obb = Obb3.fromMinMax(a);
        const toMinMax = obb.toMinMax();
        assertAlmostEquals(toMinMax.min.x, a.min.x);
        assertAlmostEquals(toMinMax.max.z, a.max.z);
    }
});

Deno.test("Obb3 rotated boxes", () => {
    let seed = 9;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    for (let i = 0; i < 300; i++) {
        const a = new Obb3(
            { x: random() * 4, y: random() * 4, z: random() * 4 },
            { x: random() + 0.1, y: random() + 0.1, z: random() + 0.1 },
            rotationAxes(random() * 6, random() * 6),
        );
        const b = new Obb3(
            { x: random() * 4, y: random() * 4, z: random() * 4 },
            { x: random() + 0.1, y: random() + 0.1, z: random() + 0.1 },
            rotationAxes(random() * 6, random() * 6),
        );
        const collides = a.collideWithObb(b);
        assertEquals(collides, b.collideWithObb(a), "collision must be symmetric");

        // a corner (or the center) of one box inside the other proves a collision
        if ([...b.getCorners(), b.center].some((corner) => a.containsPoint(corner))) {
            assert(collides);
        }
        // disjoint enclosing AABBs prove separation
        if (!overlapsMinMax(a.toMinMax(), b.toMinMax())) {
            assertEquals(collides, false);
        }

        // closest point lies in the box and is the point itself when inside
        const point = { x: random() * 6 - 1, y: random() * 6 - 1, z: random() * 6 - 1 };
        const closest = a.closestPoint(point);
        assert(a.containsPoint(closest));
        if (a.containsPoint(point)) {
            assertAlmostEquals(closest.x, point.x);
            assertAlmostEquals(closest.y, point.y);
        }
        for (const corner of a.getCorners()) {
            assert(a.containsPoint(corner));
        }
    }
});
