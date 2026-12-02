import { assert, assertAlmostEquals, assertEquals, assertThrows } from "@std/assert";
import { Capsule2D } from "./2d/capsule-2d.ts";
import { Polygon2d } from "./2d/polygon-2d.ts";
import { Triangle2D } from "./2d/triangle-2d.ts";
import { Plane3D } from "./3d/plane-3d.ts";
import { Triangle3D } from "./3d/triangle-3d.ts";

Deno.test("Capsule2D", () => {
    const capsule = new Capsule2D({ x: 0, y: 0 }, { x: 10, y: 0 }, 2);
    assertEquals(capsule.length, 10);
    assertEquals(capsule.toMinMax(), { min: { x: -2, y: -2 }, max: { x: 12, y: 2 } });
    assertEquals(capsule.boundingRadius, 7);
    assertAlmostEquals(capsule.area, Math.PI * 4 + 40);
    assert(capsule.momentOfInertia > 0);
});

Deno.test("Triangle2D", async (t) => {
    await t.step("circumscribed circle", () => {
        const triangle = new Triangle2D({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 });
        const circle = triangle.getCircumscribedCircle();
        assertEquals(circle.center, { x: 2, y: 1.5 });
        assertEquals(circle.radius, 2.5);
        assertThrows(() => new Triangle2D({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }).getCircumscribedCircle());
    });

    await t.step("area is orientation independent", () => {
        assertEquals(new Triangle2D({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }).area, 6);
        assertEquals(new Triangle2D({ x: 0, y: 0 }, { x: 0, y: 3 }, { x: 4, y: 0 }).area, 6);
        assertEquals(new Triangle2D({ x: 0, y: 0 }, { x: 0, y: 3 }, { x: 4, y: 0 }).circuit, 12);
    });

    await t.step("bounding radius", () => {
        // right triangle: half of the hypotenuse
        assertEquals(new Triangle2D({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }).boundingRadius, 2.5);
        // equilateral triangle with side 1: circumradius 1/√3
        const equilateral = new Triangle2D({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: Math.sqrt(3) / 2 });
        assertAlmostEquals(equilateral.boundingRadius, 1 / Math.sqrt(3));
    });

    await t.step("moment of inertia", () => {
        // equilateral triangle with side 1: (3 * 1²) / 36
        const equilateral = new Triangle2D({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: Math.sqrt(3) / 2 });
        assertAlmostEquals(equilateral.momentOfInertia, 1 / 12);
        assertEquals(equilateral.toMinMax().max.x, 1);
    });
});

Deno.test("Polygon2d", async (t) => {
    const square = new Polygon2d([{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }]);

    await t.step("circuit, area, centroid and bounding radius", () => {
        assertEquals(square.circuit, 8);
        assertEquals(square.area, 4);
        assertEquals(square.centroid, { x: 1, y: 1 });
        assertAlmostEquals(square.boundingRadius, Math.SQRT2);
        assertEquals(square.isConvex(), true);
        assertEquals(square.toMinMax(), { min: { x: 0, y: 0 }, max: { x: 2, y: 2 } });
    });

    await t.step("triangulate convex and concave polygons", () => {
        const areaOf = (triangles: ReturnType<Polygon2d["triangulate"]>) =>
            triangles.reduce((sum, [a, b, c]) => sum + new Triangle2D(a, b, c).area, 0);

        assertEquals(square.triangulate().length, 2);
        assertEquals(areaOf(square.triangulate()), 4);

        // concave "L" shape, clockwise
        const lShape = new Polygon2d([
            { x: 0, y: 0 },
            { x: 0, y: 3 },
            { x: 1, y: 3 },
            { x: 1, y: 1 },
            { x: 3, y: 1 },
            { x: 3, y: 0 },
        ]);
        assertEquals(lShape.isConvex(), false);
        const triangles = lShape.triangulate();
        assertEquals(triangles.length, 4);
        assertEquals(areaOf(triangles), lShape.area);

        assertEquals(new Polygon2d([{ x: 0, y: 0 }, { x: 1, y: 1 }]).triangulate(), []);
    });
});

Deno.test("Plane3D", async (t) => {
    await t.step("fromNormalAndDistance", () => {
        const plane = Plane3D.fromNormalAndDistance({ x: 0, y: 2, z: 0 }, 5);
        assertEquals({ ...plane.normal }, { x: 0, y: 1, z: 0 });
        assertEquals(plane.d, -5);
        assertEquals(plane.signedDistanceTo({ x: 3, y: 7, z: -1 }), 2);
        assertEquals(plane.isFacingTo({ x: 0, y: 6, z: 0 }), true);
        assertEquals(plane.isFacingTo({ x: 0, y: 4, z: 0 }), false);
    });

    await t.step("does not mutate the given normal", () => {
        const normal = { x: 0, y: 3, z: 0 };
        new Plane3D(normal, { x: 0, y: 0, z: 0 });
        assertEquals(normal, { x: 0, y: 3, z: 0 });
    });

    await t.step("fromTriangle / Triangle3D.getPlane", () => {
        const triangle = new Triangle3D({ x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }, { x: 0, y: 1, z: 1 });
        const plane = triangle.getPlane();
        assertEquals(plane.point, triangle.pointA);
        assertAlmostEquals(Math.abs(plane.normal.y), 1);
        assertAlmostEquals(plane.signedDistanceTo({ x: 5, y: 1, z: 5 }), 0);
    });
});

Deno.test("Triangle3D.collideWithMinMax matches sampling", () => {
    let seed = 11;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    const randomPoint = () => ({ x: random() * 10, y: random() * 10, z: random() * 10 });

    for (let i = 0; i < 300; i++) {
        const triangle = new Triangle3D(randomPoint(), randomPoint(), randomPoint());
        const min = randomPoint();
        const box = { min, max: { x: min.x + random() * 3, y: min.y + random() * 3, z: min.z + random() * 3 } };
        const collides = triangle.collideWithMinMax(box);

        // any sampled triangle point inside the box proves a collision
        for (let s = 0; s < 200; s++) {
            let u = random();
            let v = random();
            if (u + v > 1) {
                u = 1 - u;
                v = 1 - v;
            }
            const { pointA: a, pointB: b, pointC: c } = triangle;
            const p = {
                x: a.x + u * (b.x - a.x) + v * (c.x - a.x),
                y: a.y + u * (b.y - a.y) + v * (c.y - a.y),
                z: a.z + u * (b.z - a.z) + v * (c.z - a.z),
            };
            if (
                p.x >= box.min.x && p.x <= box.max.x && p.y >= box.min.y && p.y <= box.max.y &&
                p.z >= box.min.z && p.z <= box.max.z
            ) {
                assert(collides, "sampled point inside the box, but no collision reported");
                break;
            }
        }

        // a separated AABB means no collision
        const triangleBox = triangle.toMinMax();
        if (
            triangleBox.max.x < box.min.x || triangleBox.min.x > box.max.x ||
            triangleBox.max.y < box.min.y || triangleBox.min.y > box.max.y ||
            triangleBox.max.z < box.min.z || triangleBox.min.z > box.max.z
        ) {
            assertEquals(collides, false);
        }
    }

    // triangle plane cutting the box diagonally, but no vertex inside
    const big = new Triangle3D({ x: -10, y: -10, z: 0.5 }, { x: 10, y: -10, z: 0.5 }, { x: 0, y: 10, z: 0.5 });
    assertEquals(big.collideWithMinMax({ min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } }), true);
    assertEquals(big.collideWithMinMax({ min: { x: 0, y: 0, z: 0.6 }, max: { x: 1, y: 1, z: 1 } }), false);
});
