import type { ReadonlySimpleVector3, SimpleVector3 } from "@g43/types";
import { SimpleMat4 } from "./simple-mat4.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

function rotateOld(mat: SimpleMat4, angle: number, axis: ReadonlySimpleVector3): SimpleMat4 {
    const { x, y, z } = axis;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const oneminusc = 1 - c;
    const xy = x * y;
    const yz = y * z;
    const xz = x * z;
    const xs = x * s;
    const ys = y * s;
    const zs = z * s;
    const f00 = x * x * oneminusc + c;
    const f01 = xy * oneminusc + zs;
    const f02 = xz * oneminusc - ys;
    const f10 = xy * oneminusc - zs;
    const f11 = y * y * oneminusc + c;
    const f12 = yz * oneminusc + xs;
    const f20 = xz * oneminusc + ys;
    const f21 = yz * oneminusc - xs;
    const f22 = z * z * oneminusc + c;

    const res = SimpleMat4.create();
    for (let i = 0; i < 4; i++) {
        res.setItem(0, i, mat.get(0, i) * f00 + mat.get(1, i) * f01 + mat.get(2, i) * f02);
        res.setItem(1, i, mat.get(0, i) * f10 + mat.get(1, i) * f11 + mat.get(2, i) * f12);
        res.setItem(2, i, mat.get(0, i) * f20 + mat.get(1, i) * f21 + mat.get(2, i) * f22);
    }
    res.data.forEach((item, index) => mat.data[index] = item);

    return mat;
}

function getScalingOld(mat: SimpleMat4, out: SimpleVector3): SimpleVector3 {
    const d = mat.data;
    out.x = Math.hypot(d[0], d[1], d[2]);
    out.y = Math.hypot(d[4], d[5], d[6]);
    out.z = Math.hypot(d[8], d[9], d[10]);

    return out;
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

const axis = { x: 0, y: 1, z: 0 };
const matA = SimpleMat4.create();
const matB = SimpleMat4.create();

Deno.bench("rotate old", { group: "SimpleMat4.rotate", baseline: true }, () => {
    sink = (sink + (rotateOld(matA, 0.01, axis).data[0])) | 0;
});
Deno.bench("rotate new", { group: "SimpleMat4.rotate" }, () => {
    sink = (sink + (matB.rotate(0.01, axis).data[0])) | 0;
});

const scaled = SimpleMat4.fromScale({ x: 2, y: 3, z: 4 });
const outVec = { x: 0, y: 0, z: 0 };
Deno.bench("getScaling old", { group: "SimpleMat4.getScaling", baseline: true }, () => {
    getScalingOld(scaled, outVec);
});
Deno.bench("getScaling new", { group: "SimpleMat4.getScaling" }, () => {
    scaled.getScaling(outVec);
});
