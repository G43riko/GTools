import type { DrawingObjectType } from "./drawing-object-type.ts";

/** Base of all drawing objects. */
export interface DrawingObject {
    /** Discriminator of the object type. */
    readonly type: DrawingObjectType;
}
