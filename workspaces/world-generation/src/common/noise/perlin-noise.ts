/** 2D noise function returning values in `-1..1`. */
export type Noise2Fn = (x: number, y: number) => number;
/** 3D noise function returning values in `-1..1`. */
export type Noise3Fn = (x: number, y: number, z: number) => number;

/** Options of fractal (multi-octave) noise. */
export interface PerlinNoiseOptions {
    /** Amplitude of the first octave (default `1`). It does not change the normalized output range. */
    amplitude: number;
    /** Frequency of the first octave (default `1`); every next octave doubles it. */
    frequency: number;
    /** Number of summed octaves (default `1`). */
    octaves: number;
    /** Amplitude multiplier between consecutive octaves (default `0.5`). */
    persistence: number;
}

/** Precomputed per-octave frequencies and weights (normalized so the weights sum to `1`). */
interface OctaveTable {
    readonly frequencies: Float64Array;
    readonly weights: Float64Array;
}

function processOptions(options: Partial<PerlinNoiseOptions>): PerlinNoiseOptions {
    return {
        amplitude: typeof options.amplitude === "number" ? options.amplitude : 1,
        frequency: typeof options.frequency === "number" ? options.frequency : 1,
        octaves: typeof options.octaves === "number" ? Math.floor(options.octaves) : 1,
        persistence: typeof options.persistence === "number" ? options.persistence : 0.5,
    };
}

/**
 * Computes the octave table once instead of `2 ** octave` and `persistence ** octave` for every sample.
 *
 * The weights are divided by their sum, so the result stays in `-1..1` for any amplitude and persistence
 * (previously the divisor `2 - 1 / 2 ** (octaves - 1)` was only correct for `amplitude = 1, persistence = 0.5`).
 */
function createOctaveTable(options: Partial<PerlinNoiseOptions>): OctaveTable {
    const { amplitude, frequency, octaves, persistence } = processOptions(options);
    const frequencies = new Float64Array(octaves);
    const weights = new Float64Array(octaves);
    let weightSum = 0;
    for (let octave = 0; octave < octaves; octave++) {
        frequencies[octave] = frequency * 2 ** octave;
        weights[octave] = amplitude * persistence ** octave;
        weightSum += weights[octave];
    }
    for (let octave = 0; octave < octaves; octave++) {
        weights[octave] /= weightSum;
    }

    return { frequencies, weights };
}

function sample2(noise2: Noise2Fn, { frequencies, weights }: OctaveTable, x: number, y: number): number {
    let value = 0;
    for (let octave = 0; octave < frequencies.length; octave++) {
        const frequency = frequencies[octave];
        value += noise2(x * frequency, y * frequency) * weights[octave];
    }

    return value;
}

function sample3(noise3: Noise3Fn, { frequencies, weights }: OctaveTable, x: number, y: number, z: number): number {
    let value = 0;
    for (let octave = 0; octave < frequencies.length; octave++) {
        const frequency = frequencies[octave];
        value += noise3(x * frequency, y * frequency, z * frequency) * weights[octave];
    }

    return value;
}

/**
 * Fractal noise: sums several octaves of a base noise function (e.g. {@link makeNoise2D}).
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 * import { makeNoise2D } from "./make-noise-2d.ts";
 *
 * const noise = PerlinNoise.createDynamicProvider2(makeNoise2D(42), { frequency: 0.05, octaves: 4 });
 * const value = noise(10, 20);
 * assert(value >= -1 && value <= 1);
 * ```
 */
export class PerlinNoise {
    /**
     * Creates a 2D fractal noise returning integers.
     *
     * @param noise2 - Base noise.
     * @param options - See {@link PerlinNoiseOptions}.
     * @returns Function returning integers between `0` and {@link Number.MAX_SAFE_INTEGER}.
     */
    public static createDynamicIntProvider2(
        noise2: Noise2Fn,
        options: Partial<PerlinNoiseOptions> = {},
    ): (x: number, y: number) => number {
        const noise = this.createDynamicProvider2(noise2, options);

        return (x: number, y: number) => Math.floor((noise(x, y) + 1) / 2 * Number.MAX_SAFE_INTEGER);
    }

