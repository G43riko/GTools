import { Vector2 } from "@g43/math";
import type { ReadonlySimpleVector2 } from "@g43/types";
import { JitterGrid } from "./jitter-grid.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const grid = JitterGrid.createJitterGrid({ x: 64, y: 64 }, 16, 3);

/**
 * Previous lookup (Vector2.dist with a temporary object per neighbour). It used `gridSize` as the cell size, which is
 * equal to `jitterSize` here, so both versions do the same work.
 */
function getCoordinateByPositionOld(position: ReadonlySimpleVector2): ReadonlySimpleVector2 {
    const current = { x: Math.floor(position.x / 16), y: Math.floor(position.y / 16) };
    let minDistance = Infinity;
    let closest = current;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const cell = { x: current.x + i, y: current.y + j };
            const center = grid.grid.get(cell.x, cell.y);
            if (!center) {
                throw new Error("Missing grid cell");
            }
            const distance = Vector2.dist(position, center);
            if (distance < minDistance) {
                minDistance = distance;
                closest = cell;
            }
        }
    }

    return closest;
}

// inner positions only, the old implementation throws on the border
const positions = Array.from({ length: 1000 }, (_, i) => ({ x: 16 + (i * 37) % 990, y: 16 + (i * 91) % 990 }));

Deno.bench("JitterGrid.getCoordinateByPosition old", { group: "getCoordinateByPosition", baseline: true }, () => {
    for (const position of positions) sink = (sink + getCoordinateByPositionOld(position).x) | 0;
});
Deno.bench("JitterGrid.getCoordinateByPosition new", { group: "getCoordinateByPosition" }, () => {
    for (const position of positions) sink = (sink + grid.getCoordinateByPosition(position).x) | 0;
});
