import { type Circle, type DrawingObject, DrawingObjectType, type Rectangle } from "@g43/drawing";
import { Color } from "@g43/tools";
import { assert, assertEquals, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { SvgCircleElementFactory } from "./factories/svg-circle-element-factory.ts";
import { PaintSvgDrawer } from "./svg-drawer.ts";
import { SvgHolder } from "./svg-holder.ts";

describe("PaintSvgDrawer", () => {
    it("draws multiple objects of the same type", () => {
        const circles = [1, 2].map((r) => ({ type: DrawingObjectType.CIRCLE, x: r, y: r, radius: r }) as Circle);
        const rect = { type: DrawingObjectType.RECTANGLE, x: 0, y: 0, width: 3, height: 4 } as Rectangle;
        const svg = new PaintSvgDrawer().getSvgStringForObjects(20, 10, [...circles, rect]);
        assert(svg.startsWith("<svg"));
        assert(svg.includes('width="20"') && svg.includes('height="10"'));
        assert(svg.includes('<circle cx="1" cy="1" r="1"'));
        assert(svg.includes('<circle cx="2" cy="2" r="2"'));
        assert(svg.includes("<rect"));
    });

    it("throws for unsupported objects and without a DOM", () => {
        const drawer = new PaintSvgDrawer();
        assertThrows(() => drawer.getSvgStringForObjects(1, 1, [{ type: "unknown" } as unknown as DrawingObject]));
        assertThrows(() => drawer.getSvgForObjects(1, 1, []), Error, "Cannot get svg element");
    });
});

describe("SvgHolder", () => {
    it("adds styles of factories and raw children", () => {
        const holder = SvgHolder.createNew();
        holder.append(new SvgCircleElementFactory().setRadius(1));
        holder.append("<g></g>" as never);
        const svg = holder.toString();
        assert(svg.includes('<circle r="1"></circle>'));
        assert(svg.includes("<g></g>"));
        assertEquals(holder.getSvgElement, undefined);
    });
});

describe("SvgCircleElementFactory", () => {
    it("sets and reads attributes", () => {
        const circle = new SvgCircleElementFactory()
            .setCx(1)
            .setCy(2)
            .setRadius(3)
            .setPathLength(10)
            .setFillColor(Color.RED)
            .setStrokeColor("blue")
            .setStrokeWidth(2);
        assertEquals([circle.cx, circle.cy, circle.radius, circle.pathLength, circle.strokeWidth], [1, 2, 3, 10, 2]);
        assertEquals(circle.strokeColor, "blue");
        assertEquals(String(circle.fillColor).toUpperCase(), Color.RED.hex.toUpperCase());
        circle.setStrokeWidth(undefined).setFillColor(undefined);
        assert(!circle.getSvgString().includes("stroke-width"));
        assert(!circle.getSvgString().includes("fill"));
    });

    it("fromCircle and patchFrom", () => {
        const circle = SvgCircleElementFactory.fromCircle(
            { type: DrawingObjectType.CIRCLE, x: 4, y: 5, radius: 6 } as Circle,
        );
        assertEquals([circle.cx, circle.cy, circle.radius], [4, 5, 6]);
        circle.patchFrom({ radius: 7 });
        assertEquals([circle.cx, circle.cy, circle.radius], [4, 5, 7]);
        circle.patchFrom({ position: { x: 1, y: 1 } });
        assertEquals([circle.cx, circle.cy], [1, 1]);
        circle.patchFrom({ x: 2, y: 3 });
        assertEquals([circle.cx, circle.cy], [2, 3]);
        circle.patchFrom({ x: 9 });
        assertEquals(circle.cx, 2);
    });
});
