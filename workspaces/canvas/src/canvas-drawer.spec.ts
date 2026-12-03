import { Color } from "@g43/tools";
import { assert, assertEquals, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { CanvasDrawer } from "./canvas-drawer.ts";
import { renderAdvancedPolygonAtPosition } from "./canvas-shape-utils.ts";
import { DrawerUtils } from "./drawer-utils.ts";
import { StaticCanvasDrawer } from "./static-canvas-drawer.ts";

type Call = [name: string, ...args: unknown[]];

/** Canvas context recording every method call and property assignment. */
function createMockContext(width = 100, height = 50): { context: CanvasRenderingContext2D; calls: Call[] } {
    const calls: Call[] = [];
    const state: Record<string | symbol, unknown> = {
        canvas: { width, height, toDataURL: (format: string) => `data:${format}` },
        getTransform: () => ({ a: 2 }),
        measureText: (text: string) => ({ width: text.length * 5 }),
    };
    const context = new Proxy(state, {
        get(target, property) {
            if (property in target) {
                return target[property];
            }

            return (...args: unknown[]) => {
                calls.push([String(property), ...args]);
            };
        },
        set(target, property, value) {
            calls.push([`set:${String(property)}`, value]);
            target[property] = value;

            return true;
        },
    }) as unknown as CanvasRenderingContext2D;

    return { context, calls };
}

function names(calls: Call[]): string[] {
    return calls.map(([name]) => name);
}

describe("CanvasDrawer", () => {
    it("sets styles from colors and gradients", () => {
        const { context } = createMockContext();
        const drawer = new CanvasDrawer(context);
        drawer.strokeStyle = Color.RED;
        assertEquals(context.strokeStyle, Color.RED.hex);
        drawer.fillStyle = "blue";
        assertEquals(context.fillStyle, "blue");
        const gradient = { addColorStop: () => {} } as unknown as CanvasGradient;
        drawer.fillStyle = gradient;
        assertEquals(context.fillStyle, gradient);
    });

    it("paths", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        const points = [{ x: 1, y: 2 }, { x: 3, y: 4 }];

        drawer.fillPath([{ x: 0, y: 0 }], "red");
        assertEquals(calls.length, 0);

        drawer.fillPathWithOffset(points, "red", { x: 10, y: 10 });
        assertEquals(calls, [
            ["set:fillStyle", "red"],
            ["beginPath"],
            ["moveTo", 11, 12],
            ["lineTo", 13, 14],
            ["fill"],
        ]);

        calls.length = 0;
        drawer.drawPathWithOffsetAndMultiplier(points, "red", "blue", { x: 1, y: 1 }, 2, 3, true);
        assertEquals(names(calls), [
            "beginPath",
            "moveTo",
            "lineTo",
            "closePath",
            "set:fillStyle",
            "fill",
            "set:strokeStyle",
            "set:lineWidth",
            "stroke",
        ]);
        assertEquals(calls[1], ["moveTo", 3, 5]);

        calls.length = 0;
        drawer.strokePath(points, "blue");
        assert(!names(calls).includes("stroke"), "no stroke without width");
        drawer.strokePathWithOffset(points, "blue", { x: 0, y: 0 }, 1);
        assert(names(calls).includes("stroke"));
        drawer.drawPathWithOffsetAndMultiplier([], "red");
    });

    it("images", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        const image = {} as CanvasImageSource;
        drawer.drawImage(image, 1, 2);
        drawer.drawImage(image, 1, 2, 3, 4);
        assertEquals(calls, [["drawImage", image, 1, 2], ["drawImage", image, 1, 2, 3, 4]]);

        calls.length = 0;
        drawer.drawRotatedImage(image, 0, 0, 10, 20, 1);
        assertEquals(calls, [
            ["save"],
            ["translate", 5, 10],
            ["rotate", 1],
            ["drawImage", image, -5, -10, 10, 20],
            ["restore"],
        ]);

        calls.length = 0;
        drawer.drawClippedImage(image, [{ x: 0, y: 0 }, { x: 1, y: 0 }], 0, 0);
        assertEquals(calls.length, 0);
        drawer.drawClippedImage(image, [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }], 0, 0, 5, 5);
        assertEquals(names(calls), [
            "save",
            "beginPath",
            "moveTo",
            "lineTo",
            "lineTo",
            "closePath",
            "clip",
            "drawImage",
            "restore",
        ]);
    });

    it("lines", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        drawer.startDrawingLine(1, 1);
        drawer.addPointToLine(2, 2);
        drawer.addPointToLine(3, 3, false);
        assertEquals(names(calls), ["moveTo", "lineTo", "stroke", "lineTo"]);

        calls.length = 0;
        drawer.strokePolyline([[0, 0], [1, 1]], "red", 2);
        assertEquals(names(calls), ["set:strokeStyle", "set:lineWidth", "beginPath", "moveTo", "lineTo", "stroke"]);

        calls.length = 0;
        drawer.strokePolyline([[0, 0]], undefined, 0);
        drawer.strokeLine([{ x: 0, y: 0 }], undefined, 0);
        drawer.strokePolygon([[0, 0]], undefined, 0);
        assertEquals(calls.length, 0);

        drawer.strokeLine([{ x: 0, y: 0 }, { x: 1, y: 1 }], "red", 1);
        assertEquals(names(calls), ["set:lineWidth", "set:strokeStyle", "beginPath", "moveTo", "lineTo", "stroke"]);

        calls.length = 0;
        drawer.strokePolygon([[0, 0], [1, 0], [1, 1]], "red", 1);
        assertEquals(names(calls).slice(-2), ["closePath", "stroke"]);

        calls.length = 0;
        drawer.drawLine(0, 0, 1, 1, undefined, 0);
        assertEquals(calls.length, 0);
    });

    it("drawCross draws both diagonals of the box", () => {
        const { context, calls } = createMockContext();
        new CanvasDrawer(context).drawCross(10, 20, 5, 6);
        const segments = calls.filter(([name]) => name === "moveTo" || name === "lineTo");
        assertEquals(segments, [
            ["moveTo", 10, 20],
            ["lineTo", 15, 26],
            ["moveTo", 15, 20],
            ["lineTo", 10, 26],
        ]);
    });

    it("drawArrow draws a line and a head ending at the target", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        drawer.drawArrow(0, 0, 0, 0);
        assertEquals(calls.length, 0);

        drawer.drawArrow(0, 0, 20, 0, "red", 2, 6, 5);
        assertEquals(calls.filter(([name]) => name === "moveTo" || name === "lineTo"), [
            ["moveTo", 0, 0],
            ["lineTo", 15, 0],
            ["moveTo", 20, 0],
            ["lineTo", 15, 3],
            ["lineTo", 15, -3],
        ]);
        assertEquals(names(calls).slice(-2), ["closePath", "fill"]);
    });

    it("texts", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        const font = { font: "arial", fontColor: "black", fontSize: 10 };

        drawer.drawText("a", 0, 0, 100, 20, { ...font, horizontalAlign: "center", verticalAlign: "center" });
        assertEquals(calls.at(-1), ["fillText", "a", 50, 10, 100]);
        assertEquals(context.textAlign, "center");
        assertEquals(context.textBaseline, "middle");

        drawer.drawText("b", 0, 0, 100, 20, { ...font, horizontalAlign: "right", verticalAlign: "bottom" });
        assertEquals(calls.at(-1), ["fillText", "b", 100, 20, 100]);

        drawer.drawText("r", 0, 0, 100, 20, {
            ...font,
            horizontalAlign: "left",
            verticalAlign: "top",
            rotation: 1,
        });
        assertEquals(names(calls).slice(-5), ["save", "translate", "rotate", "fillText", "restore"]);

        calls.length = 0;
        drawer.drawTexts(["a", "b"], 0, 0, 100, 20, { ...font, horizontalAlign: "left", verticalAlign: "top" });
        assertEquals(calls.filter(([name]) => name === "fillText"), [
            ["fillText", "a", 0, 0, 100],
            ["fillText", "b", 0, 10, 100],
        ]);

        calls.length = 0;
        drawer.drawSimpleTexts(["a", "b"], 1, 2, font);
        drawer.drawTextSimple("c", 1, 2, font);
        drawer.fillText("d", 1, 2);
        assertEquals(calls.filter(([name]) => name === "fillText").length, 4);
        assertEquals(context.font, "10px arial");

        calls.length = 0;
        drawer.fillVerticalText("v", 1, 2);
        assertEquals(calls[2], ["rotate", -Math.PI / 2]);
    });

    it("drawStaticTextWithinGrid positions the box at canvas edges in a clear transform", () => {
        const { context, calls } = createMockContext(200, 100);
        const drawer = new CanvasDrawer(context);
        drawer.drawStaticTextWithinGrid(["abcd", "ab"], "right", "bottom", undefined, undefined, { padding: 5 });
        const width = 4 * 7.5 + 10;
        const height = 12 * 2 + 10;
        assertEquals(calls[0], ["resetTransform"]);
        assertEquals(calls.find(([name]) => name === "fillRect"), [
            "fillRect",
            Math.round(200 - width),
            100 - height,
            width,
            height,
        ]);
        assertEquals(calls.at(-1), ["setTransform", { a: 2 }]);

        calls.length = 0;
        drawer.drawStaticTextWithinGrid(["a"], "left", "top", 10, 10);
        assertEquals(calls.find(([name]) => name === "fillRect"), ["fillRect", 0, 0, 10, 10]);
        drawer.drawStaticTextWithinGrid(["a"], 3, 4, 10, 10);
        assertEquals(calls.findLast(([name]) => name === "fillRect"), ["fillRect", 3, 4, 10, 10]);
    });

    it("rectangles", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        assertEquals(drawer.fillRect(0, 0, 1, 1, "red"), drawer);
        drawer.fillRectangles([[0, 0, 1, 1], [2, 2, 1, 1]], "red");
        assertEquals(calls.filter(([name]) => name === "fillRect").length, 3);

        calls.length = 0;
        drawer.strokeRectangles([[0, 0, 1, 1]], "red", 0);
        assertEquals(names(calls), ["set:strokeStyle"]);
        drawer.strokeRectangles([[0, 0, 1, 1]], undefined, 2);
        drawer.strokeRect(0, 0, 1, 1, "red", 1);
        drawer.strokeRectVec({ x: 0, y: 0 }, { x: 1, y: 1 });
        assertEquals(calls.filter(([name]) => name === "strokeRect").length, 3);

        calls.length = 0;
        drawer.fillRectWithHole(0, 0, 10, 10, 2, 2, 5, 5, Color.BLACK);
        assertEquals(calls.at(-1), ["fill", "evenodd"]);
        assertEquals(context.fillStyle, Color.BLACK.hex);

        calls.length = 0;
        drawer.fillRotatedRect(0, 0, 2, 2, 0, "red");
        drawer.strokeRotatedRect(0, 0, 2, 2, Math.PI, "red", 1);
        drawer.strokeRotatedRect(0, 0, 2, 2, Math.PI, "red", 0);
        assertEquals(names(calls).filter((name) => name === "fill" || name === "stroke"), ["fill", "stroke"]);

        calls.length = 0;
        drawer.fillRoundedRect(0, 0, 10, 10, 2, "red");
        drawer.strokeRoundedRect(0, 0, 10, 10, [1, 2, 3, 4], "red", 1);
        drawer.strokeRoundedRect(0, 0, 10, 10, { tl: 2 }, "red", 0);
        assertEquals(names(calls).filter((name) => name === "fill" || name === "stroke"), ["fill", "stroke"]);
        assertEquals(calls.filter(([name]) => name === "quadraticCurveTo").length, 8);
    });

    it("arcs", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        drawer.fillArcByCenterAndRadius(10, 10, 5, "red");
        assertEquals(calls.find(([name]) => name === "arc"), ["arc", 10, 10, 5, 0, Math.PI * 2]);

        calls.length = 0;
        drawer.fillArcByCenter(10, 10, 10, 4);
        assertEquals(calls.find(([name]) => name === "ellipse"), ["ellipse", 10, 10, 5, 2, 0, 0, Math.PI * 2]);

        calls.length = 0;
        drawer.fillArc(0, 0, 10, 10, "red", 2);
        assertEquals(calls.filter(([name]) => name === "arc").length, 2);
        assertThrows(() => drawer.fillArc(0, 0, 10, 5, "red", 2));

        calls.length = 0;
        drawer.strokeArcByCenterAndRadius(0, 0, 1, "red", 1);
        drawer.strokeArcByCenter(0, 0, 2, 4);
        drawer.strokeArc(0, 0, 1, 1, "red", 0);
        assertEquals(calls.filter(([name]) => name === "stroke").length, 2);

        calls.length = 0;
        drawer.fillDots([[1, 1], [2, 2]], "red", 3);
        assertEquals(calls.filter(([name]) => name === "arc").length, 2);
        drawer.fillPolygon([[0, 0], [1, 0], [1, 1]], "red");
        assertEquals(calls.at(-1), ["fill"]);
    });

    it("grids", () => {
        const { context, calls } = createMockContext(30, 20);
        const drawer = new CanvasDrawer(context);
        drawer.strokeGrid({ x: 2, y: 1 }, 10, "red", 0);
        assertEquals(names(calls), ["set:strokeStyle"]);

        calls.length = 0;
        drawer.strokeGrid({ x: 2, y: 1 }, { x: 10, y: 5 }, undefined, 1, { x: 1, y: 1 });
        // 3 vertical + 2 horizontal lines
        assertEquals(calls.filter(([name]) => name === "moveTo").length, 5);
        assertEquals(calls.find(([name]) => name === "lineTo"), ["lineTo", 1, 6]);

        calls.length = 0;
        drawer.drawFullCanvasGrid(0, 0, 10, 2, 3);
        assertEquals(calls.filter(([name]) => name === "moveTo").length, 5);
        assertEquals(calls[2], ["lineTo", 0, 20]);
        assertEquals(calls.at(-2), ["lineTo", 30, 10]);
    });

    it("transforms and misc", () => {
        const { context, calls } = createMockContext();
        const drawer = new CanvasDrawer(context);
        assertThrows(() =>
            drawer.drawInOffsetTransform(5, 6, () => {
                throw new Error("fail");
            })
        );
        assertEquals(calls, [["translate", 5, 6], ["translate", -5, -6]]);

        calls.length = 0;
        assertThrows(() =>
            drawer.drawInClearTransform(() => {
                throw new Error("fail");
            })
        );
        assertEquals(calls, [["resetTransform"], ["setTransform", { a: 2 }]]);

        assertEquals(drawer.toUrl("image/jpeg"), "data:image/jpeg");

        calls.length = 0;
        drawer.clear();
        assertEquals(calls, [["save"], ["resetTransform"], ["clearRect", 0, 0, 100, 50], ["restore"]]);
    });
});

