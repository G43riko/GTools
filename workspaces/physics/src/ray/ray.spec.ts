import type { ReadonlySimpleVector3 } from "@g43/types";
import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { RayCaster } from "./raycaster.ts";
import { VoxelRayCaster } from "./voxel-ray-caster.ts";
import { VoxelRayData } from "./voxel-ray-data.ts";

interface Block {
    block: string | undefined;
    position: ReadonlySimpleVector3;
}

const world = {
    getBlockByPosition(x: number, y: number, z: number): Block {
        const position = { x: Math.floor(x), y: Math.floor(y), z: Math.floor(z) };
        if (position.y < 0) {
            return { block: "stone", position };
        }
        if (position.x === 5 && position.y === 0) {
            return { block: "glass", position };
        }

        return { block: undefined, position };
    },
};

describe("RayCaster", () => {
    it("normalizes the direction and filters by near/far", () => {
        const caster = new RayCaster({ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, 5, 20);
        const box = { min: { x: 6, y: -1, z: -1 }, max: { x: 8, y: 1, z: 1 } };
        expect(caster.castMinMax(box)).toEqual({ point: { x: 6, y: 0, z: 0 }, distance: 6 });
        expect(caster.castMinMax({ min: { x: 2, y: -1, z: -1 }, max: { x: 3, y: 1, z: 1 } })).toBeUndefined();
        expect(caster.castSphere({ x: 30, y: 0, z: 0 }, 1)).toBeUndefined();
        expect(caster.castSphere({ x: 0, y: 30, z: 0 }, 1)).toBeUndefined();
    });
});

describe("VoxelRayCaster", () => {
    it("returns the first solid block", () => {
        const caster = new VoxelRayCaster(world, 1, { x: 0.5, y: 0.5, z: 0.5 }, { x: 1, y: 0, z: 0 });
        const result = caster.getBlock(0.1, 20);
        expect(result.hitBlock()).toBe(true);
        expect(result.blockData.block).toBe("glass");
        expect(Math.floor(result.fixedPosition!.x)).toBe(5);
        expect(Math.floor(result.lastPosition!.x)).toBe(4);
    });

    it("custom predicate lets the ray go through transparent blocks", () => {
        const caster = new VoxelRayCaster(
            world,
            1,
            { x: 0.5, y: 0.5, z: 0.5 },
            { x: 0.6, y: -0.8, z: 0 },
            (block) => block.block === "stone",
        );
        const result = caster.getBlock(0.05, 20);
        expect(result.blockData.block).toBe("stone");
    });

    it("returns an empty result when nothing is hit", () => {
        const caster = new VoxelRayCaster(world, 1, { x: 0.5, y: 0.5, z: 0.5 }, { x: 0, y: 1, z: 0 });
        const result = caster.getBlock(0.5, 10);
        expect(result.hitBlock()).toBe(false);
        expect(VoxelRayData.getEmpty().hitBlock()).toBe(false);
    });
});
