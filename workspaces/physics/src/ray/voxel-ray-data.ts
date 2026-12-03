import type { SimpleVector3 } from "@g43/types";

/** Result of {@link VoxelRayCaster.getBlock}. */
export class VoxelRayData<T> {
    /** Position of the hit block (`undefined` when nothing was hit). */
    public readonly fixedPosition: SimpleVector3 | undefined;
    /** Last position before the hit block, i.e. where a new block would be placed. */
    public readonly lastPosition: SimpleVector3 | undefined;
    /** End of the ray. */
    public readonly rayEnd: SimpleVector3 | undefined;
    /** The hit block. */
    public readonly blockData: Partial<T>;
    /** Creates a result without a hit. */
    public static readonly getEmpty = <S>(): VoxelRayData<S> =>
        new VoxelRayData<S>(undefined, undefined, undefined, {} as S);

    /** Creates a new `VoxelRayData`. */
    public constructor(
        fixedPosition: SimpleVector3 | undefined,
        lastPosition: SimpleVector3 | undefined,
        rayEnd: SimpleVector3 | undefined,
        blockData: Partial<T>,
    ) {
        this.fixedPosition = fixedPosition;
        this.lastPosition = lastPosition;
        this.rayEnd = rayEnd;
        this.blockData = blockData;
    }

    /** Whether a block was hit. */
    public hitBlock(): boolean {
        return !!this.fixedPosition && !!this.lastPosition;
    }
}
