import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import {
    type DrawerPolyline,
    DrawingObjectType,
    type Ellipse,
    type LinearGradient,
    type Polygon2d,
} from "@g43/drawing";
import { Color } from "@g43/tools";
import { SvgArcElementFactory } from "./svg-arc-element-factory.ts";
import { SvgGradientFactory } from "./svg-gradient-factory.ts";
import { SvgPathElementFactory } from "./svg-path-element-factory.ts";
import { SvgPolygonElementFactory } from "./svg-polygon-element-factory.ts";
import { SvgPolylineElementFactory } from "./svg-polyline-element-factory.ts";
import { SvgTextElementFactory } from "./svg-text-element-factory.ts";
import { SvgPieDiagram } from "../diagrams/svg-pie-diagram.ts";

const attribute = (svg: string, name: string) => svg.match(new RegExp(`${name}="([^"]*)"`))?.[1];

describe("SvgTextElementFactory", () => {
    it("has the TEXT type", () => {
        expect(new SvgTextElementFactory().type).toBe(DrawingObjectType.TEXT);
    });

    it("sets all text attributes", () => {
        const text = SvgTextElementFactory.from({
            type: DrawingObjectType.TEXT,
            x: 1,
            y: 2,
            text: "a < b",
            fillColor: "red",
            strokeColor: "blue",
            weight: "bold",
            font: "Arial",
            fontSize: 12,
            verticalAlign: "top",
            horizontalAlign: "right",
        });
        const svg = text.getSvgString();
        expect(svg).toContain(">a &lt; b</text>");
        expect(text.x).toBe(1);
        expect(text.y).toBe(2);
        expect(text.text).toBe("a < b");
        expect(text.fillColor).toBe("red");
        expect(text.strokeColor).toBe("blue");
        expect(text.fontWeight).toBe("bold");
        expect(text.fontSize).toBe("12px");
        expect(text.verticalAlign).toBe("hanging");
        expect(text.horizontalAlign).toBe("end");
        expect(attribute(svg, "font-family")).toBe("Arial");
    });

    it("alignment variants and sizes", () => {
        const text = new SvgTextElementFactory();
        expect(text.setHorizontalAlign("start").horizontalAlign).toBe("start");
        expect(text.setHorizontalAlign("middle").horizontalAlign).toBe("middle");
        expect(text.setVerticalAlign("central").verticalAlign).toBe("central");
        expect(text.setVerticalAlign("bottom").verticalAlign).toBe("baseline");
        expect(text.setVerticalAlign("middle").verticalAlign).toBe("middle");
        expect(text.setWeight(600).fontWeight).toBe("600");
        expect(text.setFontSize("2em").fontSize).toBe("2em");
        text.setSize(30, 40).setWidth(50).setHeight(60).setX(7).setY(8).setPosition({ x: 9, y: 10 });
        expect([text.width, text.height, text.x, text.y]).toEqual([50, 60, 9, 10]);
        expect(text.setStrokeWidth(3).strokeWidth).toBe(3);
    });
});

describe("SvgPolylineElementFactory / SvgPolygonElementFactory", () => {
    it("builds path data", () => {
        expect(SvgPolylineElementFactory.getPathFromPoints([])).toBe("");
        expect(SvgPolylineElementFactory.getPathFromPoints([{ x: 1, y: 2 }])).toBe("M1 2");
        expect(SvgPolylineElementFactory.getPathFromPoints([{ x: 1, y: 2 }, { x: 3, y: 4 }])).toBe("M1 2L3 4");
        expect(SvgPolygonElementFactory.getPathFromPoints([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }]))
            .toBe("M0 0L1 0 1 1Z");
    });

    it("polyline accepts tuples and appends points", () => {
        const polyline = SvgPolylineElementFactory.fromPoints([[0, 0], { x: 1, y: 1 }]).addPoints([2, 2]);
        const svg = polyline.getSvgString();
        expect(attribute(svg, "d")).toBe("M0 0L1 1 2 2");
        expect(attribute(svg, "fill")).toBe("none");
        expect(polyline.setStrokeWidth(2).setPathLength(10).pathLength).toBe(10);
        polyline.setFrom(
            {
                type: DrawingObjectType.POLYLINE,
                points: [{ x: 5, y: 5 }],
                strokeColor: "red",
            } as unknown as DrawerPolyline,
        );
        expect(attribute(polyline.getSvgString(), "d")).toBe("M5 5");
        expect(polyline.strokeColor).toBe("red");
        expect(polyline.strokeWidth).toBe(2);
    });

    it("polygon from a drawing object", () => {
        const polygon = SvgPolygonElementFactory.fromPolygon({
            type: DrawingObjectType.POLYGON,
            points: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }],
            fillColor: "green",
            strokeColor: "black",
            strokeWidth: 3,
        } as unknown as Polygon2d);
        const svg = polygon.getSvgString();
        expect(attribute(svg, "d")).toBe("M0 0L2 0 1 1Z");
        expect(polygon.fillColor).toBe("green");
        expect(polygon.strokeWidth).toBe(3);
        expect(polygon.type).toBe(DrawingObjectType.POLYGON);
        polygon.addPoints([3, 3]);
        expect(attribute(polygon.getSvgString(), "d")).toBe("M0 0L2 0 1 1 3 3Z");
    });

    it("path factory", () => {
        const path = new SvgPathElementFactory().setFillColor(new Color(255, 0, 0)).setPathLength(5);
        expect(path.type).toBe(DrawingObjectType.PATH);
        expect(path.pathLength).toBe(5);
        expect(attribute(path.getSvgString(), "fill")).toBe("#FF0000");
    });
});

