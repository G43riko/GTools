import { assert, assertEquals, assertThrows } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { CanvasDrawer } from "@g43/canvas";
import { SimpleVector } from "@g43/math";
import { Color } from "@g43/tools";
import { DelaunatorHolder } from "../common/delaunator-holder.ts";
import { DelaunatorHolderRenderer } from "../common/delaunator-holder-renderer.ts";
import { JitterGrid } from "../common/jitter-grid.ts";
import { JitterCanvasRendererGrid } from "../common/jitter-grid-canvas-renderer.ts";
import { AbstractStaticMapGenerator } from "../common/static-map-generator.ts";
import { Voronoi } from "../common/voronoi/voronoi.ts";
import { VoronoiTexture } from "../common/voronoi/voronoi-texture.ts";
import { StaticWorldCanvasRenderer } from "../static-world-canvas-renderer.ts";
import { StaticWorldGenerator } from "../static-world-generator.ts";
import { StaticMapRenderer } from "./canvas/static-map-renderer.ts";
import { VoronoiCanvasRenderer } from "./canvas/voronoi-canvas-renderer.ts";
import { VoronoiDataCanvasRenderer } from "./canvas/voronoi-data-canvas-renderer.ts";
import { VoronoiDataCanvasRendererOld } from "./canvas/voronoi-data-canvas-renderer.baseline.ts";
import { VoronoiSvgRenderer } from "./svg/voronoi-svg-renderer.ts";

type Call = [name: string, ...args: unknown[]];

interface MockCanvas {
    width: number;
    height: number;
    calls: Call[];
    getContext(): CanvasRenderingContext2D;
}

