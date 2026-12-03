/**
 * Previous Voronoi data renderer, kept only as a benchmark baseline.
 *
 * @module
 */
import { Color } from "@g43/tools";
import type { VoronoiTextureData } from "../../common/voronoi/voronoi-texture-data.ts";

export class VoronoiDataCanvasRendererOld {
    /**
     * Converts Voronoi data to RGBA pixel data.
     *
     * @param voronoiData - Generated Voronoi texture.
     * @param color - When given, pixels are shaded by their distance to the cell border using this color,
     *   otherwise every cell gets its own color from {@link Color.distinct} (no two similar neighbours by chance).
     * @returns RGBA values (`width * height * 4`).
     */
    public static getImageDataFromVoronoiData(
        voronoiData: VoronoiTextureData,
        color?: Color,
    ): readonly number[] {
        const width = voronoiData.size.x;
        const height = voronoiData.size.y;
        const imageData = new Array(width * height * 4);
        const { maxDist, points, numPoints } = voronoiData;

        // Draw points
        if (color) {
            for (let x = 0; x < width; x++) {
                for (let y = 0; y < height; y++) {
                    const i = (x + y * width) * 4;
                    const num = points[y * width + x];
                    imageData[i] = num.dist * (color.red / maxDist);
                    imageData[i + 1] = num.dist * (color.green / maxDist);
                    imageData[i + 2] = num.dist * (color.blue / maxDist);
                    imageData[i + 3] = 255;
                }
            }
        } else {
            const colors = Array.from({ length: numPoints }, (_, index) => Color.distinct(index));
            for (let x = 0; x < width; x++) {
                for (let y = 0; y < height; y++) {
                    const i = (x + y * width) * 4;
                    const num = points[y * width + x];
                    imageData[i] = colors[num.index].red;
                    imageData[i + 1] = colors[num.index].green;
                    imageData[i + 2] = colors[num.index].blue;
                    imageData[i + 3] = 255;
                }
            }
        }

        return imageData;
    }
}
