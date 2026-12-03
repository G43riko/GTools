import { SimpleVector } from "@g43/math";
import type { Color } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import type { AbstractStaticMapGenerator } from "../../common/static-map-generator.ts";

/** Maps a tile value to its color; tiles without a color are not drawn. */
export type ColorProvider<T> = (value: T) => Color | undefined;

/**
 * How {@link StaticMapRenderer} draws tiles:
 * - `direct`: one `fillRect` per tile directly on the target context,
 * - `small-canvas`: one 1×1 `fillRect` per tile on a helper canvas, which is then scaled up (requires a DOM),
 * - `image-data`: tile colors are written into `ImageData` of a helper canvas, which is then scaled up
 *   (requires a DOM, fastest for big maps).
 */
export type StaticMapRenderMode = "direct" | "small-canvas" | "image-data";

/** Options of {@link StaticMapRenderer.renderGenerator}. */
export interface StaticMapRendererParams {
    /**
     * Target context, defaults to `canvas.getContext("2d")`.
     */
    readonly context?: CanvasRenderingContext2D;
    /** Target canvas, used when no context is given. */
    readonly canvas?: HTMLCanvasElement;
    /** Size of the rendered map. When omitted the canvas is resized to `mapSize * tileSize`. */
    readonly canvasSize?: ReadonlySimpleVector2;
    /** Size of a tile in pixels (`direct` mode only). */
    readonly tileSize?: ReadonlySimpleVector2;
    /**
     * Rendering strategy.
     *
     * @default "direct"
     */
    readonly mode?: StaticMapRenderMode;
    /** Creates the helper canvas of the `small-canvas` and `image-data` modes. */
    readonly createCanvas?: () => HTMLCanvasElement;
}

function requireContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("Context is missing");
    }

    return context;
}

/** Renders tiles of a static map generator into a canvas. */
export class StaticMapRenderer {
    /** Renders directly. */
    private renderDirectly<T>(
        generator: AbstractStaticMapGenerator<T>,
        colorProvider: ColorProvider<T>,
        context: CanvasRenderingContext2D,
        tileSize: ReadonlySimpleVector2,
    ): void {
        for (let y = 0; y < generator.mapSize.y; y++) {
            for (let x = 0; x < generator.mapSize.x; x++) {
                const tile = generator.getTileFor(x, y);
                if (typeof tile === "undefined") {
                    continue;
                }
                const tileColor = colorProvider(tile);
                if (!tileColor) {
                    continue;
                }
                context.fillStyle = tileColor.hex;
                context.fillRect(x * tileSize.x, y * tileSize.y, tileSize.x, tileSize.y);
            }
        }
    }

    /** Draws scaled. */
    private drawScaled(
        source: HTMLCanvasElement,
        context: CanvasRenderingContext2D,
        canvasSize: ReadonlySimpleVector2,
    ): void {
        // keep tiles sharp when scaling up (the previous value used to be saved but smoothing was never disabled)
        const prevImageSmoothingEnabled = context.imageSmoothingEnabled;
        context.imageSmoothingEnabled = false;
        context.drawImage(source, 0, 0, canvasSize.x, canvasSize.y);
        context.imageSmoothingEnabled = prevImageSmoothingEnabled;
    }

    /** Renders using small canvas. */
    private renderUsingSmallCanvas<T>(
        generator: AbstractStaticMapGenerator<T>,
        colorProvider: ColorProvider<T>,
        context: CanvasRenderingContext2D,
        canvasSize: ReadonlySimpleVector2,
        smallCanvas: HTMLCanvasElement,
    ): void {
        smallCanvas.width = generator.mapSize.x;
        smallCanvas.height = generator.mapSize.y;
        const smallContext = requireContext(smallCanvas);
        this.renderDirectly(generator, colorProvider, smallContext, SimpleVector.ONE_2);
        this.drawScaled(smallCanvas, context, canvasSize);
    }

    /** Renders using small canvas and image data. */
    private renderUsingSmallCanvasAndImageData<T>(
        generator: AbstractStaticMapGenerator<T>,
        colorProvider: ColorProvider<T>,
        context: CanvasRenderingContext2D,
        canvasSize: ReadonlySimpleVector2,
        smallCanvas: HTMLCanvasElement,
    ): void {
        const width = generator.mapSize.x;
        const height = generator.mapSize.y;
        smallCanvas.width = width;
        smallCanvas.height = height;
        const smallContext = requireContext(smallCanvas);
        const imageData = smallContext.createImageData(width, height);
        const pixels = imageData.data;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const tile = generator.getTileFor(x, y);
                if (typeof tile === "undefined") {
                    continue;
                }
                const tileColor = colorProvider(tile);
                if (!tileColor) {
                    continue;
                }
                // the index used to be a counter incremented only for drawn tiles, shifting all following pixels
                const i = (y * width + x) * 4;
                pixels[i] = tileColor.red;
                pixels[i + 1] = tileColor.green;
                pixels[i + 2] = tileColor.blue;
                pixels[i + 3] = tileColor.alpha;
            }
        }
        smallContext.putImageData(imageData, 0, 0);
        this.drawScaled(smallCanvas, context, canvasSize);
    }

    /**
     * Renders every tile of the generator.
     *
     * @param generator - Tile source.
     * @param colorProvider - Color of a tile value.
     * @param params - Target and options.
     * @returns The target canvas.
     * @throws Error if no context is available.
     */
    public renderGenerator<T>(
        generator: AbstractStaticMapGenerator<T>,
        colorProvider: ColorProvider<T>,
        {
            canvas,
            context = canvas?.getContext("2d") ?? undefined,
            tileSize = SimpleVector.ONE_2,
            canvasSize: initialCanvasSize,
            mode = "direct",
            createCanvas = () => document.createElement("canvas"),
        }: StaticMapRendererParams,
    ): HTMLCanvasElement {
        if (!context) {
            throw new Error("Context is missing");
        }
        const canvasSize = initialCanvasSize ?? SimpleVector.create2(
            generator.mapSize.x * tileSize.x,
            generator.mapSize.y * tileSize.y,
        );
        if (!initialCanvasSize) {
            context.canvas.width = canvasSize.x;
            context.canvas.height = canvasSize.y;
        }
        switch (mode) {
            case "direct":
                this.renderDirectly(generator, colorProvider, context, tileSize);
                break;
            case "small-canvas":
                this.renderUsingSmallCanvas(generator, colorProvider, context, canvasSize, createCanvas());
                break;
            case "image-data":
                this.renderUsingSmallCanvasAndImageData(generator, colorProvider, context, canvasSize, createCanvas());
                break;
        }

        return context.canvas;
    }
}
