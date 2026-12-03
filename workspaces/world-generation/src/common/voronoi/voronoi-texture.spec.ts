import { assert, assertEquals } from "@std/assert";
import { generateVoronoiDataOld } from "./voronoi-texture.baseline.ts";
import { VoronoiTexture } from "./voronoi-texture.ts";

Deno.test("VoronoiTexture.generateVoronoiData matches the previous implementation", () => {
    for (const [width, height, numPoints, seed] of [[64, 32, 10, 1], [40, 40, 1, 7], [50, 30, 25, 3]]) {
        const actual = VoronoiTexture.generateVoronoiData(width, height, numPoints, seed);
        const expected = generateVoronoiDataOld(width, height, numPoints, seed);
        assertEquals(actual.maxDist, expected.maxDist);
        assertEquals(actual.points, expected.points);
        assertEquals(actual.centers, expected.centers);
    }
});

Deno.test("VoronoiTexture center generators", () => {
    const centers = VoronoiTexture.jitteredGridCenters(100, 50, 8, 3);
    assertEquals(centers.length, 8);
    for (const center of centers) {
        assert(center.x >= 0 && center.x < 100 && center.y >= 0 && center.y < 50);
    }
    // deterministic
    assertEquals(VoronoiTexture.jitteredGridCenters(100, 50, 8, 3), centers);

    const data = VoronoiTexture.generateVoronoiData(32, 16, 4, 5, VoronoiTexture.jitteredGridCenters);
    assertEquals(data.points.length, 32 * 16);
    assert(data.points.every((point) => point.index >= 0 && point.index < 4));
    const indexData = VoronoiTexture.createIndexDataFromVoronoiData(data);
    assertEquals(indexData.length, 32);
    assertEquals(indexData[0].length, 16);
});
