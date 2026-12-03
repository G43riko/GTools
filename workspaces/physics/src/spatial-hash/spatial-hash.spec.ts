import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import {
    SpatialHashBucket,
    type SpatialHashEntity,
    StaticSpatialHash,
    StaticSpatialHashWithSmallObjects,
} from "./spatial-hash.ts";

const overlaps = (a: SpatialHashEntity, b: SpatialHashEntity) => Math.hypot(a.x - b.x, a.y - b.y) <= a.r + b.r;

function createEntities(count: number, maxRadius: number): SpatialHashEntity[] {
    let seed = 3;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    return Array.from({ length: count }, () => ({ x: random() * 320, y: random() * 320, r: 1 + random() * maxRadius }));
}

describe("SpatialHashBucket", () => {
    it("adds and removes entities", () => {
        const bucket = new SpatialHashBucket(3);
        const a = { x: 0, y: 0, r: 1 };
        const b = { x: 1, y: 0, r: 1 };
        const c = { x: 2, y: 0, r: 1 };
        bucket.addEntity(a);
        bucket.addEntity(b);
        bucket.addEntity(c);
        expect(bucket.index).toBe(3);
        expect(bucket.length).toBe(3);
        expect(bucket.removeEntity(a)).toBe(true);
        expect(bucket.removeEntity(a)).toBe(false);
        expect(bucket.length).toBe(2);
        const visited: SpatialHashEntity[] = [];
        bucket.forEachEntity((entity) => visited.push(entity));
        expect(new Set(visited)).toEqual(new Set([b, c]));
        expect(bucket.removeEntity(c)).toBe(true);
        expect(bucket.removeEntity(b)).toBe(true);
        expect(bucket.length).toBe(0);
    });
});

for (
    const [name, create, maxRadius] of [
        ["StaticSpatialHash", () => new StaticSpatialHash(10, 10, 32), 40],
        ["StaticSpatialHashWithSmallObjects", () => new StaticSpatialHashWithSmallObjects(10, 10, 32), 31],
    ] as const
) {
    describe(name, () => {
        it("getNearby returns every overlapping entity (fuzz)", () => {
            const hash = create();
            const entities = createEntities(300, maxRadius);
            entities.forEach((entity) => hash.addEntity(entity));

            for (const query of createEntities(100, maxRadius)) {
                const nearby = hash.getNearby(query);
                for (const entity of entities) {
                    if (overlaps(entity, query)) {
                        expect(nearby.has(entity)).toBe(true);
                    }
                }
            }
        });

        it("removeEntity", () => {
            const hash = create();
            const entity = { x: 40, y: 40, r: 10 };
            hash.addEntity(entity);
            expect(hash.getNearby(entity).has(entity)).toBe(true);
            expect(hash.removeEntity(entity)).toBe(true);
            expect(hash.removeEntity(entity)).toBe(false);
            expect(hash.getNearby(entity).size).toBe(0);
        });

        it("clamps entities outside of the grid", () => {
            const hash = create();
            const outside = { x: -50, y: 1000, r: 1 };
            hash.addEntity(outside);
            expect(hash.getNearby({ x: 0, y: 319, r: 1 }).has(outside)).toBe(true);
        });

        it("renders debug output", () => {
            const hash = create();
            const calls: number[][] = [];
            const context = {
                strokeStyle: "",
                strokeRect: (...args: number[]) => calls.push(args),
            } as unknown as CanvasRenderingContext2D;
            hash.renderMap(context);
            expect(calls.length).toBe(100);
            expect(context.strokeStyle).toBe("#ff0000");
            calls.length = 0;
            hash.renderTilesFor(context, { x: 16, y: 16, r: 1 });
            expect(calls.length).toBeGreaterThan(1);
        });
    });
}

it("StaticSpatialHashWithSmallObjects rejects big entities", () => {
    expect(() => new StaticSpatialHashWithSmallObjects(4, 4, 10).addEntity({ x: 0, y: 0, r: 11 })).toThrow("radius");
});
