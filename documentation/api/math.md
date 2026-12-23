# `@g43/math` API index

> Snapshot of every public export, generated from `deno doc workspaces/math/src/index.ts`. Run that command for the live
> truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/math/AGENTS.md`](../../workspaces/math/AGENTS.md).

## [`lat-long.ts`](../../workspaces/math/src/lat-long.ts)

### `class LatLong`

Represents a geographic coordinate as a latitude/longitude pair.

- **Constructor**: `constructor(lat: number, long: number)`
- **Static**
  - `equals(vecA: ReadonlySimpleLatLong, vecB: ReadonlySimpleLatLong): boolean`
  - `isLatLong(item: Item | any): item is Item`
  - `toString(latLong?: unknown, fixedSize?: number): string`
  - `createSimple(lat: number, long: number): SimpleLatLong`
  - `createReadonlySimple(lat: number, long: number): ReadonlySimpleLatLong`
  - `cloneSimple(latLong: ReadonlySimpleLatLong): SimpleLatLong`
  - `cloneReadonlySimple(latLong: ReadonlySimpleLatLong): ReadonlySimpleLatLong`
- **Properties**: `lat: number`, `long: number`
- **Methods**
  - `set(latLong: ReadonlySimpleLatLong): void`
  - `setData(lat: number, long: number): void`

## [`mat3.ts`](../../workspaces/math/src/mat3.ts)

### `class Mat3 extends SimpleMat3`

3x3 matrix with additional helpers.

- **Static**
  - `mul(a: SimpleMat3, b: SimpleMat3): SimpleMat3` (+1)
  - `getTranslatedVector(a: SimpleVector2, m: SimpleMat3): SimpleVector2` (+1)

## [`mat4.ts`](../../workspaces/math/src/mat4.ts)

### `class Mat4 extends SimpleMat4`

4×4 matrix with factories for common camera and model matrices.

- **Static**
  - `create(): Mat4`
  - `createViewMatrix(eye: ReadonlySimpleVector3, target: ReadonlySimpleVector3, up: ReadonlySimpleVector3, result: Mat4): Mat4`
  - `createTransformMatrix(translation: ReadonlySimpleVector3, rotation: Quaternion, scale: ReadonlySimpleVector3, result: Mat4): Mat4`
  - `createPerspectiveMatrix(fovY: number, aspect: number, near: number, far: number, result: Mat4): Mat4`
  - `createOrthographicMatrix(left: number, right: number, bottom: number, top: number, near: number, far: number, result: Mat4): Mat4`

## [`quaternion.ts`](../../workspaces/math/src/quaternion.ts)

### `class Quaternion extends Vector4`

A quaternion class for representing 3D rotations.

- **Static**
  - `fromRotationMatrix(rot: Mat4): Quaternion`
  - `fromEuler(x: number, y: number, z: number, result: Quaternion): Quaternion`
  - `multiply(a: Quaternion, b: Quaternion, result: Quaternion): Quaternion`
- **Methods**
  - `clone(): Quaternion`
  - `toEuler(): ReadonlySimpleVector3`
  - `toEulerDegrees(): ReadonlySimpleVector3`

## [`simple-mat3.ts`](../../workspaces/math/src/simple-mat3.ts)

### `class SimpleMat3`

3×3 matrix for 2D affine transformations, stored in column-major order (same layout as gl-matrix / WebGL)

- **Constructor**: `constructor(data: number[])`
- **Static**
  - `setIdentity(data: number[]): number[]`
  - `fromTranslation(x: number, y: number): SimpleMat3` (+1)
  - `fromScale(x: number, y: number): SimpleMat3` (+1)
  - `fromRotation(angle: number): SimpleMat3` (+1)
  - `create(): SimpleMat3`
  - `translate(a: SimpleMat3, x: number, y: number): SimpleMat3` (+1)
  - `rotate(a: SimpleMat3, rad: number): SimpleMat3` (+1)
  - `getTranslate(mat: SimpleMat3): SimpleVector2`
  - `getScale(mat: SimpleMat3): SimpleVector2`
  - `getRotation(mat: SimpleMat3): number`
  - `getTransformationMatrix(transitionX: number, transitionY: number, rotation: number, scaleX: number, scaleY: number): SimpleMat3`
    (+1)
  - `scale(a: SimpleMat3, x: number, y: number): SimpleMat3` (+1)
- **Properties**: `data: number[]`
- **Methods**
  - `set(column: number, row: number, value: number): void`
  - `get(column: number, row: number): number`
  - `stringify(): string`
  - `equalsArray(data: readonly number[]): boolean`
  - `getScaleX(): number`
  - `getScaleY(): number`
  - `equals(mat: SimpleMat3): boolean`

## [`simple-mat4.ts`](../../workspaces/math/src/simple-mat4.ts)

- `type mat4type = number[]`: Raw storage of a `SimpleMat4`

### `class SimpleMat4`

Column-major 4x4 matrix stored in a `Float32Array`.

- **Constructor**: `constructor(data: mat4type)`
- **Static**
  - `create(): SimpleMat4`
  - `setIdentity(result: SimpleMat4): SimpleMat4`
  - `fromTranslation(translation: SimpleVector3): SimpleMat4` (+1)
  - `fromScale(scale: SimpleVector3): SimpleMat4` (+1)
  - `fromRotationTranslationScale(rotation: Quaternion, translation: ReadonlySimpleVector3, scale: ReadonlySimpleVector3): SimpleMat4`
    (+1)
  - `from(param: { scale?: ReadonlySimpleVector3 | ReadonlyTrinity<number>; translation?: ReadonlySimpleVector3 | ReadonlyTrinity<number>; rotation?: Quaternion; angle?: number; axes?: number ...`
    (+1)
  - `fromQuaternion(v: Quaternion): SimpleMat4` (+1)
  - `fromRotation(rad: number, axis: SimpleVector3): SimpleMat4` (+1)
  - `fromXRotation(rad: number): SimpleMat4` (+1)
  - `fromYRotation(rad: number): SimpleMat4` (+1)
  - `fromZRotation(rad: number): SimpleMat4` (+1)
  - `multiply(matA: SimpleMat4, matB: SimpleMat4, result: SimpleMat4): SimpleMat4`
- **Properties**: `data: mat4type`
- **Methods**
  - `set(matrix: SimpleMat4): void`
  - `setItem(x: number, y: number, value: number): void`
  - `get(x: number, y: number): number`
  - `getRotation(out: Quaternion): Quaternion`
  - `getTranslation(): SimpleVector3` (+1)
  - `getScaling(): SimpleVector3` (+1)
  - `getScale(): SimpleVector3`
  - `equalsArray(data: number[]): boolean`
  - `equals(mat: SimpleMat4): boolean`
  - `scale(x: number, y: number, z: number): this`
  - `translate(x: number, y: number, z: number): this`
  - `targetTo(eye: ReadonlySimpleVector3, target: ReadonlySimpleVector3, up: ReadonlySimpleVector3): void`
  - `rotate(angle: number, axis: ReadonlySimpleVector3): this`
  - `transformVector(a: SimpleVector3): SimpleVector3`
  - `getTransformedVector(a: ReadonlySimpleVector3): SimpleVector3`

## [`simple-vector.ts`](../../workspaces/math/src/simple-vector.ts)

### `class SimpleVector`

Factories and helpers for plain `{ x, y, z, w }` vector objects.

- **Static**
  - `TMP2: SimpleVector2`
  - `TMP3: SimpleVector3`
  - `TMP4: SimpleVector4`
  - `X2: (x: number) => SimpleVector2`
  - `Y2: (y: number) => SimpleVector2`
  - `X3: (x: number) => SimpleVector3`
  - `Y3: (y: number) => SimpleVector3`
  - `Z3: (z: number) => SimpleVector3`
  - `UP_2: ReadonlySimpleVector2`
  - `INFINITY_2: ReadonlySimpleVector2`
  - `N_INFINITY_2: ReadonlySimpleVector2`
  - `RIGHT_2: ReadonlySimpleVector2`
  - `ONE_2: ReadonlySimpleVector2`
  - `ZERO_2: ReadonlySimpleVector2`
  - `HALF_2: ReadonlySimpleVector2`
  - `NaN_2: ReadonlySimpleVector2`
  - `ZERO_XZ: ReadonlySimpleVectorXZ`
  - `UP_3: ReadonlySimpleVector3`
  - `DOWN_3: ReadonlySimpleVector3`
  - `FORWARD_3: ReadonlySimpleVector3`
  - `RIGHT_3: ReadonlySimpleVector3`
  - `ONE_3: ReadonlySimpleVector3`
  - `ZERO_3: ReadonlySimpleVector3`
  - `HALF_3: ReadonlySimpleVector3`
  - `NaN_3: ReadonlySimpleVector3`
  - `ZERO_4: ReadonlySimpleVector4`
  - `HALF_4: ReadonlySimpleVector4`
  - `NaN_4: ReadonlySimpleVector4`
  - `createXZ(x: number, z: number): SimpleVectorXZ`
  - `create2(x: number, y: number): SimpleVector2`
  - `empty2(): SimpleVector2`
  - `createRandom2Int(x: number, y: number): SimpleVector2`
  - `createReadonlyXZ(x: number, z: number): ReadonlySimpleVectorXZ`
  - `createReadonly2(x: number, y: number): ReadonlySimpleVector2`
  - `createDir(angle: number): SimpleVector2`
  - `createDirXY(angle: number, zValue: number): SimpleVector3`
  - `create3(x: number, y: number, z: number): SimpleVector3`
  - `empty3(): SimpleVector3`
  - `createReadonly3(x: number, y: number, z: number): ReadonlySimpleVector3`
  - `create4(x: number, y: number, z: number, w: number): SimpleVector4`
  - `createReadonly4(x: number, y: number, z: number, w: number): ReadonlySimpleVector4`
  - `clone2(vector: ReadonlySimpleVector2): SimpleVector2`
  - `cloneXZ(vector: ReadonlySimpleVectorXZ): ReadonlySimpleVectorXZ`
  - `cloneReadonly2(vector: ReadonlySimpleVector2): ReadonlySimpleVector2`
  - `clone3(vector: ReadonlySimpleVector3): SimpleVector3`
  - `cloneReadonly3(vector: ReadonlySimpleVector3): ReadonlySimpleVector3`
  - `clone4(vector: ReadonlySimpleVector4): SimpleVector4`
  - `cloneReadonly4(vector: ReadonlySimpleVector4): ReadonlySimpleVector4`
  - `create(x: number, y: number): SimpleVector2` (+2)
  - `createReadonly(x: number, y: number): ReadonlySimpleVector2` (+2)
  - `assign2(dest: SimpleVector2, source: ReadonlySimpleVector2): void`
  - `assign3(dest: SimpleVector3, source: ReadonlySimpleVector3): void`
  - `assign4(dest: SimpleVector4, source: ReadonlySimpleVector4): void`

## [`vector-xz.ts`](../../workspaces/math/src/vector-xz.ts)

- `const VectorXZ: { isEqual(vecA: ReadonlySimpleVectorXZ, vecB: ReadonlySimpleVectorXZ): boolean; isVectorXZ(vec: any): vec is SimpleVectorXZ; }`:
  Helpers for horizontal `{ x, z }` vectors.

## [`vector.ts`](../../workspaces/math/src/vector.ts)

### `interface Vector<T extends SimpleVector2, S extends T>`

Common API of the vector classes.

- **Properties**: `length: number`, `avg: number`, `min: number`, `max: number`, `sum: number`
- **Methods**
  - `clone(): S`
  - `getAbs(): S`
  - `invert(): this`
  - `getInverted(): S`
  - `normalize(): this`
  - `getNormalized(): S`
  - `set(vec: T): this`
  - `setData(...data: number[]): this`
  - `isZero(): boolean`
  - `angle(v: T): number`
  - `equals(v: T): boolean`
  - `dot(v: T): number`
  - `dist(v: T): number`
  - `toArray(): readonly number[]`
  - `toReadonlyProxy(): Readonly<T>`
  - `addNums(...values: number[]): this`
  - `addNum(value: number): this`
  - `add(value: T): this`
  - `subNums(...values: number[]): this`
  - `subNum(value: number): this`
  - `sub(value: T): this`
  - `mulNums(...values: number[]): this`
  - `mulNum(value: number): this`
  - `mul(value: T): this`
  - `divNums(...values: number[]): this`
  - `divNum(value: number): this`
  - `div(value: T): this`

## [`vector2.ts`](../../workspaces/math/src/vector2.ts)

### `class Vector2 implements SimpleVector2, Vector<SimpleVector2, Vector2>`

A 2D vector class for mathematical operations.

- **Constructor**: `constructor(x: number, y: number)`
- **Static**
  - `createEmpty(): Vector2`
  - `fromVec(vec: ReadonlySimpleVector2): Vector2`
  - `fromAngle(angle: number): Vector2`
  - `sizeOf(points: readonly ReadonlySimpleVector2[], result: T): T`
  - `average(points: ReadonlySimpleVector2[]): ReadonlySimpleVector2` (deprecated)
  - `center(points: readonly ReadonlySimpleVector2[], result: T): T`
  - `ZERO: Vector2`
  - `UP: Vector2`
  - `LEFT: Vector2`
  - `DOWN: Vector2`
  - `RIGHT: Vector2`
  - `ONE: Vector2`
  - `fromArray(val: ReadonlyPair<number> | Float32Array): Vector2`
  - `sub(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2` (+1)
  - `sizeSQ(vector: ReadonlySimpleVector2): number`
  - `size(vec: ReadonlySimpleVector2): number`
  - `lerp(start: ReadonlySimpleVector2, end: ReadonlySimpleVector2, ratio: number): Vector2` (+1)
  - `getAbs(vec: ReadonlySimpleVector2): Vector2` (+1)
  - `from(valA: number, valB): Vector2`
  - `isVisible(obsX: number, obsY: number, angle: number, cutOff: number, px: number, py: number): boolean`
  - `createOutlineMinMax(points: readonly ReadonlySimpleVector2[]): ReadonlyMinMax2D`
  - `angleBetweenPoints(obsX: number, obsY: number, px1: number, py1: number, px2: number, py2: number): number`
  - `isVector(vec: unknown): vec is SimpleVector2`
  - `sum(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2` (+1)
  - `min(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2` (+1)
  - `max(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): Vector2` (+1)
  - `sqrtDist(vecA: ReadonlySimpleVector2, vecB: ReadonlySimpleVector2): number`
  - `normalize(vec: T): T` (+1)
  - `invert(vec: ReadonlySimpleVector2): Vector2` (+1)
  - `mulNum(vecA: ReadonlySimpleVector2, val: number): Vector2` (+1)
  - `sumNum(vecA: ReadonlySimpleVector2, val: number): Vector2` (+1)
  - `crossNum(num: number, vec: ReadonlySimpleVector2): Vector2` (+1)
- **Properties**: `x: number`, `y: number`, `avg: number`, `length: number`
- **Methods**
  - `toReadonlyProxy(): ReadonlySimpleVector2`
  - `perpendicular(): Vector2`
  - `toArray(): ReadonlyPair<number>`
  - `getAbs(): Vector2` (+1)
  - `isZero(): boolean`
  - `clone(): Vector2`
  - `getNormalized(): Vector2` (+1)
  - `getInverted(): Vector2` (+1)
  - `mulNums(x: number, y: number): this`
  - `mul(value: ReadonlySimpleVector2): this`
  - `addNums(x: number, y: number): this`
  - `addNum(value: number): this`
  - `add(value: ReadonlySimpleVector2): this`
  - `subNums(x: number, y: number): this`
  - `subNum(value: number): this`
  - `divNums(x: number, y: number): this`
  - `divNum(value: number): this`
  - `div(value: ReadonlySimpleVector2): this`
  - `setData(x: number, y: number): this`
  - `set(vec: ReadonlySimpleVector2): this`

## [`vector3.ts`](../../workspaces/math/src/vector3.ts)

### `class Vector3 implements SimpleVector3, Vector<SimpleVector3, Vector3>`

Mutable 3D vector.

- **Constructor**: `constructor(x: number, y: number, z: number)`
- **Static**
  - `TMP: Vector3`
  - `UP: Vector3`
  - `ZERO: Vector3`
  - `ONE: Vector3`
  - `createEmpty(): Vector3`
  - `from(valA: number, valB, valC): Vector3`
  - `fromVec(vec: ReadonlySimpleVector3): Vector3`
  - `fromArray(value: ReadonlyTrinity<number> | Float32Array): Vector3`
  - `transformQuat(q: Quaternion, a: ReadonlySimpleVector3, out: T): T`
  - `generateRandomUnitVectorWithinCone(coneDirection: ReadonlySimpleVector3, angleInRadians: number): SimpleVector3`
  - `reflect(vector: ReadonlySimpleVector3, normal: ReadonlySimpleVector3, result: Result): Result` (+1)
  - `rotate(vector: SimpleVector3, axis: ReadonlySimpleVector3, angleInRadians: number): void`
  - `sizeSQ(vector: ReadonlySimpleVector3): number`
  - `size(vector: ReadonlySimpleVector3): number`
  - `createOutlineMinMax(points: readonly ReadonlySimpleVector3[]): ReadonlyMinMax3D`
  - `equalsApproximately(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3, EPSILON: number): boolean`
  - `sub(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3` (+1)
  - `sum(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3` (+1)
  - `sumNum(vecA: ReadonlySimpleVector3, val: number): Vector3` (+1)
  - `mul(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3` (+1)
  - `mulNum(vecA: ReadonlySimpleVector3, val: number): Vector3` (+1)
  - `refract(normal: ReadonlySimpleVector3, vector: ReadonlySimpleVector3, result: T): ReadonlySimpleVector3`
  - `createFromSphericalCoords(radius: number, phi: number, theta: number): Vector3`
  - `distSqrt(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): number`
  - `normalize(vec: ReadonlySimpleVector3, result: T): T` (+1)
  - `isVector(item: Item | any): item is SimpleVector3`
  - `crossStatic(vecA: ReadonlySimpleVector3, vecB: ReadonlySimpleVector3): Vector3` (+1)
- **Properties**: `x: number`, `y: number`, `z: number`, `avg: number`, `length: number`, `xy: Vector2`, `yx: Vector2`,
  `yz: Vector2`, `zy: Vector2`, `xz: Vector2`, `zx: Vector2`
- **Methods**
  - `toReadonlyProxy(): ReadonlySimpleVector3`
  - `isZero(): boolean`
  - `getInverted(): Vector3` (+1)
  - `getAbs(): Vector3`
  - `divNums(x: number, y: number, z: number): this`
  - `divNum(value: number): this`
  - `div(vector: ReadonlySimpleVector3): this`
  - `toArray(): ReadonlyTrinity<number>`
  - `getNormalized(): Vector3`
  - `clone(): Vector3`
  - `mulNums(x: number, y: number, z: number): this`
  - `addNums(x: number, y: number, z: number): this`
  - `addNum(value: number): this`
  - `add(vec: ReadonlySimpleVector3): this`
  - `cross(v: ReadonlySimpleVector3): Vector3`
  - `subNums(x: number, y: number, z: number): this`
  - `subNum(value: number): this`
  - `setData(x: number, y: number, z: number): this`
  - `set(vec: ReadonlySimpleVector3): this`

## [`vector4.ts`](../../workspaces/math/src/vector4.ts)

### `class Vector4 implements SimpleVector4, Vector<SimpleVector4, Vector4>`

Mutable 4D vector.

- **Constructor**: `constructor(x: number, y: number, z: number, w: number)`
- **Static**
  - `TMP: Vector4`
  - `createEmpty(): Vector4`
  - `fromArray(val: [number, number, number, number] | Float32Array): Vector4`
  - `from(valA: number, valB, valC, valD): Vector4`
  - `ZERO: Vector4`
  - `ONE: Vector4`
  - `sizeSQ(vec: ReadonlySimpleVector4): number`
  - `size(vec: ReadonlySimpleVector4): number`
  - `equalsApproximately(vecA: ReadonlySimpleVector4, vecB: ReadonlySimpleVector4, EPSILON: number): boolean`
  - `isVector(item: any): item is SimpleVector4`
- **Properties**: `x: number`, `y: number`, `z: number`, `w: number`, `avg: number`, `length: number`, `sum: number`
- **Methods**
  - `toReadonlyProxy(): ReadonlySimpleVector4`
  - `getInverted(): Vector4` (+1)
  - `angle(vector: ReadonlySimpleVector4): number`
  - `isZero(): boolean`
  - `divNums(x: number, y: number, z: number, w: number): this`
  - `divNum(value: number): this`
  - `div(value: ReadonlySimpleVector4): this`
  - `toArray(): [number, number, number, number]`
  - `getNormalized(): Vector4`
  - `clone(): Vector4`
  - `mulNums(x: number, y: number, z: number, w: number): this`
  - `mulNum(value: number): this`
  - `mul(value: ReadonlySimpleVector4): this`
  - `addNums(x: number, y: number, z: number, w: number): this`
  - `addNum(value: number): this`
  - `add(vec: ReadonlySimpleVector4): this`
  - `subNums(x: number, y: number, z: number, w: number): this`
  - `subNum(value: number): this`
  - `sub(vec: ReadonlySimpleVector4): this`
  - `setData(x: number, y: number, z: number, w: number): this`
  - `getAbs(): Vector4`
  - `set(vec: ReadonlySimpleVector4): this`
