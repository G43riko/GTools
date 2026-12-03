import { lerpColor } from "./color-utils.ts";
import { clamp } from "./math-utils.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

function lerpColorOld(
    fromColor: readonly [number, number, number, number],
    toColor: readonly [number, number, number, number],
    progress: number,
): [number, number, number, number] {
    const red = progress * fromColor[0] + (1 - progress) * toColor[0];
    const green = progress * fromColor[1] + (1 - progress) * toColor[1];
    const blue = progress * fromColor[2] + (1 - progress) * toColor[2];
    const alpha = progress * fromColor[3] + (1 - progress) * toColor[3];

    return [
        clamp(red, 0, 255),
        clamp(green, 0, 255),
        clamp(blue, 0, 255),
        clamp(alpha, 0, 255),
    ];
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const colorSamples: Array<[
    readonly [number, number, number, number],
    readonly [number, number, number, number],
    number,
]> = [
    [[255, 0, 0, 255], [0, 0, 255, 255], 0.5], // red → blue, 50%
    [[0, 0, 0, 0], [255, 255, 255, 255], 0.25], // black → white, 25%
    [[100, 150, 200, 128], [50, 75, 100, 64], 0.75], // typical
    [[255, 255, 255, 255], [0, 0, 0, 0], 0.0], // edge: progress = 0
    [[255, 255, 255, 255], [0, 0, 0, 0], 1.0], // edge: progress = 1
];

Deno.bench("lerpColor old", { group: "color-utils.lerpColor", baseline: true }, () => {
    for (const [from, to, progress] of colorSamples) lerpColorOld(from, to, progress);
});
Deno.bench("lerpColor new", { group: "color-utils.lerpColor" }, () => {
    for (const [from, to, progress] of colorSamples) lerpColor(from, to, progress);
});
