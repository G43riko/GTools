import { describe, it } from "@std/testing/bdd";
import type { Grid2Holder } from "@g43/tools";
import { expect } from "@std/expect";
import { JitterGrid, JitterGridGeneric } from "./jitter-grid.ts";
import { MapLandGenerator } from "./map-land-generator-factory.ts";
import { PointSelectorFactory } from "./point-selector-factory.ts";
import { SingleValueStaticMapGenerator } from "./single-value-static-map-generator.ts";
import { AbstractStaticMapGenerator } from "./static-map-generator.ts";

const toArray = <T>(holder: Grid2Holder<T>): T[] => {
    const result: T[] = [];
    holder.forEach((item) => {
        result.push(item);
    });

    return result;
};

describe("JitterGrid", () => {
    const grid = JitterGrid.createJitterGrid({ x: 8, y: 6 }, 10, 5);

    it("keeps every point inside its cell and is reproducible", () => {
        grid.grid.forEach((point, x, y) => {
            expect(point.x).toBeGreaterThanOrEqual(x * 10);
            expect(point.x).toBeLessThanOrEqual(x * 10 + 10);
            expect(point.y).toBeGreaterThanOrEqual(y * 10);
            expect(point.y).toBeLessThanOrEqual(y * 10 + 10);
        });
        expect(toArray(JitterGrid.createJitterGrid({ x: 8, y: 6 }, 10, 5).grid)).toEqual(toArray(grid.grid));
        expect([grid.getMapWidth(), grid.getMapHeight()]).toEqual([80, 60]);
    });

    it("finds the nearest point (brute-force comparison, including border cells)", () => {
        for (let y = 0; y < 60; y += 1.7) {
            for (let x = 0; x < 80; x += 1.3) {
                let best = Infinity;
                let expected = { x: -1, y: -1 };
                grid.grid.forEach((point, cx, cy) => {
                    const distance = Math.hypot(point.x - x, point.y - y);
                    if (distance < best) {
                        best = distance;
                        expected = { x: cx, y: cy };
                    }
                });
                expect(grid.getCoordinateByPosition({ x, y })).toEqual(expected);
            }
        }
        expect(grid.getCenterByPosition({ x: 0, y: 0 })).toBe(grid.getCenterByCoordinates(0, 0));
    });

    it("throws far outside of the grid", () => {
        expect(() => grid.getCoordinateByPosition({ x: 1000, y: 1000 })).toThrow("outside");
    });
});

describe("JitterGridGeneric", () => {
    it("stores values and finds them by position", () => {
        const grid = new JitterGridGeneric({ x: 4, y: 4 }, 10, (x, y) => x * 10 + y, 3);
        expect(grid.getItemByCoordinates(2, 3)).toBe(23);
        expect(grid.getItemByPosition({ x: 0.1, y: 0.1 })).toBe(0);
        expect(grid.getItemByPosition({ x: 1000, y: 0 })).toBeUndefined();
        expect(JitterGridGeneric.createJitterGrid({ x: 2, y: 2 }, 5).getItemByCoordinates(0, 0)).toBeUndefined();
        expect(JitterGridGeneric.createGrid({ x: 2, y: 3 }, 5, 1).length).toBe(6);
        expect(toArray(JitterGridGeneric.createGrid({ x: 2, y: 3 }, 5, 1)))
            .toEqual(toArray(JitterGridGeneric.createGrid({ x: 2, y: 3 }, 5, 1)));
    });
});

describe("PointSelectorFactory", () => {
    it("square and hexagon grids", () => {
        expect(PointSelectorFactory.generateSquare(20, 5)(1)).toEqual([{ x: 10, y: 10 }]);
        const hexagon = PointSelectorFactory.generateHexagon(4)(4);
        // the second column is shifted by half a cell
        expect(hexagon).toEqual([{ x: 1, y: 0.5 }, { x: 1, y: 2.5 }, { x: 3, y: 1.5 }, { x: 3, y: 3.5 }]);
    });

    it("random points are seeded and within bounds", () => {
        const points = PointSelectorFactory.generateRandom(100, 4, 10)(50);
        expect(points.length).toBe(50);
        expect(points).toEqual(PointSelectorFactory.generateRandom(100, 4, 10)(50));
        for (const point of points) {
            expect(point.x).toBeGreaterThanOrEqual(10);
            expect(point.x).toBeLessThanOrEqual(90);
        }
    });

    it("jitter points", () => {
        const points = PointSelectorFactory.generateJitter(100, 10, 3)(20);
        expect(points.length).toBe(20);
        expect(new Set(points.map((point) => `${point.x}:${point.y}`)).size).toBe(20);
    });
});

describe("MapLandGenerator", () => {
    it("constant generators", () => {
        expect(MapLandGenerator.makeEmpty()(0, 0)).toBe(false);
        expect(MapLandGenerator.makeFull()(0, 0)).toBe(true);
    });

    it("radial and perlin generators are deterministic and land in the center", () => {
        for (const create of [() => MapLandGenerator.makeRadial(3), () => MapLandGenerator.makePerlin(3)]) {
            const a = create();
            const b = create();
            const samples = [[0, 0], [0.3, -0.2], [0.9, 0.9], [-0.95, 0.1]];
            expect(samples.map(([x, y]) => a(x, y))).toEqual(samples.map(([x, y]) => b(x, y)));
            expect(a(1.5, 1.5)).toBe(false);
        }
        expect(MapLandGenerator.makeRadial(3)(0, 0)).toBe(true);
    });
});

describe("static map generators", () => {
    class IndexGenerator extends AbstractStaticMapGenerator<string> {
        public constructor() {
            super({ x: 3, y: 2 });
        }
        public getTileFor(x: number, y: number): string {
            return `${x}:${y}`;
        }
    }

    it("generates array (row-major) and column data", () => {
        const generator = new IndexGenerator();
        expect(generator.generateArrayData()).toEqual(["0:0", "1:0", "2:0", "0:1", "1:1", "2:1"]);
        expect(generator.generateMapData()).toEqual([["0:0", "0:1"], ["1:0", "1:1"], ["2:0", "2:1"]]);
    });

    it("single value generator", () => {
        const generator = new SingleValueStaticMapGenerator({ x: 2, y: 2 }, 7);
        expect(generator.getTileFor()).toBe(7);
        expect(generator.generateArrayData()).toEqual([7, 7, 7, 7]);
        expect(generator.generateMapData()).toEqual([[7, 7], [7, 7]]);
    });
});
