import { SimpleVector, Vector3 } from "@g43/math";
import type { ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";
import { Ray3Iterable } from "./ray-3d-iterable.ts";
import { VoxelRayData } from "./voxel-ray-data.ts";

/**
 * Walks along a ray through a voxel world and returns the first solid block.
 *
 * A block is solid when `isSolid(block)` returns `true`; by default every block with a truthy `block` property
 * is solid. Pass a custom predicate to let the ray go through transparent blocks (glass, water, ...).
 */
export class VoxelRayCaster<T extends { block: unknown; position: ReadonlySimpleVector3 }> extends Ray3Iterable {
    private readonly isSolid: (block: T) => boolean;
    private readonly world: { getBlockByPosition(x: number, y: number, z: number): T };
    private readonly blockSize: number;
    /** Current voxel coordinates. */
    protected block: SimpleVector3;

    /** Creates a new `VoxelRayCaster`. */
    public constructor(
        world: { getBlockByPosition(x: number, y: number, z: number): T },
        blockSize: number,
        origin: ReadonlySimpleVector3,
        direction: ReadonlySimpleVector3,
        isSolid: (block: T) => boolean = (block) => !!block.block,
    ) {
        super(
            origin,
            direction,
            100,
        );
        this.world = world;
        this.isSolid = isSolid;
        this.blockSize = blockSize;
        this.block = SimpleVector.create3(this.blockSize, this.blockSize, this.blockSize);
    }

    /**
     * Steps along the ray until a solid block is hit or `maxLength` is reached.
     *
     * @param stepSize - Length of one step.
     * @param maxLength - Maximal travelled distance.
     * @returns The hit, or an empty result ({@link VoxelRayData.hitBlock} is `false`).
     */
    public getBlock(stepSize: number, maxLength: number): VoxelRayData<T> {
        const lastPosition = new Vector3();

        do {
            // const fixedPosition = Vector3.mulNum(this.position, 1 / this.blockSize);
            const fixedPosition = { ...this.position };

            const block = this.world.getBlockByPosition(fixedPosition.x, fixedPosition.y, fixedPosition.z);

            if (this.isSolid(block)) {
                return new VoxelRayData<T>(fixedPosition, lastPosition, this.end, block);
            }
            lastPosition.set(fixedPosition);
            this.step(stepSize);
        } while (Vector3.dist(this.origin, this.position) < maxLength);

        return VoxelRayData.getEmpty();
    }
}
