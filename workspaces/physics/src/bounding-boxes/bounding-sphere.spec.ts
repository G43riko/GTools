import { assert, assertAlmostEquals, assertEquals, assertFalse, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { Collider } from "../colliders/collider.ts";
import { BoundingSphere } from "./bounding-sphere.ts";

describe("BoundingSphere", () => {
    it("fromPoints encloses all points", () => {
        const points = [{ x: -1, y: 0, z: 0 }, { x: 3, y: 2, z: 0 }, { x: 1, y: -2, z: 4 }];
        const sphere = BoundingSphere.fromPoints(points);
        assertEquals(sphere.center, { x: 1, y: 0, z: 2 });
        for (const point of points) {
            assert(sphere.containsPoint(point));
        }
        assertAlmostEquals(sphere.radius, Math.sqrt(12));
        assertThrows(() => BoundingSphere.fromPoints([]));
    });

    it("containsPoint / intersectsSphere", () => {
        const sphere = new BoundingSphere({ x: 0, y: 0, z: 0 }, 1);
        assert(sphere.containsPoint({ x: 1, y: 0, z: 0 }));
        assertFalse(sphere.containsPoint({ x: 1, y: 1, z: 0 }));
        assert(sphere.intersectsSphere(new BoundingSphere({ x: 3, y: 0, z: 0 }, 2)));
        assertFalse(sphere.intersectsSphere(new BoundingSphere({ x: 3, y: 0, z: 0 }, 1.5)));
    });

    it("expandByPoint keeps the center", () => {
        const sphere = new BoundingSphere({ x: 0, y: 0, z: 0 }, 1);
        assertEquals(sphere.expandByPoint({ x: 0, y: 0, z: 0.5 }).radius, 1);
        assertEquals(sphere.expandByPoint({ x: 0, y: 3, z: 4 }).radius, 5);
        assertEquals(sphere.center, { x: 0, y: 0, z: 0 });
    });
});

describe("Collider", () => {
    class TestCollider extends Collider<string> {
        public constructor(owner?: string) {
            super(undefined, owner);
        }
    }

    it("assigns unique ids, default offset and owner", () => {
        const a = new TestCollider("player");
        const b = new TestCollider();
        assert(a.id !== b.id);
        assertEquals(a.offset, { x: 0, y: 0 });
        assertEquals(a.owner, "player");
        assertEquals(b.owner, undefined);
    });
});
