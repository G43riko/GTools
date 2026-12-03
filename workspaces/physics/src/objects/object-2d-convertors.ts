import type { MinMax2D, PosSize2D, ReadonlyMinMax2D, ReadonlyPosSize2D } from "@g43/types";

/**
 * Converts an axis-aligned box from `min`/`max` corners to `position`/`size`.
 *
 * @param box - Box described by its minimal and maximal corner.
 * @returns A new box described by its minimal corner and size.
 */
export function convertMinMaxToPosSize2D({ min, max }: ReadonlyMinMax2D): PosSize2D {
    return {
        position: {
            x: min.x,
            y: min.y,
        },
        size: {
            x: max.x - min.x,
            y: max.y - min.y,
        },
    };
}

/**
 * Converts an axis-aligned box from `position`/`size` to `min`/`max` corners.
 *
 * @param box - Box described by its minimal corner and size.
 * @returns A new box described by its minimal and maximal corner.
 */
export function convertPosSizeToMinMax2D({ position, size }: ReadonlyPosSize2D): MinMax2D {
    return {
        min: {
            x: position.x,
            y: position.y,
        },
        max: {
            x: position.x + size.x,
            y: position.y + size.y,
        },
    };
}