    /**
     * Creates a 2D fractal noise.
     *
     * @param noise2 - Base noise.
     * @param options - See {@link PerlinNoiseOptions}.
     * @returns Function returning values in `-1..1`.
     */
    public static createDynamicProvider2(
        noise2: Noise2Fn,
        options: Partial<PerlinNoiseOptions> = {},
    ): (x: number, y: number) => number {
        const table = createOctaveTable(options);

        return (x: number, y: number) => sample2(noise2, table, x, y);
    }

    /**
     * Creates a 3D fractal noise returning integers.
     *
     * @param noise3 - Base noise.
     * @param options - See {@link PerlinNoiseOptions}.
     * @returns Function returning integers between `0` and {@link Number.MAX_SAFE_INTEGER}.
     */
    public static createDynamicIntProvider3(
        noise3: Noise3Fn,
        options: Partial<PerlinNoiseOptions> = {},
    ): (x: number, y: number, z: number) => number {
        const noise = this.createDynamicProvider3(noise3, options);

        return (x: number, y: number, z: number) => Math.floor((noise(x, y, z) + 1) / 2 * Number.MAX_SAFE_INTEGER);
    }

    /**
     * Creates a 3D fractal noise.
     *
     * @param noise3 - Base noise.
     * @param options - See {@link PerlinNoiseOptions}.
     * @returns Function returning values in `-1..1`.
     */
    public static createDynamicProvider3(
        noise3: Noise3Fn,
        options: Partial<PerlinNoiseOptions> = {},
    ): (x: number, y: number, z: number) => number {
        const table = createOctaveTable(options);

        return (x: number, y: number, z: number) => sample3(noise3, table, x, y, z);
    }

    /**
     * Samples a 2D fractal noise into a `width × height` field (`field[x][y]`).
     *
     * @param width - Number of columns.
     * @param height - Number of rows.
     * @param noise2 - Base noise.
     * @param options - See {@link PerlinNoiseOptions}.
     * @param offset - Offset added to the sampled coordinates.
     * @returns Values in `-1..1`.
     */
    public static makeRectangle(
        width: number,
        height: number,
        noise2: Noise2Fn,
        options: Partial<PerlinNoiseOptions> = {},
        offset: { x: number; y: number } = { x: 0, y: 0 },
    ): number[][] {
        const table = createOctaveTable(options);
        const field = new Array<number[]>(width);
        for (let x = 0; x < width; x++) {
            const column = new Array<number>(height);
            for (let y = 0; y < height; y++) {
                column[y] = sample2(noise2, table, offset.x + x, offset.y + y);
            }
            field[x] = column;
        }

        return field;
    }

    /**
     * Samples a 3D fractal noise into a `width × height × depth` field (`field[x][y][z]`).
     *
     * @param width - Size along x.
     * @param height - Size along y.
     * @param depth - Size along z.
     * @param noise3 - Base noise.
     * @param options - See {@link PerlinNoiseOptions}.
     * @param offset - Offset in multiples of the box size (chunk coordinates).
     * @returns Values in `-1..1`.
     */
    public static makeBox(
        width: number,
        height: number,
        depth: number,
        noise3: Noise3Fn,
        options: Partial<PerlinNoiseOptions> = {},
        offset: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 },
    ): number[][][] {
        const table = createOctaveTable(options);
        const field = new Array<number[][]>(width);
        for (let x = 0; x < width; x++) {
            field[x] = new Array<number[]>(height);
            for (let y = 0; y < height; y++) {
                // the innermost array used to be allocated with `height` instead of `depth`
                const row = new Array<number>(depth);
                for (let z = 0; z < depth; z++) {
                    row[z] = sample3(
                        noise3,
                        table,
                        width * offset.x + x,
                        height * offset.y + y,
                        depth * offset.z + z,
                    );
                }
                field[x][y] = row;
            }
        }

        return field;
    }
}
