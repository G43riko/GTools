import { circleRect2dCollision } from "./collisions-2d.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

/**
 * Previous implementation kept as baseline. Note it was incorrect
 * (mixed center/corner conventions and used the position instead of the size for the corner test).
 */
function circleRect2dCollisionOld(
    cPosX: number,
    cPosY: number,
    cRadius: number,
    rPosX: number,
    rPosY: number,
    rSizeX: number,
    rSizeY: number,
): boolean {
    const circleDistanceX = Math.abs(cPosX - rPosX);
    const circleDistanceY = Math.abs(cPosY - rPosY);
    if (circleDistanceX > rSizeX / 2 + cRadius) return false;
    if (circleDistanceY > rSizeY / 2 + cRadius) return false;
    if (circleDistanceX <= rSizeX / 2) return true;
    if (circleDistanceY <= rSizeY / 2) return true;
    const cornerDistanceSQ = (circleDistanceX - rPosX / 2) ** 2 + (circleDistanceY - rPosY / 2) ** 2;
    return cornerDistanceSQ <= cRadius ** 2;
}

const circles = Array.from({ length: 256 }, (_, i) => [(i * 7) % 40 - 15, (i * 13) % 40 - 15, (i % 5) + 1]);

Deno.bench("circleRect old", { group: "circleRect2dCollision", baseline: true }, () => {
    let hits = 0;
    for (const [x, y, r] of circles) if (circleRect2dCollisionOld(x, y, r, 0, 0, 10, 10)) hits++;
    sink = (sink + hits) | 0;
});
Deno.bench("circleRect new", { group: "circleRect2dCollision" }, () => {
    let hits = 0;
    for (const [x, y, r] of circles) if (circleRect2dCollision(x, y, r, 0, 0, 10, 10)) hits++;
    sink = (sink + hits) | 0;
});
