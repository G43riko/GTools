import { Random } from "@g43/tools";
import type { ReadonlySimpleVector2 } from "@g43/types";
import type { VoronoiTextureData } from "./voronoi-texture-data.ts";
import { randomInt } from "@g43/utils";

/**
 * Places `numPoints` Voronoi centers inside a `width × height` texture.
 */
export type VoronoiCenterGenerator = (
    width: number,
    height: number,
    numPoints: number,
    seed: number,
) => ReadonlySimpleVector2[];

/**
 * Generates seamlessly tileable Voronoi textures.
 */
export class VoronoiTexture {
    /** Uniformly distributed seeded points inside `width × height`. */
    private static generatePoints(
        width: number,
        height: number,
        numPoints: number,
        seed: number,
    ): ReadonlySimpleVector2[] {
        const random = new Random(seed * 1235);

        return Array.from({ length: numPoints }, () => ({
            x: random.nextIntBetween(0, width),
            y: random.nextIntBetween(0, height),
        }));
    }
    /**
     * Uniformly distributed random centers (the default generator).
     */
    public static readonly randomCenters: VoronoiCenterGenerator = (width, height, numPoints, seed) =>
        VoronoiTexture.generatePoints(width, height, numPoints, seed);

    /**
     * Centers on a jittered grid: the texture is split into `≈ numPoints` cells and every cell gets one random center.
     * Produces more evenly sized Voronoi cells than {@link randomCenters}.
     */
    public static readonly jitteredGridCenters: VoronoiCenterGenerator = (width, height, numPoints, seed) => {
        const random = new Random(seed * 1235);
        const columns = Math.max(1, Math.round(Math.sqrt(numPoints * width / height)));
        const rows = Math.max(1, Math.ceil(numPoints / columns));
        const cellWidth = width / columns;
        const cellHeight = height / rows;
        const result: ReadonlySimpleVector2[] = [];
        for (let i = 0; i < numPoints; i++) {
            const column = i % columns;
            const row = Math.floor(i / columns);
            result.push({
                x: Math.floor((column + random.nextFloat()) * cellWidth),
                y: Math.floor((row + random.nextFloat()) * cellHeight),
            });
        }

        return result;
    };

    /**
     * Computes a seamlessly tileable Voronoi texture.
     *
     * For every pixel it stores the index of the closest center and `sqrt(d2 - d1)` where `d1`/`d2` are the
     * distances to the closest and second closest center (`0` on cell borders).
     *
     * @param width - Width of the texture.
     * @param height - Height of the texture.
     * @param numPoints - Number of cell centers.
     * @param seed - Seed of the center generator.
     * @param centerGenerator - Strategy placing the centers, e.g. {@link randomCenters} or {@link jitteredGridCenters}.
     */
    public static generateVoronoiData(
        width = 512,
        height = 256,
        numPoints = 25,
        seed: number = randomInt(),
        centerGenerator: VoronoiCenterGenerator = VoronoiTexture.randomCenters,
    ): VoronoiTextureData {
        const points = new Array<{ dist: number; index: number }>(width * height);
        const centers = centerGenerator(width, height, numPoints, seed);
        const centerCount = centers.length;
        const centerX = new Float64Array(centerCount);
        const centerY = new Float64Array(centerCount);
        for (let i = 0; i < centerCount; i++) {
            centerX[i] = centers[i].x;
            centerY[i] = centers[i].y;
        }
        const halfWidth = width / 2;
        const halfHeight = height / 2;
        // distance used when there is no second center (kept from the previous implementation)
        const noSecondDistance = width * height;

        let maxDist = 0;

        // A single pass over squared distances finds the closest and the second closest center.
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                let bestSq = Infinity;
                let secondSq = Infinity;
                let index = -1;
                for (let i = 0; i < centerCount; i++) {
                    let xDist = centerX[i] - x;
                    let yDist = centerY[i] - y;
                    xDist = xDist < 0 ? -xDist : xDist;
                    yDist = yDist < 0 ? -yDist : yDist;

                    // for seamless tiling
                    if (xDist > halfWidth) {
                        xDist = width - xDist;
                    }
                    if (yDist > halfHeight) {
                        yDist = height - yDist;
                    }
                    const distSq = xDist * xDist + yDist * yDist;

                    if (distSq < bestSq) {
                        secondSq = bestSq;
                        bestSq = distSq;
                        index = i;
                    } else if (distSq < secondSq) {
                        secondSq = distSq;
                    }
                }

                const secondDistance = secondSq === Infinity ? noSecondDistance : Math.sqrt(secondSq);
                const result = Math.sqrt(secondDistance - Math.sqrt(bestSq));
                points[y * width + x] = { index, dist: result };

                if (result > maxDist) {
                    maxDist = result;
                }
            }
        }

        return { maxDist, points, numPoints, centers, size: { x: width, y: height } };
    }

    /** Creates index data from voronoi data. */
    public static createIndexDataFromVoronoiData(
        data: VoronoiTextureData,
    ): number[][] {
        const result = new Array<number[]>(data.size.x);
        for (let x = 0; x < data.size.x; x++) {
            const row = new Array<number>(data.size.y);
            for (let y = 0; y < data.size.y; y++) {
                const point = data.points[y * data.size.x + x];
                row[y] = point.index;
            }
            result[x] = row;
        }

        return result;
    }

    /** Returns the cell vertices. */
    public static getCellVertices(
        data: VoronoiTextureData,
        vertices: [center: ReadonlySimpleVector2, indices: number[]][],
    ): Map<number, ReadonlySimpleVector2[]> {
        const vertexData = new Map<number, [position: ReadonlySimpleVector2, angle: number][]>();

        vertices.forEach(([vertex, indices]) => {
            indices.forEach((index) => {
                const item = vertexData.get(index);

                const center = data.centers[index];
                const angle = Math.atan2(center.y - vertex.y, center.x - vertex.x);
                if (item) {
                    return item.push([vertex, angle]);
                }
                vertexData.set(index, [[vertex, angle]]);
            });
        });

        const result = new Map<number, ReadonlySimpleVector2[]>();

        vertexData.forEach((v, index) => {
            const array = v.sort(([_a, a], [_b, b]) => a - b)
                .map(([p, _]) => p);

            result.set(index, array);
        });

        return result;
    }

    /** Finds cell vertices (pixels where 3 or more cells meet) in a cell index map. */
    public static determineVerticesFromIndexData(
        data: number[][],
    ): [center: ReadonlySimpleVector2, indices: number[]][] {
        const vertices: [ReadonlySimpleVector2, number[]][] = [];
        const set = new Set<number>();
        for (let x = 1; x < data.length; x++) {
            for (let y = 1; y < data[0].length; y++) {
                set.add(data[x][y]);
                set.add(data[x - 1][y]);
                set.add(data[x][y - 1]);
                set.add(data[x - 1][y - 1]);
                if (set.size > 2) {
                    vertices.push([{ x, y }, Array.from(set)]);
                }
                if (x === 1 || y === 1 || x + 1 === data.length || y + 1 === data[0].length) {
                    if (set.size > 1) {
                        vertices.push([{ x, y }, Array.from(set)]);
                    }
                }
                set.clear();
            }
        }

        return vertices;
    }
}
