import type { ReadonlySimpleVector2 } from "@g43/types";

let idCounter = 0;

/**
 * Base class of colliders: a shape attached to an owner (entity) at an offset.
 *
 * @typeParam Owner - Type of the entity owning the collider.
 *
 * @see https://github.com/excaliburjs/Excalibur/blob/main/src/engine/Collision/Colliders/Collider.ts
 */
export abstract class Collider<Owner = unknown> {
    /** Entity the collider belongs to. */
    public owner?: Owner;
    /** Offset of the collider relative to its owner. */
    public readonly offset: ReadonlySimpleVector2;
    /** Unique (per process) id. */
    public readonly id: number = idCounter++;

    /**
     * Creates a new {@link Collider}.
     *
     * @param offset - Offset relative to the owner.
     * @param owner - Owning entity.
     */
    protected constructor(offset: ReadonlySimpleVector2 = { x: 0, y: 0 }, owner?: Owner) {
        this.offset = offset;
        this.owner = owner;
    }
}
