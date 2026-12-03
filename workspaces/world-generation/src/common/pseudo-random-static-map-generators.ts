import type { ReadonlySimpleVector2 } from "@g43/types";
import { makeNoise2D } from "./noise/make-noise-2d.ts";
import { PerlinNoise } from "./noise/perlin-noise.ts";
import { AbstractStaticMapGenerator } from "./static-map-generator.ts";

/**
 * Creates a map with Perlin noise values between 0 and 1.
 *
 * The map is static, so every tile inside the map is computed only once and cached (lazily, on the first read).
 * Tiles outside of the map are computed on demand.
 *
 * @example
 * ```ts
 * import { assert, assertEquals } from "@std/assert";
 *
 * const generator = new PerlinStaticMapGenerator({ x: 16, y: 16 });
 * const value = generator.getTileFor(3, 4);
 * assert(value >= 0 && value <= 1);
 * assertEquals(generator.getTileFor(3, 4), value);
 * ```
 */
export class PerlinStaticMapGenerator extends AbstractStaticMapGenerator<number> {
    /** Frequency. */
    public readonly frequency: number;
    /** Octaves. */
    public readonly octaves: number;
    /** Random seed. */
    public readonly seed: number;
    /** Function returning the tile at a position. */
    public readonly provider: (x: number, y: number) => number;
    /** Cached tiles in row-major order; `NaN` marks a tile that was not computed yet. */
    private readonly cache: Float64Array;

    /** Creates a new `PerlinStaticMapGenerator`. */
    public constructor(
        size: ReadonlySimpleVector2,
        frequency = 0.01,
        octaves = 2,
        seed = 1,
    ) {
        super(size);
        this.frequency = frequency;
        this.octaves = octaves;
        this.seed = seed;
        this.provider = PerlinNoise.createDynamicProvider2(makeNoise2D(this.seed + 13874), { frequency, octaves });
        this.cache = new Float64Array(size.x * size.y).fill(NaN);
    }

    /** Returns the tile at the position. */
    public override getTileFor(x: number, y: number): number {
        const width = this.mapSize.x;
        if (x < 0 || y < 0 || x >= width || y >= this.mapSize.y || x % 1 !== 0 || y % 1 !== 0) {
            return (this.provider(x, y) + 1) / 2;
        }

        const index = y * width + x;
        const cached = this.cache[index];
        if (!Number.isNaN(cached)) {
            return cached;
        }
        const value = (this.provider(x, y) + 1) / 2;
        this.cache[index] = value;

        return value;
    }
}
