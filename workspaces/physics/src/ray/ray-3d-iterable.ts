import { Vector3 } from "@g43/math";
import { Ray3D } from "../objects/3d/ray-3d.ts";

/** A {@link Ray3D} with a cursor that can be moved along the ray. */
export class Ray3Iterable extends Ray3D {
    /** Current position of the cursor (starts at the origin). */
    protected readonly position: Vector3 = new Vector3(this.origin.x, this.origin.y, this.origin.z);

    /**
     * Moves the cursor along the ray.
     *
     * @param scale - Distance (in multiples of the direction vector).
     */
    public step(scale: number): void {
        this.position.add({
            x: this.direction.x * scale,
            y: this.direction.y * scale,
            z: this.direction.z * scale,
        });
    }
}
