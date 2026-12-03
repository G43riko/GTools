import { Color } from "@g43/tools";
import type { VoronoiTextureData } from "../../common/voronoi/voronoi-texture-data.ts";

/** Renders {@link VoronoiTextureData} into RGBA pixels / canvases. */
export class VoronoiDataCanvasRenderer {
    /**
     * Converts Voronoi data to RGBA pixel data.
     *
     * Pixels are written row by row into a typed array (previously column by column into a plain array),
     * see `voronoi-data-canvas-renderer.bench.ts`.
     *
     * @param voronoiData - Generated Voronoi texture.
     * @param color - When given, pixels are shaded by their distance to the cell border using this color,
     *   otherwise every cell gets its own color from {@link Color.distinct} (no two similar neighbours by chance).
     * @returns RGBA values (`width * height * 4`), ready for `ImageData.data.set`.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     * import { Color } from "@g43/tools";
     *
     * const data = {
     *     maxDist: 2,
     *     numPoints: 1,
     *     size: { x: 2, y: 1 },
     *     centers: [{ x: 0, y: 0 }],
     *     points: [{ dist: 0, index: 0 }, { dist: 2, index: 0 }],
     * };
     * const pixels = VoronoiDataCanvasRenderer.getImageDataFromVoronoiData(data, Color.RED);
     * assertEquals([...pixels], [0, 0, 0, 255, 255, 0, 0, 255]);
     * ```
     */
    public static getImageDataFromVoronoiData(
        voronoiData: VoronoiTextureData,
        color?: Color,
    ): Uint8ClampedArray {
        const pixelCount = voronoiData.size.x * voronoiData.size.y;
        const imageData = new Uint8ClampedArray(pixelCount * 4);
        const { maxDist, points, numPoints } = voronoiData;

        if (color) {
            const red = color.red / maxDist;
            const green = color.green / maxDist;
            const blue = color.blue / maxDist;
            for (let p = 0, i = 0; p < pixelCount; p++, i += 4) {
                const dist = points[p].dist;
                imageData[i] = dist * red;
                imageData[i + 1] = dist * green;
                imageData[i + 2] = dist * blue;
                imageData[i + 3] = 255;
            }

            return imageData;
        }

        // flat RGB palette, one entry per cell
        const palette = new Uint8ClampedArray(numPoints * 3);
        for (let index = 0; index < numPoints; index++) {
            const cellColor = Color.distinct(index);
            palette[index * 3] = cellColor.red;
            palette[index * 3 + 1] = cellColor.green;
            palette[index * 3 + 2] = cellColor.blue;
        }
        for (let p = 0, i = 0; p < pixelCount; p++, i += 4) {
            const offset = points[p].index * 3;
            imageData[i] = palette[offset];
            imageData[i + 1] = palette[offset + 1];
            imageData[i + 2] = palette[offset + 2];
            imageData[i + 3] = 255;
        }

        return imageData;
    }

    /**
     * Writes the Voronoi texture into the top-left corner of a context.
     *
     * @param context - Target context.
     * @param voronoiData - Generated Voronoi texture.
     * @param color - See {@link VoronoiDataCanvasRenderer.getImageDataFromVoronoiData}.
     */
    public static renderInto(
        context: CanvasRenderingContext2D,
        voronoiData: VoronoiTextureData,
        color?: Color,
    ): void {
        const imageData = VoronoiDataCanvasRenderer.getImageDataFromVoronoiData(voronoiData, color);
        const data = context.createImageData(voronoiData.size.x, voronoiData.size.y);
        data.data.set(imageData);
        context.putImageData(data, 0, 0);
    }

    /**
     * Creates (or resizes) a canvas of the texture size and renders the texture into it. Requires a DOM when no
     * canvas is given.
     *
     * @param voronoiData - Generated Voronoi texture.
     * @param color - See {@link VoronoiDataCanvasRenderer.getImageDataFromVoronoiData}.
     * @param canvas - Canvas to render into.
     * @returns The canvas.
     */
    public static createCanvasFromVoronoiData(
        voronoiData: VoronoiTextureData,
        color?: Color,
        canvas: HTMLCanvasElement = document.createElement("canvas"),
    ): HTMLCanvasElement {
        canvas.width = voronoiData.size.x;
        canvas.height = voronoiData.size.y;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            throw new Error("Cannot create context 2d");
        }

        VoronoiDataCanvasRenderer.renderInto(ctx, voronoiData, color);

        return canvas;
    }
}
