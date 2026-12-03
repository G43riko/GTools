import { assertAlmostEquals, assertEquals } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { Mat4 } from "./mat4.ts";
import { Quaternion } from "./quaternion.ts";

describe("Quaternion", () => {
    describe("fromEuler", () => {
        it("identity rotation produces zero vector and unit w", () => {
            const q = Quaternion.fromEuler(0, 0, 0);
            assertAlmostEquals(q.x, 0, 0.0001);
            assertAlmostEquals(q.y, 0, 0.0001);
            assertAlmostEquals(q.z, 0, 0.0001);
            assertAlmostEquals(q.w, 1, 0.0001);
        });

        it("rotation around X axis sets only x and w components", () => {
            const q = Quaternion.fromEuler(90, 0, 0);
            assertAlmostEquals(q.y, 0, 0.0001);
            assertAlmostEquals(q.z, 0, 0.0001);
        });

        it("rotation around Y axis sets only y and w components", () => {
            const q = Quaternion.fromEuler(0, 90, 0);
            assertAlmostEquals(q.x, 0, 0.0001);
            assertAlmostEquals(q.z, 0, 0.0001);
        });

        it("rotation around Z axis sets only z and w components", () => {
            const q = Quaternion.fromEuler(0, 0, 90);
            assertAlmostEquals(q.x, 0, 0.0001);
            assertAlmostEquals(q.y, 0, 0.0001);
        });

        it("stores result in provided output quaternion", () => {
            const out = new Quaternion();
            const result = Quaternion.fromEuler(0, 0, 0, out);
            assertEquals(result, out);
        });
    });

    describe("clone", () => {
        it("creates an independent copy with the same components", () => {
            const q = Quaternion.fromEuler(30, 45, 60);
            const copy = q.clone();
            assertAlmostEquals(copy.x, q.x, 0.0001);
            assertAlmostEquals(copy.y, q.y, 0.0001);
            assertAlmostEquals(copy.z, q.z, 0.0001);
            assertAlmostEquals(copy.w, q.w, 0.0001);
            // Mutating original should not affect the clone
            const savedX = copy.x;
            q.x = 999;
            assertAlmostEquals(copy.x, savedX, 0.0001);
        });
    });

    describe("multiply", () => {
        it("multiplying by identity quaternion returns the same quaternion", () => {
            const identity = Quaternion.fromEuler(0, 0, 0);
            const q = Quaternion.fromEuler(30, 0, 0);
            const result = Quaternion.multiply(q, identity);
            assertAlmostEquals(result.x, q.x, 0.0001);
            assertAlmostEquals(result.y, q.y, 0.0001);
            assertAlmostEquals(result.z, q.z, 0.0001);
            assertAlmostEquals(result.w, q.w, 0.0001);
        });

        it("stores result in provided output quaternion", () => {
            const a = Quaternion.fromEuler(0, 0, 0);
            const b = Quaternion.fromEuler(0, 0, 0);
            const out = new Quaternion();
            const result = Quaternion.multiply(a, b, out);
            assertEquals(result, out);
        });
    });

    describe("toEuler", () => {
        it("identity quaternion converts back to zero angles", () => {
            const q = Quaternion.fromEuler(0, 0, 0);
            const euler = q.toEuler();
            assertAlmostEquals(euler.x, 0, 0.0001);
            assertAlmostEquals(euler.y, 0, 0.0001);
            assertAlmostEquals(euler.z, 0, 0.0001);
        });

        it("round-trips a rotation around X axis (returns radians)", () => {
            const q = Quaternion.fromEuler(30, 0, 0);
            const euler = q.toEuler();
            assertAlmostEquals(euler.x, Math.PI / 6, 0.0001);
            assertAlmostEquals(euler.y, 0, 0.0001);
            assertAlmostEquals(euler.z, 0, 0.0001);
        });

        it("round-trips a rotation around Z axis (returns radians)", () => {
            const q = Quaternion.fromEuler(0, 0, 45);
            const euler = q.toEuler();
            assertAlmostEquals(euler.z, Math.PI / 4, 0.0001);
        });
    });

    describe("fromRotationMatrix", () => {
        const cases: [number, number, number][] = [
            [0, 0, 0],
            [30, 0, 0],
            [0, 40, 0],
            [0, 0, 50],
            [170, 20, 10],
            [10, 175, -30],
            [0, 0, 179],
            [-60, 35, 120],
        ];
        for (const [x, y, z] of cases) {
            it(`round-trips euler (${x}, ${y}, ${z}) through a matrix`, () => {
                const rotation = Quaternion.fromEuler(x, y, z);
                const matrix = Mat4.createTransformMatrix({ x: 0, y: 0, z: 0 }, rotation, { x: 1, y: 1, z: 1 });
                const result = Quaternion.fromRotationMatrix(matrix);
                // q and -q represent the same rotation
                const sign = Math.sign(
                    rotation.x * result.x + rotation.y * result.y + rotation.z * result.z + rotation.w * result.w,
                );
                assertAlmostEquals(result.x * sign, rotation.x, 1e-9);
                assertAlmostEquals(result.y * sign, rotation.y, 1e-9);
                assertAlmostEquals(result.z * sign, rotation.z, 1e-9);
                assertAlmostEquals(result.w * sign, rotation.w, 1e-9);
            });
        }
    });

    describe("toEulerDegrees", () => {
        it("is the inverse of fromEuler", () => {
            const euler = Quaternion.fromEuler(20, -30, 40).toEulerDegrees();
            assertAlmostEquals(euler.x, 20, 1e-9);
            assertAlmostEquals(euler.y, -30, 1e-9);
            assertAlmostEquals(euler.z, 40, 1e-9);
        });

        it("clamps gimbal lock", () => {
            assertAlmostEquals(Quaternion.fromEuler(0, 90, 0).toEulerDegrees().y, 90, 1e-6);
            assertAlmostEquals(Quaternion.fromEuler(0, -90, 0).toEulerDegrees().y, -90, 1e-6);
        });
    });

    it("multiply composes rotations", () => {
        const result = Quaternion.multiply(Quaternion.fromEuler(0, 0, 10), Quaternion.fromEuler(0, 0, 20));
        assertAlmostEquals(result.toEulerDegrees().z, 30, 1e-9);
    });
});