describe("SvgArcElementFactory", () => {
    it("full circle", () => {
        const arc = new SvgArcElementFactory().setCenter(10, 20).setOuterRadius(5);
        expect(arc.isFullArc()).toBe(true);
        expect(attribute(arc.getSvgString(), "d")).toBe("M 10 20 m -5, 0 a 5,5 0 1,0 10,0 a 5,5 0 1,0 -10,0");
    });

    it("ring", () => {
        const arc = new SvgArcElementFactory().setCenter(0, 0).setOuterRadius(10).setInnerRadius(5);
        expect(attribute(arc.getSvgString(), "d")).toContain("A 5 5 0 1 1");
    });

    it("uses the large-arc flag for slices bigger than a half circle", () => {
        const small = new SvgArcElementFactory().setStartAngle(Math.PI / 2).setEndAngle(0);
        const big = new SvgArcElementFactory().setStartAngle(Math.PI * 1.5).setEndAngle(0);
        expect(attribute(small.getSvgString(), "d")).toContain(" 0 0,0 ");
        expect(attribute(big.getSvgString(), "d")).toContain(" 0 1,0 ");
        expect(attribute(big.setInnerRadius(10).getSvgString(), "d")).toContain(" 0 1,1 ");
    });

    it("converts ellipses like the canvas drawer (top-left position, full size)", () => {
        const arc = SvgArcElementFactory.fromEllipse({
            type: DrawingObjectType.ARC,
            x: 10,
            y: 20,
            width: 40,
            height: 40,
            innerWidth: 20,
            innerHeight: 20,
            rotation: 0,
            startAngle: 0,
            endAngle: Math.PI,
            fillColor: "red",
            strokeColor: "blue",
            strokeWidth: 2,
        } as unknown as Ellipse);
        expect([arc.cx, arc.cy, arc.outerRadius, arc.innerRadius]).toEqual([30, 40, 20, 10]);
        expect([arc.startAngle, arc.endAngle]).toEqual([0, Math.PI]);
        expect(arc.strokeWidth).toBe(2);

        arc.patchFrom({ startAngle: 1 });
        expect(arc.startAngle).toBe(1);
        expect(arc.strokeWidth).toBe(2);
        expect(arc.cx).toBe(30);
    });
});

describe("SvgGradientFactory", () => {
    it("creates linear gradients with unique ids", () => {
        const gradient: LinearGradient = {
            startPoint: { x: 0, y: 0 },
            endPoint: { x: 100, y: 0 },
            steps: [{ value: "0", color: "red" }, { value: "1", color: new Color(0, 0, 255) }],
        };
        const [idA, contentA] = SvgGradientFactory.createGradient(gradient);
        const [idB] = SvgGradientFactory.createGradient(gradient);
        expect(idA).not.toBe(idB);
        expect(contentA).toContain(`id="${idA}"`);
        expect(contentA).toContain(`<stop offset="0" stop-color="red" />`);
        expect(contentA).toContain(`stop-color="#0000FF"`);
    });
});

describe("SvgPieDiagram", () => {
    it("is deterministic and renders one slice per item", () => {
        const data = [1, 1, { value: 2, label: "Big", color: "red" }];
        // hover class names come from a global counter, everything else must be equal
        const render = () =>
            new SvgPieDiagram(data, { x: 50, y: 50 }, 40).getWrapperProxy().outerHTML
                .replace(/hover-able-element-\d+/g, "hover");
        const a = render();
        expect(a).toBe(render());
        expect(a).toContain("<style>");
        expect(a.match(/<path/g)?.length).toBe(3);
        expect(a).toContain(`title="Big"`);
        expect(a).toContain(`title="Item 0"`);
    });
});
