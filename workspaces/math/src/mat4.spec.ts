import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { Mat4 } from "./mat4.ts";
import { Vector3 } from "./vector3.ts";

function expectMatricesClose(actual: readonly number[], expected: readonly number[], epsilon = 1e-9): void {
    expect(actual.length).toBe(expected.length);
    for (let i = 0; i < expected.length; i++) {
        expect(Math.abs(actual[i] - expected[i])).toBeLessThan(epsilon);
    }
}

describe("Mat4", () => {
    describe("init", () => {
        it("Test matrix creation", () => {
            const emptyMatrix = [
                1,
                0,
                0,
                0,
                0,
                1,
                0,
                0,
                0,
                0,
                1,
                0,
                0,
                0,
                0,
                1,
            ];
            expect(Mat4.create().equalsArray(emptyMatrix)).toBeTruthy();
            expect(Mat4.create().equals(Mat4.create())).toBeTruthy();
            expect(Mat4.create().equals(null as any)).toBeFalsy();
            expect(Mat4.create().equals({} as any)).toBeFalsy();

            expect(Mat4.fromTranslation({ x: 0, y: 0, z: 0 }).equals(Mat4.create())).toBeTruthy();
            expect(Mat4.fromScale({ x: 1, y: 1, z: 1 }).equals(Mat4.create())).toBeTruthy();

            expect(Mat4.fromScale({ x: 1, y: 1, z: 1 })).toEqual(Mat4.create());
            expect(Mat4.fromTranslation({ x: 0, y: 0, z: 0 })).toEqual(Mat4.create());
            expect(Mat4.fromRotation(0, { x: Math.random() * 360, y: Math.random() * 360, z: Math.random() * 360 }))
                .toEqual(Mat4.create());

            expect(Mat4.fromXRotation(0).equals(Mat4.create())).toBeTruthy();
            expect(Mat4.fromYRotation(0).equals(Mat4.create())).toBeTruthy();
            expect(Mat4.fromZRotation(0).equals(Mat4.create())).toBeTruthy();
            // `toEqual` distinguishes 0 and -0, so compare element-wise with a tolerance.
            expectMatricesClose(Mat4.fromXRotation(0).data, Mat4.create().data);
            expectMatricesClose(Mat4.fromYRotation(0).data, Mat4.create().data);
            expectMatricesClose(Mat4.fromZRotation(0).data, Mat4.create().data);
        });
        it("Test matrix translation", () => {
            const matrix = Mat4.fromTranslation({ x: 2, y: 3, z: 4 });
            const matrixB = Mat4.create().translate(2, 3, 4);

            expect(matrix).toEqual(matrixB);

            const positionA = { x: 0, y: 0, z: 0 };
            const positionB = { x: 2, y: 3, z: 4 };
            const positionC = { x: 10, y: 10, z: 10 };
            const positionATransformed = matrix.getTransformedVector(positionA);
            const positionBTransformed = matrix.getTransformedVector(positionB);
            const positionCTransformed = matrix.getTransformedVector(positionC);

            expect(positionATransformed).toEqual({ x: 2, y: 3, z: 4 });
            expect(positionBTransformed).toEqual({ x: 4, y: 6, z: 8 });
            expect(positionCTransformed).toEqual({ x: 12, y: 13, z: 14 });
        });

        it("Test matrix rotation", () => {
            const matrix = Mat4.fromRotation(Math.PI, { x: 0, y: 1, z: 0 });
            if (!matrix) {
                throw new Error("Matrix is null");
            }
            const matrixB = Mat4.create().rotate(Math.PI, { x: 0, y: 1, z: 0 });
            expect(matrix).toEqual(matrixB);

            const positionA = { x: 2, y: 0, z: 0 };
            const positionB = { x: 0, y: 2, z: 0 };
            const positionC = { x: 0, y: 0, z: 2 };
            const positionATransformed = matrix.getTransformedVector(positionA);
            const positionBTransformed = matrix.getTransformedVector(positionB);
            const positionCTransformed = matrix.getTransformedVector(positionC);

            expect(Vector3.equalsApproximately(positionATransformed, { x: -2, y: 0, z: 0 })).toBeTruthy();
            expect(Vector3.equalsApproximately(positionBTransformed, { x: 0, y: 2, z: 0 })).toBeTruthy();
            expect(Vector3.equalsApproximately(positionCTransformed, { x: 0, y: 0, z: -2 })).toBeTruthy();
        });

        it("Test matrix scale", () => {
            const matrix = Mat4.fromScale({ x: 1, y: 2, z: 3 });
            const matrixB = Mat4.create().scale(1, 2, 3);

            expect(matrix).toEqual(matrixB);

            const positionA = { x: 2, y: 0, z: 0 };
            const positionB = { x: 0, y: 2, z: 0 };
            const positionC = { x: 0, y: 0, z: 2 };
            const positionATransformed = matrix.getTransformedVector(positionA);
            const positionBTransformed = matrix.getTransformedVector(positionB);
            const positionCTransformed = matrix.getTransformedVector(positionC);

            expect(Vector3.equalsApproximately(positionATransformed, { x: 2, y: 0, z: 0 })).toBeTruthy();
            expect(Vector3.equalsApproximately(positionBTransformed, { x: 0, y: 4, z: 0 })).toBeTruthy();
            expect(Vector3.equalsApproximately(positionCTransformed, { x: 0, y: 0, z: 6 })).toBeTruthy();
        });
    });
    describe("rotate", () => {
        it("keeps the translation of the rotated matrix", () => {
            const matrix = Mat4.fromTranslation({ x: 1, y: 2, z: 3 }).rotate(Math.PI / 2, { x: 0, y: 1, z: 0 });
            expect(matrix.getTranslation()).toEqual({ x: 1, y: 2, z: 3 });
        });

        it("matches fromRotation for an identity matrix", () => {
            const axis = { x: 0, y: 0, z: 1 };
            expectMatricesClose(Mat4.create().rotate(0.7, axis).data, Mat4.fromRotation(0.7, axis).data);
        });
    });

    describe("getScaling", () => {
        it("returns the scale of a scale matrix", () => {
            expect(Mat4.fromScale({ x: 2, y: 3, z: 4 }).getScaling()).toEqual({ x: 2, y: 3, z: 4 });
        });
    });

    describe("createViewMatrix", () => {
        it("transforms the eye into the origin and the target onto the -Z axis", () => {
            const eye = { x: 1, y: 2, z: 3 };
            const view = Mat4.createViewMatrix(eye, { x: 1, y: 2, z: 0 }, { x: 0, y: 1, z: 0 });
            expect(Vector3.equalsApproximately(view.getTransformedVector(eye), { x: 0, y: 0, z: 0 })).toBeTruthy();
            expect(Vector3.equalsApproximately(view.getTransformedVector({ x: 1, y: 2, z: 0 }), { x: 0, y: 0, z: -3 }))
                .toBeTruthy();
        });

        it("returns identity when eye equals target", () => {
            const view = Mat4.createViewMatrix({ x: 1, y: 1, z: 1 }, { x: 1, y: 1, z: 1 }, { x: 0, y: 1, z: 0 });
            expect(view.equals(Mat4.create())).toBeTruthy();
        });

        it("handles an up vector parallel to the view direction", () => {
            const view = Mat4.createViewMatrix({ x: 0, y: 5, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
            expect(view.data.every((value) => Number.isFinite(value))).toBeTruthy();
        });
    });

    describe("createTransformMatrix", () => {
        it("combines translation, rotation and scale", () => {
            const rotation = Mat4.create().getRotation();
            const matrix = Mat4.createTransformMatrix({ x: 1, y: 2, z: 3 }, rotation, { x: 2, y: 2, z: 2 });
            expect(matrix.getTranslation()).toEqual({ x: 1, y: 2, z: 3 });
            expect(matrix.getScaling()).toEqual({ x: 2, y: 2, z: 2 });
            expect(matrix).toBeInstanceOf(Mat4);
        });
    });

    describe("createPerspectiveMatrix", () => {
        it("maps near and far plane to -1 and 1 in NDC", () => {
            const projection = Mat4.createPerspectiveMatrix(Math.PI / 2, 2, 1, 10);
            expect(projection.data[0]).toBeCloseTo(0.5);
            expect(projection.data[5]).toBeCloseTo(1);
            expect(projection.getTransformedVector({ x: 0, y: 0, z: -1 }).z).toBeCloseTo(-1);
            expect(projection.getTransformedVector({ x: 0, y: 0, z: -10 }).z).toBeCloseTo(1);
        });

        it("supports an infinite far plane", () => {
            const projection = Mat4.createPerspectiveMatrix(Math.PI / 2, 1, 1, Infinity);
            expect(projection.data[10]).toBe(-1);
            expect(projection.data[14]).toBe(-2);
        });
    });

    describe("createOrthographicMatrix", () => {
        it("maps the box corners to the NDC cube", () => {
            const projection = Mat4.createOrthographicMatrix(0, 100, 0, 50, 1, 10);
            const min = projection.getTransformedVector({ x: 0, y: 0, z: -1 });
            const max = projection.getTransformedVector({ x: 100, y: 50, z: -10 });
            expect(Vector3.equalsApproximately(min, { x: -1, y: -1, z: -1 })).toBeTruthy();
            expect(Vector3.equalsApproximately(max, { x: 1, y: 1, z: 1 })).toBeTruthy();
        });
    });
});
