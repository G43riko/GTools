import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { convertMinMaxToPosSize2D, convertPosSizeToMinMax2D } from "./object-2d-convertors.ts";
import { convertMinMaxToPosSize3D, convertPosSizeToMinMax3D } from "./object-3d-convertors.ts";

describe("object-2d-convertors", () => {
    it("converts min/max to position/size", () => {
        expect(convertMinMaxToPosSize2D({ min: { x: 1, y: 2 }, max: { x: 4, y: 7 } })).toEqual({
            position: { x: 1, y: 2 },
            size: { x: 3, y: 5 },
        });
    });

    it("converts position/size to min/max", () => {
        expect(convertPosSizeToMinMax2D({ position: { x: -1, y: 2 }, size: { x: 3, y: 5 } })).toEqual({
            min: { x: -1, y: 2 },
            max: { x: 2, y: 7 },
        });
    });

    it("round-trips and does not share references", () => {
        const source = { min: { x: 0, y: 0 }, max: { x: 10, y: 20 } };
        const result = convertPosSizeToMinMax2D(convertMinMaxToPosSize2D(source));
        expect(result).toEqual(source);
        expect(result.min).not.toBe(source.min);
    });
});

describe("object-3d-convertors", () => {
    it("round-trips", () => {
        const source = { min: { x: 1, y: 2, z: 3 }, max: { x: 4, y: 6, z: 8 } };
        const posSize = convertMinMaxToPosSize3D(source);
        expect(posSize).toEqual({ position: { x: 1, y: 2, z: 3 }, size: { x: 3, y: 4, z: 5 } });
        expect(convertPosSizeToMinMax3D(posSize)).toEqual(source);
    });
});
