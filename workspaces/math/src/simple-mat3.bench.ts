import { SimpleMat3 } from "./simple-mat3.ts";

/** Prevents the JIT from eliminating benchmarked code as dead. */
export let sink = 0;

/** Previous implementation: identity followed by three post-multiplications (and in the wrong order). */
function getTransformationMatrixOld(tx: number, ty: number, rotation: number, sx: number, sy: number, out: SimpleMat3) {
    SimpleMat3.setIdentity(out.data);

    return SimpleMat3.translate(SimpleMat3.rotate(SimpleMat3.scale(out, sx, sy, out), rotation, out), tx, ty, out);
}

const out = SimpleMat3.create();
Deno.bench("SimpleMat3.getTransformationMatrix old", { group: "getTransformationMatrix", baseline: true }, () => {
    for (let i = 0; i < 100; i++) {
        sink = (sink + getTransformationMatrixOld(i, i, i * 0.01, 2, 3, out).data[6]) | 0;
    }
});
Deno.bench("SimpleMat3.getTransformationMatrix new", { group: "getTransformationMatrix" }, () => {
    for (let i = 0; i < 100; i++) {
        sink = (sink + SimpleMat3.getTransformationMatrix(i, i, i * 0.01, 2, 3, out).data[6]) | 0;
    }
});