describe("StaticCanvasDrawer", () => {
    it("clear variants", () => {
        const { context, calls } = createMockContext(10, 10);
        StaticCanvasDrawer.clear(context, false, "red");
        assertEquals(calls, [["set:fillStyle", "red"], ["fillRect", 0, 0, 10, 10]]);

        calls.length = 0;
        StaticCanvasDrawer.clear(context, { avgScale: 2, offset: { x: 3, y: 4 } });
        assertEquals(calls, [["resetTransform"], ["clearRect", 0, 0, 10, 10], ["setTransform", 2, 0, 0, 2, 3, 4]]);
    });

    it("arcs set the right style", () => {
        const { context, calls } = createMockContext();
        StaticCanvasDrawer.strokeArc(context, 1, 2, 3, 1, "red");
        assertEquals(context.strokeStyle, "red");
        StaticCanvasDrawer.strokeArc(context, 1, 2, 3, 0, "red");
        StaticCanvasDrawer.fillArc(context, 1, 2, 3, "blue");
        assertEquals(context.fillStyle, "blue");
        assertEquals(calls.filter(([name]) => name === "arc").length, 2);
    });

    it("drawArrow", () => {
        const { context, calls } = createMockContext();
        StaticCanvasDrawer.drawArrow(context, 0, 0, 10, 0, 2, {
            drawLineWidth: 1,
            arrowColor: "red",
            toPositionIsTop: true,
        });
        assertEquals(calls.slice(0, 5), [
            ["set:strokeStyle", "red"],
            ["set:lineWidth", 1],
            ["beginPath"],
            ["moveTo", 0, 0],
            ["lineTo", 8, 0],
        ]);
        // tip of the head is at the target
        assertEquals(calls[7], ["moveTo", 10, 0]);
        assertEquals(calls.at(-1), ["fill"]);

        calls.length = 0;
        StaticCanvasDrawer.drawArrow(context, 0, 0, 10, 0, 2);
        assertEquals(calls.at(-1), ["closePath"]);
    });

    it("fillRotatedText without angle", () => {
        const { context, calls } = createMockContext();
        StaticCanvasDrawer.fillRotatedText(context, "a", 1, 2);
        assertEquals(calls, [["fillText", "a", 1, 2, undefined]]);
    });
});