/** Canvas whose context records every method call and property assignment. */
function createMockCanvas(width = 0, height = 0): MockCanvas {
    const calls: Call[] = [];
    const canvas: MockCanvas = {
        width,
        height,
        calls,
        getContext: () => context,
    };
    const state: Record<string | symbol, unknown> = {
        canvas,
        imageSmoothingEnabled: true,
        createImageData: (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
        getTransform: () => ({}),
    };
    const context = new Proxy(state, {
        get(target, property) {
            if (property in target) {
                return target[property];
            }

            return (...args: unknown[]) => calls.push([String(property), ...args]);
        },
        set(target, property, value) {
            calls.push([`set:${String(property)}`, value]);
            target[property] = value;

            return true;
        },
    }) as unknown as CanvasRenderingContext2D;

    return canvas;
}

function count(calls: Call[], name: string): number {
    return calls.filter(([callName]) => callName === name).length;
}

class CheckerGenerator extends AbstractStaticMapGenerator<number | undefined> {
    public constructor(x: number, y: number) {
        super(SimpleVector.create2(x, y));
    }

    public getTileFor(x: number, y: number): number | undefined {
        if (x === 0 && y === 0) {
            return undefined;
        }

        return (x + y) % 2;
    }
}

function createVoronoi() {
    const jitter = JitterGrid.createJitterGrid({ x: 5, y: 4 }, 10, 3);
    const holder = DelaunatorHolder.fromJitter(jitter);

    return { jitter, holder, voronoi: Voronoi.fromDelaunator(holder.delaunator) };
}

describe("StaticMapRenderer", () => {
    const colors = [Color.RED, undefined];
    const colorProvider = (value: number | undefined) => colors[value ?? 0];

    it("direct mode resizes the canvas and skips missing tiles and colors", () => {
        const canvas = createMockCanvas();
        const result = new StaticMapRenderer().renderGenerator(new CheckerGenerator(3, 2), colorProvider, {
            canvas: canvas as unknown as HTMLCanvasElement,
            tileSize: { x: 2, y: 3 },
        });
        assertEquals(result, canvas as unknown as HTMLCanvasElement);
        assertEquals([canvas.width, canvas.height], [6, 6]);
        // tiles (2,0) and (1,1) are red, (0,0) is undefined and the rest has no color
        assertEquals(canvas.calls.filter(([name]) => name === "fillRect"), [
            ["fillRect", 4, 0, 2, 3],
            ["fillRect", 2, 3, 2, 3],
        ]);
    });

    it("image-data mode writes pixels at their own position", () => {
        const target = createMockCanvas(10, 10);
        const helper = createMockCanvas();
        new StaticMapRenderer().renderGenerator(new CheckerGenerator(3, 2), colorProvider, {
            context: target.getContext(),
            canvasSize: { x: 30, y: 20 },
            mode: "image-data",
            createCanvas: () => helper as unknown as HTMLCanvasElement,
        });
        assertEquals([target.width, target.height], [10, 10]);
        const put = helper.calls.find(([name]) => name === "putImageData")!;
        const pixels = (put[1] as ImageData).data;
        const redAt = (x: number, y: number) =>
            pixels[(y * 3 + x) * 4] === Color.RED.red && pixels[(y * 3 + x) * 4 + 3];
        assert(redAt(2, 0));
        assert(redAt(1, 1));
        assertEquals(pixels[(1 * 3 + 0) * 4 + 3], 0);
        assertEquals(target.calls.filter(([name]) => name.startsWith("set:imageSmoothing")), [
            ["set:imageSmoothingEnabled", false],
            ["set:imageSmoothingEnabled", true],
        ]);
        assertEquals(target.calls.find(([name]) => name === "drawImage")?.slice(2), [0, 0, 30, 20]);
    });

    it("small-canvas mode draws 1x1 tiles and scales them", () => {
        const target = createMockCanvas();
        const helper = createMockCanvas();
        new StaticMapRenderer().renderGenerator(new CheckerGenerator(3, 2), colorProvider, {
            context: target.getContext(),
            mode: "small-canvas",
            createCanvas: () => helper as unknown as HTMLCanvasElement,
        });
        assertEquals([helper.width, helper.height], [3, 2]);
        assertEquals(helper.calls.filter(([name]) => name === "fillRect")[0], ["fillRect", 2, 0, 1, 1]);
        assertEquals(count(target.calls, "drawImage"), 1);
    });

    it("throws without a context", () => {
        assertThrows(() => new StaticMapRenderer().renderGenerator(new CheckerGenerator(1, 1), colorProvider, {}));
    });
});

describe("VoronoiDataCanvasRenderer", () => {
    const data = VoronoiTexture.generateVoronoiData(16, 8, 5, 2);

    it("matches the previous implementation", () => {
        for (const color of [undefined, Color.GREEN]) {
            const current = VoronoiDataCanvasRenderer.getImageDataFromVoronoiData(data, color);
            const old = Uint8ClampedArray.from(VoronoiDataCanvasRendererOld.getImageDataFromVoronoiData(data, color));
            assertEquals(current, old);
        }
    });

    it("renders into a canvas", () => {
        const canvas = createMockCanvas();
        VoronoiDataCanvasRenderer.createCanvasFromVoronoiData(data, undefined, canvas as unknown as HTMLCanvasElement);
        assertEquals([canvas.width, canvas.height], [16, 8]);
        assertEquals(count(canvas.calls, "putImageData"), 1);

        const broken = { getContext: () => null } as unknown as HTMLCanvasElement;
        assertThrows(() => VoronoiDataCanvasRenderer.createCanvasFromVoronoiData(data, undefined, broken));
    });
});

describe("Voronoi renderers", () => {
    const { jitter, holder, voronoi } = createVoronoi();
    const closedCells = voronoi.getCellsVertices().filter((cell) => cell.length >= 3).length;

    it("VoronoiCanvasRenderer", () => {
        const canvas = createMockCanvas();
        const context = canvas.getContext();
        const renderer = new VoronoiCanvasRenderer(voronoi);

        renderer.renderCells(context, "red", 2);
        assertEquals(count(canvas.calls, "closePath"), closedCells);
        assertEquals(count(canvas.calls, "stroke"), 1);

        canvas.calls.length = 0;
        renderer.renderVertices(context, 1, "blue");
        assertEquals(count(canvas.calls, "arc"), voronoi.vertices.p.length);

        canvas.calls.length = 0;
        renderer.renderCellVertices(context);
        renderer.renderCellVertices(context, () => "green");
        assertEquals(count(canvas.calls, "fill"), 2 * voronoi.cells.v.filter((cell) => cell.length >= 3).length);
        assertEquals(context.fillStyle, "green");
    });

    it("VoronoiSvgRenderer", () => {
        const group = new VoronoiSvgRenderer(voronoi).renderCells();
        const html = group.outerHTML;
        assertEquals(html.match(/<path/g)?.length, voronoi.getCellsVertices().length);
    });

    it("DelaunatorHolderRenderer", () => {
        const canvas = createMockCanvas();
        const context = canvas.getContext();
        const renderer = new DelaunatorHolderRenderer(holder);
        const triangles = holder.delaunator.triangles.length / 3;

        renderer.fillVertices(context, 1, "red");
        assertEquals(count(canvas.calls, "arc"), holder.vertices.length);

        canvas.calls.length = 0;
        renderer.fillHalfEdges(context, 1, "red");
        assert(count(canvas.calls, "arc") > 0);

        canvas.calls.length = 0;
        renderer.drawEdges(context, 1, "red");
        assertEquals(canvas.calls.find(([name]) => name === "beginPath" || name === "moveTo")?.[0], "beginPath");
        assertEquals(count(canvas.calls, "closePath"), triangles);

        canvas.calls.length = 0;
        renderer.fillTriangles(context, "red");
        assertEquals(canvas.calls[1], ["beginPath"]);
        assertEquals(count(canvas.calls, "fill"), 1);

        canvas.calls.length = 0;
        renderer.fillTriangleCenters(context, 1, "red");
        assertEquals(count(canvas.calls, "arc"), triangles);

        canvas.calls.length = 0;
        renderer.fillAreas(new CanvasDrawer(context));
        assert(count(canvas.calls, "fill") > 0);

        canvas.calls.length = 0;
        JitterCanvasRendererGrid.renderGrid(jitter, new CanvasDrawer(context), "red", 1);
        assertEquals(count(canvas.calls, "arc"), jitter.grid.length);
        assertEquals(count(canvas.calls, "stroke"), 1);
    });

    it("StaticWorldCanvasRenderer colors cells by biome", () => {
        const generator = new StaticWorldGenerator({ seed: 1, width: 4, height: 4, biomes: ["sea", "land"] });
        const world = generator.generateHolder();
        const canvas = createMockCanvas();
        new StaticWorldCanvasRenderer(world).renderBiomes(
            new CanvasDrawer(canvas.getContext()),
            new Map([["sea", "blue"]]),
        );
        const fills = canvas.calls.filter(([name]) => name === "set:fillStyle").map(([, value]) => value);
        assert(fills.length > 0);
        assert(fills.every((value) => value === "blue" || value === "pink"));
    });
});
