import type { VoronoiTextureData } from "./voronoi-texture-data.ts";
import { VoronoiTexture } from "./voronoi-texture.ts";

/** Previous implementation (two passes, `Math.sqrt` per center), kept as reference for specs and benches. */
export function generateVoronoiDataOld(
    width: number,
    height: number,
    numPoints: number,
    seed: number,
): VoronoiTextureData {
    const points = new Array<{ dist: number; index: number }>(width * height);
    const centers = VoronoiTexture.randomCenters(width, height, numPoints, seed);

    let maxDist = 0;

    // Check distance with all other points
    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            let dist = 0;
            let dist2 = 0;
            let firstPoint = 0;
            let curMinDist = width * height;
            let index = -1;
            for (let i = 0; i < centers.length; i++) {
                let xDist = Math.abs(centers[i].x - x);
                let yDist = Math.abs(centers[i].y - y);

                // for seamless tiling
                if (xDist > width / 2) {
                    xDist = width - xDist;
                }
                if (yDist > height / 2) {
                    yDist = height - yDist;
                }
                dist = Math.sqrt(xDist * xDist + yDist * yDist);

                if (dist < curMinDist) {
                    firstPoint = i;
                    index = i;
                    curMinDist = dist;
                }
            }
            let curMinDist2 = width * height;

            for (let i = 0; i < centers.length; i++) {
                if (i !== firstPoint) {
                    let xDist = Math.abs(centers[i].x - x);
                    let yDist = Math.abs(centers[i].y - y);

                    // for seamless tiling
                    if (xDist > width / 2) {
                        xDist = width - xDist;
                    }
                    if (yDist > height / 2) {
                        yDist = height - yDist;
                    }

                    dist2 = Math.sqrt(xDist * xDist + yDist * yDist);

                    if (dist2 < curMinDist2) {
                        curMinDist2 = dist2;
                    }
                }
            }

            const result = Math.sqrt(curMinDist2 - curMinDist);
            points[y * width + x] = {
                index,
                dist: result,
            };

            if (result > maxDist) {
                maxDist = result;
            }
        }
    }

    return { maxDist, points, numPoints, centers, size: { x: width, y: height } };
}
