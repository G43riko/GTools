import { assertAlmostEquals, assertEquals, assertNotStrictEquals } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { Color } from "@g43/tools";
import { AdvancedPolygon2d } from "./advanced-polygon-2d.ts";
import { Polygon2dFactory } from "./polygon-2d-factory.ts";

describe("Polygon2dFactory", () => {
    const points = [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 6, y: 4 }, { x: 2, y: 4 }];

    it("returns the points unchanged by default", () => {
        const factory = new Polygon2dFactory(points);
        assertEquals(factory.getPolygon2d().points, points);
    });

    it("normalizes into 0..1 keeping the aspect ratio", () => {
        const result = new Polygon2dFactory(points, { normalized: true }).getAdvancedPolygon2d().points;
        assertEquals(result, [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 0.5 }, { x: 0, y: 0.5 }]);
    });

    it("centers and normalizes into -1..1", () => {
        const result = new Polygon2dFactory(points, { normalized: true, centered: true }).getAdvancedPolygon2d();
        assertEquals(result.getMin(), { x: -1, y: -0.5 });
        assertEquals(result.getMax(), { x: 1, y: 0.5 });
    });

    it("flags can be toggled and are applied to the source points", () => {
        const factory = new Polygon2dFactory(points);
        factory.setCentered(true).setCentered(true);
        assertEquals(factory.getAdvancedPolygon2d().points[0], { x: -2, y: -1 });
        factory.setCentered(false);
        assertEquals(factory.getAdvancedPolygon2d().points, points);
        factory.setNormalized(true).setNormalized(false);
        assertEquals(factory.getAdvancedPolygon2d().points, points);
    });

    it("handles degenerate input", () => {
        assertEquals(new Polygon2dFactory([], { normalized: true }).getAdvancedPolygon2d().points, []);
        assertEquals(
            new Polygon2dFactory([{ x: 3, y: 3 }], { normalized: true, centered: true }).getAdvancedPolygon2d().points,
            [{ x: 0, y: 0 }],
        );
        assertEquals(new Polygon2dFactory([{ x: 3, y: 3 }], { normalized: true }).getAdvancedPolygon2d().points, [
            { x: 0, y: 0 },
        ]);
    });
});

describe("AdvancedPolygon2d", () => {
    it("bounding box", () => {
        const polygon = new AdvancedPolygon2d([{ x: 1, y: -1 }, { x: -2, y: 3 }]);
        assertEquals(polygon.getMin(), { x: -2, y: -1 });
        assertEquals(polygon.getMax(), { x: 1, y: 3 });
        const empty = new AdvancedPolygon2d([]);
        assertEquals(empty.getMin(), { x: Infinity, y: Infinity });
        assertEquals(empty.getMax(), { x: -Infinity, y: -Infinity });
    });

    it("clone copies points and styles", () => {
        const polygon = new AdvancedPolygon2d([{ x: 1, y: 2 }]);
        polygon.fillColor = Color.RED;
        polygon.strokeWidth = 3;
        polygon.fillOpacity = 0.5;
        const clone = polygon.clone();
        assertNotStrictEquals(clone.points, polygon.points);
        assertEquals(clone.points, polygon.points);
        assertEquals(clone.fillColor, Color.RED);
        assertEquals(clone.strokeWidth, 3);
        assertAlmostEquals(clone.fillOpacity, 0.5);
    });
});
