import { assertEquals, assertRejects, assertThrows } from "@std/assert";
import { afterEach, beforeEach, describe, it } from "@std/testing/bdd";
import {
    canvasToImage,
    getAverageColorFromImage,
    imageAsPromise,
    imageToCanvas,
    imageToContext,
    loadImage,
    loadImageAnd,
    pixelizeImage,
    serializeImage,
} from "./image-utils.ts";

type Call = [name: string, ...args: unknown[]];

class FakeImage {
    public src = "";
    public width = 4;
    public height = 2;
    public complete = true;
    public dataset: Record<string, string> = {};
    public readonly listeners = new Map<string, Set<(event: Event) => void>>();

    public addEventListener(type: string, callback: (event: Event) => void): void {
        const set = this.listeners.get(type) ?? new Set();
        set.add(callback);
        this.listeners.set(type, set);
    }

    public removeEventListener(type: string, callback: (event: Event) => void): void {
        this.listeners.get(type)?.delete(callback);
    }

    public dispatch(type: string): void {
        for (const callback of [...(this.listeners.get(type) ?? [])]) {
            callback({ type } as Event);
        }
    }

    public listenerCount(): number {
        let count = 0;
        for (const set of this.listeners.values()) {
            count += set.size;
        }

        return count;
    }
}

class FakeCanvas {
    public width = 0;
    public height = 0;
    public readonly calls: Call[] = [];
    public contextAvailable = true;
    /** RGBA pixels returned by `getImageData`. */
    public pixels = new Uint8ClampedArray(0);

    public getContext(): CanvasRenderingContext2D | null {
        if (!this.contextAvailable) {
            return null;
        }
        const calls = this.calls;
        const canvas = this as unknown as HTMLCanvasElement;

        return new Proxy({}, {
            get: (_, property) => {
                if (property === "canvas") {
                    return canvas;
                }
                if (property === "getImageData") {
                    return () => ({ data: this.pixels });
                }

                return (...args: unknown[]) => calls.push([String(property), ...args]);
            },
            set: (_, property, value) => {
                calls.push([`set:${String(property)}`, value]);

                return true;
            },
        }) as CanvasRenderingContext2D;
    }

    public toDataURL(format = "image/png"): string {
        this.calls.push(["toDataURL", format]);

        return `data:${format};${this.width}x${this.height}`;
    }
}

const created: { canvases: FakeCanvas[]; images: FakeImage[] } = { canvases: [], images: [] };
let previousDocument: unknown;

function image(): HTMLImageElement & FakeImage {
    return new FakeImage() as unknown as HTMLImageElement & FakeImage;
}

describe("image-utils", () => {
    beforeEach(() => {
        created.canvases = [];
        created.images = [];
        previousDocument = (globalThis as { document?: unknown }).document;
        (globalThis as { document?: unknown }).document = {
            createElement(tag: string) {
                if (tag === "canvas") {
                    const canvas = new FakeCanvas();
                    created.canvases.push(canvas);

                    return canvas;
                }
                const img = new FakeImage();
                created.images.push(img);

                return img;
            },
        };
    });

    afterEach(() => {
        (globalThis as { document?: unknown }).document = previousDocument;
    });

    it("loadImage and canvasToImage", () => {
        assertEquals(loadImage("a.png").src, "a.png");
        const canvas = new FakeCanvas();
        canvas.width = 3;
        canvas.height = 5;
        const result = canvasToImage(canvas as unknown as HTMLCanvasElement, "image/jpeg");
        assertEquals(result.src, "data:image/jpeg;3x5");
        assertEquals([result.width, result.height], [3, 5]);
        assertEquals(canvas.calls.filter(([name]) => name === "toDataURL").length, 1);
    });

    it("pixelizeImage fills blocks with the top-left pixel color", () => {
        const canvas = new FakeCanvas();
        canvas.pixels = new Uint8ClampedArray(4 * 2 * 4);
        canvas.pixels.set([255, 0, 0, 255], 0);
        canvas.pixels.set([0, 255, 0, 51], 2 * 4);
        const result = pixelizeImage(image(), 2, canvas as unknown as HTMLCanvasElement);
        assertEquals(canvas.calls.filter(([name]) => name.startsWith("set:fillStyle")), [
            ["set:fillStyle", "rgba(255,0,0,1)"],
            ["set:fillStyle", "rgba(0,255,0,0.2)"],
        ]);
        assertEquals(canvas.calls.filter(([name]) => name === "fillRect"), [
            ["fillRect", 0, 0, 2, 2],
            ["fillRect", 2, 0, 2, 2],
        ]);
        assertEquals(result.src, "data:image/png;4x2");

        const broken = new FakeCanvas();
        broken.contextAvailable = false;
        assertThrows(() => pixelizeImage(image(), 2, broken as unknown as HTMLCanvasElement));
    });

    it("getAverageColorFromImage", () => {
        const notLoaded = image();
        notLoaded.complete = false;
        assertThrows(() => getAverageColorFromImage(notLoaded), Error, "not loaded");

        const source = image();
        const originalCreate = (globalThis as unknown as { document: Document }).document.createElement;
        (globalThis as unknown as { document: { createElement: unknown } }).document.createElement = (
            tag: string,
        ) => {
            const element = originalCreate(tag as "canvas") as unknown as FakeCanvas;
            element.pixels = new Uint8ClampedArray([0, 0, 0, 0, 100, 200, 50, 255]);

            return element;
        };
        assertEquals(getAverageColorFromImage(source), [50, 100, 25, 127.5]);
    });

    it("serializeImage and imageToCanvas", () => {
        assertEquals(serializeImage(image()), "data:image/png;4x2");

        const plain = imageToContext(image());
        assertEquals(created.canvases.at(-1)!.calls.map(([name]) => name), ["drawImage"]);
        assertEquals(plain.canvas.width, 4);

        imageToCanvas(image(), { rotate: Math.PI });
        assertEquals(created.canvases.at(-1)!.calls.map(([name]) => name), [
            "save",
            "translate",
            "rotate",
            "drawImage",
            "restore",
        ]);
    });

    it("throws when no context is available", () => {
        (globalThis as unknown as { document: unknown }).document = {
            createElement: () => {
                const canvas = new FakeCanvas();
                canvas.contextAvailable = false;

                return canvas;
            },
        };
        assertThrows(() => serializeImage(image()));
        assertThrows(() => imageToContext(image()));
        assertThrows(() => getAverageColorFromImage(image()));
    });

    it("imageAsPromise resolves and rejects and removes listeners", async () => {
        const loading = imageAsPromise("ok.png");
        const loaded = created.images[0];
        assertEquals(loaded.src, "ok.png");
        loaded.dispatch("load");
        assertEquals(await loading, loaded as unknown as HTMLImageElement);
        assertEquals(loaded.dataset.hasError, "false");
        assertEquals(loaded.listenerCount(), 0);

        const failing = imageAsPromise("bad.png");
        const failed = created.images[1];
        failed.dispatch("error");
        await assertRejects(() => failing);
        assertEquals(failed.dataset.hasError, "true");
        assertEquals(failed.listenerCount(), 0);
    });

    it("loadImageAnd replaces the source with the transformed image", () => {
        const result = loadImageAnd("a.png", () => ({ src: "b.png" }) as HTMLImageElement) as unknown as FakeImage;
        assertEquals(result.src, "a.png");
        result.dispatch("load");
        assertEquals(result.src, "b.png");
        assertEquals(result.listenerCount(), 0);
    });
});
