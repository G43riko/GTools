import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { Mat3 } from "./mat3.ts";
import { SimpleMat3 } from "./simple-mat3.ts";

const expectCloseArray = (actual: readonly number[], expected: readonly number[]) => {
    expect(actual.length).toBe(expected.length);
    actual.forEach((value, index) => expect(value).toBeCloseTo(expected[index]));
};

describe("SimpleMat3", () => {
    describe("init", () => {
        it("Test matrix creation", () => {
            const emptyMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
            expect(Mat3.create().equalsArray(emptyMatrix)).toBeTruthy();
            expect(Mat3.create().equals(Mat3.create())).toBeTruthy();
            expect(Mat3.create().equals(null as unknown as SimpleMat3)).toBeFalsy();
            expect(Mat3.create().equalsArray([])).toBeFalsy();

            expect(Mat3.fromTranslation(0, 0).equals(Mat3.create())).toBeTruthy();
            expect(Mat3.fromScale(1, 1).equals(Mat3.create())).toBeTruthy();
            expectCloseArray(Mat3.fromRotation(0).data, emptyMatrix);
        });

        it("get/set use column and row", () => {
            const mat = SimpleMat3.create();
            mat.set(2, 0, 5);
            expect(mat.get(2, 0)).toBe(5);
            expect(mat.data[6]).toBe(5);
        });

        it("stringify prints rows", () => {
            const mat = SimpleMat3.fromTranslation(3, 4);
            expect(JSON.parse(mat.stringify())).toEqual([[1, 0, 3], [0, 1, 4], [0, 0, 1]]);
        });
    });

    describe("translation", () => {
        it("Should create matrix from translation", () => {
            const mat = Mat3.fromTranslation(10, 25);
            expect(mat.data).toEqual([1, 0, 0, 0, 1, 0, 10, 25, 1]);
        });
        it("translate of identity equals fromTranslation", () => {
            const mat = Mat3.create();
            Mat3.translate(mat, 10, 25, mat);
            expect(mat.data).toEqual(Mat3.fromTranslation(10, 25).data);
        });
        it("Should extract correct translate", () => {
            const mat = SimpleMat3.fromTranslation(10, 25);
            const rotatedMat = SimpleMat3.rotate(mat, 25);
            const scaledAndRotatedMat = SimpleMat3.scale(rotatedMat, 25, 365);

            expect(SimpleMat3.getTranslate(mat)).toEqual({ x: 10, y: 25 });
            expect(SimpleMat3.getTranslate(rotatedMat)).toEqual({ x: 10, y: 25 });
            expect(SimpleMat3.getTranslate(scaledAndRotatedMat)).toEqual({ x: 10, y: 25 });
        });
        it("transforms points", () => {
            const point = Mat3.getTranslatedVector({ x: 1, y: 2 }, SimpleMat3.fromTranslation(10, 20));
            expect(point).toEqual({ x: 11, y: 22 });
        });
    });

    describe("rotation", () => {
        it("Should create same matrix from rotation and rotate matrix", () => {
            const matFromRotation = Mat3.fromRotation(Math.PI / 6);
            const rotatedMatrix = Mat3.create();
            Mat3.rotate(rotatedMatrix, Math.PI / 6, rotatedMatrix);
            expectCloseArray(rotatedMatrix.data, matFromRotation.data);
        });
        it("Should create matrix from rotation", () => {
            const mat = Mat3.fromRotation(Math.PI / 6);
            expect(SimpleMat3.getRotation(mat)).toBeCloseTo(Math.PI / 6);
        });
        it("Should correctly rotate matrix", () => {
            const mat = Mat3.create();
            Mat3.rotate(mat, Math.PI / 6, mat);
            expect(SimpleMat3.getRotation(mat)).toBeCloseTo(Math.PI / 6);
        });
        it("Should extract correct rotation after translation and scale", () => {
            const mat = Mat3.fromRotation(Math.PI / 6);
            const translatedMat = SimpleMat3.translate(mat, 15, 25);
            const scaledAndTranslatedMat = SimpleMat3.scale(translatedMat, 25, 25);

            expect(SimpleMat3.getRotation(mat)).toBeCloseTo(Math.PI / 6);
            expect(SimpleMat3.getRotation(translatedMat)).toBeCloseTo(Math.PI / 6);
            expect(SimpleMat3.getRotation(scaledAndTranslatedMat)).toBeCloseTo(Math.PI / 6);
        });
        it("rotates points counter-clockwise", () => {
            const point = Mat3.getTranslatedVector({ x: 1, y: 0 }, SimpleMat3.fromRotation(Math.PI / 2));
            expect(point.x).toBeCloseTo(0);
            expect(point.y).toBeCloseTo(1);
        });
    });

    describe("scale", () => {
        it("extracts scale", () => {
            const mat = SimpleMat3.scale(SimpleMat3.fromRotation(1), 2, 3);
            expect(SimpleMat3.getScale(mat).x).toBeCloseTo(2);
            expect(SimpleMat3.getScale(mat).y).toBeCloseTo(3);
            expect(mat.getScaleX()).toBeCloseTo(2);
            expect(mat.getScaleY()).toBeCloseTo(3);
        });
    });

    describe("getTransformationMatrix", () => {
        it("equals T × R × S", () => {
            const expected = Mat3.mul(
                Mat3.mul(SimpleMat3.fromTranslation(5, 6), SimpleMat3.fromRotation(0.7)),
                SimpleMat3.fromScale(2, 3),
            );
            const out = SimpleMat3.create();
            const result = SimpleMat3.getTransformationMatrix(5, 6, 0.7, 2, 3, out);
            expect(result).toBe(out);
            expectCloseArray(result.data, expected.data);
        });
        it("scales, rotates and then translates a point", () => {
            const mat = SimpleMat3.getTransformationMatrix(10, 20, Math.PI / 2, 2, 2);
            const point = Mat3.getTranslatedVector({ x: 1, y: 0 }, mat);
            expect(point.x).toBeCloseTo(10);
            expect(point.y).toBeCloseTo(22);
        });
    });
});