describe("DrawerUtils", () => {
    it("extractColor", () => {
        assertEquals(DrawerUtils.extractColor("red"), "red");
        assertEquals(DrawerUtils.extractColor(Color.WHITE), Color.WHITE.hex);
    });

    it("makeRotatedRect rotates around the center", () => {
        const { context, calls } = createMockContext();
        DrawerUtils.makeRotatedRect(context, 0, 0, 2, 2, Math.PI);
        const [, x, y] = calls[0] as [string, number, number];
        assertEquals([Math.round(x), Math.round(y)], [2, 2]);
    });

    it("path helpers ignore empty input", () => {
        const { context, calls } = createMockContext();
        DrawerUtils.makePath(context, []);
        DrawerUtils.makePathFromNumbers(context, []);
        assertEquals(calls.length, 0);
        DrawerUtils.makePath(context, [{ x: 1, y: 1 }, { x: 2, y: 2 }], undefined, 3);
        assertEquals(calls, [["moveTo", 3, 3], ["lineTo", 6, 6]]);
    });
});

describe("renderAdvancedPolygonAtPosition", () => {
    it("fills and strokes relative to min", () => {
        const { context, calls } = createMockContext();
        renderAdvancedPolygonAtPosition(
            {
                points: [{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 6, y: 6 }],
                fillColor: "red",
                strokeColor: "blue",
            } as never,
            context,
            { x: 5, y: 5 },
        );
        assertEquals(calls[1], ["moveTo", 0, 0]);
        assert(names(calls).includes("fill") && names(calls).includes("stroke"));

        calls.length = 0;
        renderAdvancedPolygonAtPosition({ points: [] } as never, context, { x: 0, y: 0 });
        assertEquals(calls.length, 0);
    });
});
