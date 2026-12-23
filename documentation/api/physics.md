# `@g43/physics` API index

> Snapshot of every public export, generated from `deno doc workspaces/physics/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/physics/AGENTS.md`](../../workspaces/physics/AGENTS.md).

## [`bounders-2d.ts`](../../workspaces/physics/src/bounders-2d.ts)

- `fixXYWH(minMax: MinMax2D, xywh: XYWH): SimpleVector2`: Moves a rectangle into the bounds (a rectangle bigger than the
  bounds is aligned to `min`).
- `fixPosSize(minMax: MinMax2D, target: PosSize2D): SimpleVector2`: Moves a position/size rectangle into the bounds.
- `fixSphere(minMax: MinMax2D, sphere: Circle): SimpleVector2`: Moves a circle so it lies completely inside the bounds.

## [`bounding-boxes/aabb.ts`](../../workspaces/physics/src/bounding-boxes/aabb.ts)

### `interface AABB<Aabb, Vec, MinMax>`

Common API of axis aligned bounding boxes.

- **Methods**
  - `expandByScalar(distance: number): void`
  - `expandByVector(vec: Vec): void`
  - `expandByPoint(point: Vec): void`
  - `expandByAABB(other: Aabb): void`
  - `moveByScalar(distance: number): void`
  - `getCenter(): Vec`
  - `getSize(): Vec`
  - `getVolume(): number`
  - `moveByVector(vec: Vec): void`
  - `getMinMax(): MinMax`
  - `getPosition(): Vec`
  - `moveCenterTo(center: Vec): void`

## [`bounding-boxes/aabb2.ts`](../../workspaces/physics/src/bounding-boxes/aabb2.ts)

### `class AABB2 implements AABB<AABB2, SimpleVector2, MinMax2D>`

2D axis aligned bounding box.

- **Constructor**: `constructor(left: number, top: number, right: number, bottom: number)`
- **Static**
  - `fromPosAndSize(pos: ReadonlySimpleVector2, size: ReadonlySimpleVector2): AABB2`
  - `fromCenterAndSize(center: ReadonlySimpleVector2, size: ReadonlySimpleVector2): AABB2`
  - `fromDimension(width: number, height: number, anchor, pos): AABB2`
  - `fromPoints(points: ReadonlySimpleVector2[]): AABB2`
- **Properties**: `left: number`, `top: number`, `right: number`, `bottom: number`, `width: number`, `height: number`
- **Methods**
  - `rayCast(result: RaycastResult, ray: RayCast2D, maxFraction): boolean`
  - `expandByScalar(distance: number): void`
  - `expandByVector(vec: ReadonlySimpleVector2): void`
  - `scale(scaleX: number, scaleY: number): this`
  - `getScaled(scaleX: number, scaleY: number): AABB2`
  - `rotate(angle: number, anchor: ReadonlySimpleVector2): this`
  - `getRotated(angle: number, anchor: ReadonlySimpleVector2): AABB2`
  - `translateVec(pos: ReadonlySimpleVector2): this`
  - `translate(posX: number, posY: number): this`
  - `getPoints(): ReadonlySimpleVector2[]`
  - `getTranslated(posX: number, posY: number): AABB2`
  - `combine(other: AABB2): AABB2`
  - `expandByPoint(point: ReadonlySimpleVector2): void`
  - `expandByAABB(other: AABB2): void`
  - `moveByScalar(distance: number): void`
  - `getCenter(result?: SimpleVector2): ReadonlySimpleVector2`
  - `getSize(result?: SimpleVector2): ReadonlySimpleVector2`
  - `getVolume(): number`
  - `moveByVector(vec: ReadonlySimpleVector2): void`
  - `getMinMax(result?: MinMax2D): MinMax2D`
  - `getPosition(result?: SimpleVector2): ReadonlySimpleVector2`
  - `moveCenterTo(center: ReadonlySimpleVector2): void`

## [`bounding-boxes/aabb3.ts`](../../workspaces/physics/src/bounding-boxes/aabb3.ts)

### `class AABB3 implements AABB<AABB3, SimpleVector3, MinMax3D>`

3D axis aligned bounding box.

- **Constructor**: `constructor(min: SimpleVector3, max: SimpleVector3)`
- **Static**
  - `fromPosAndSize(pos: ReadonlySimpleVector3, size: ReadonlySimpleVector3): AABB3`
  - `fromCenterAndSize(center: ReadonlySimpleVector3, size: ReadonlySimpleVector3): AABB3`
  - `fromPoints(points: ReadonlySimpleVector3[]): AABB3`
- **Properties**: `width: number`, `height: number`, `depth: number`
- **Methods**
  - `expandByScalar(distance: number): void`
  - `expandByVector(vec: ReadonlySimpleVector3): void`
  - `expandByPoint(point: ReadonlySimpleVector3): void`
  - `expandByAABB(other: AABB3): void`
  - `moveByScalar(distance: number): void`
  - `getCenter(): ReadonlySimpleVector3`
  - `getSize(): ReadonlySimpleVector3`
  - `combine(other: AABB3): AABB3`
  - `getVolume(): number`
  - `moveByVector(vec: ReadonlySimpleVector3): void`
  - `getMinMax(): MinMax3D`
  - `getPosition(): ReadonlySimpleVector3`
  - `moveCenterTo(center: ReadonlySimpleVector3): void`

## [`bounding-boxes/bounding-sphere.ts`](../../workspaces/physics/src/bounding-boxes/bounding-sphere.ts)

### `class BoundingSphere`

Mutable bounding sphere.

- **Constructor**: `constructor(center: SimpleVector3, radius: number)`
- **Static**
  - `fromPoints(points: readonly ReadonlySimpleVector3[]): BoundingSphere`
- **Properties**: `center: SimpleVector3`, `radius: number`
- **Methods**
  - `containsPoint(point: ReadonlySimpleVector3): boolean`
  - `intersectsSphere(other: BoundingSphere): boolean`
  - `expandByPoint(point: ReadonlySimpleVector3): this`

## [`bounding-boxes/obb3.ts`](../../workspaces/physics/src/bounding-boxes/obb3.ts)

- `type Obb3Axes = readonly [ReadonlySimpleVector3, ReadonlySimpleVector3, ReadonlySimpleVector3]`: Orthonormal axes of
  an `Obb3`

### `class Obb3`

Oriented bounding box

- **Constructor**: `constructor(center: ReadonlySimpleVector3, halfSize: ReadonlySimpleVector3, axes: Obb3Axes)`
- **Static**
  - `fromMinMax(minMax: MinMax3D): Obb3`
- **Properties**: `center: ReadonlySimpleVector3`, `halfSize: ReadonlySimpleVector3`, `axes: Obb3Axes`
- **Methods**
  - `containsPoint(point: ReadonlySimpleVector3): boolean`
  - `closestPoint(point: ReadonlySimpleVector3, result: SimpleVector3): SimpleVector3`
  - `getCorners(): SimpleVector3[]`
  - `toMinMax(): MinMax3D`
  - `collideWithObb(other: Obb3): boolean`

## [`closest-2d.ts`](../../workspaces/physics/src/closest-2d.ts)

- `pointLine2dClosest(sx1: number, sy1: number, sx2: number, sy2: number, px: number, py: number): { x: number; y: number; }`:
  Closest point of the segment `(sx1, sy1)–(sx2, sy2)` to the point `(px, py)`.

## [`closest-3d.ts`](../../workspaces/physics/src/closest-3d.ts)

- `getClosestPointOnLine(sx1: number, sy1: number, sz1: number, sx2: number, sy2: number, sz2: number, px: number, py: number, pz: number): SimpleVector3`:
  Closest point of the 3D segment `s1–s2` to the point `p`.

## [`colliders/collider.ts`](../../workspaces/physics/src/colliders/collider.ts)

### `abstract class Collider<Owner = unknown>`

Base class of colliders

- **Properties**: `owner?: Owner`, `offset: ReadonlySimpleVector2`, `id: number`

## [`collision-table-2d.ts`](../../workspaces/physics/src/collision-table-2d.ts)

### `class CollisionTable2d`

Collision checks between 2D objects, see the `*2dCollision` functions for the raw-coordinate variants.

- **Static**
  - `circleRectangle(circle: Circle, rectangle: ReadonlyPosSize2D): boolean`
  - `rectangleRectangle(rectA: ReadonlyPosSize2D, rectB: ReadonlyPosSize2D): boolean`
  - `minMaxMinMax(minMaxA: MinMax2D, minMaxB: MinMax2D): boolean`
  - `pointCircle(pointX: number, pointY: number, circleX: number, circleY: number, circleRadius: number): boolean`
  - `pointMinMaxFlat(point: ReadonlySimpleVector2, minMax: ReadonlyMinMaxFlat2D): boolean`
  - `pointMinMax(point: ReadonlySimpleVector2, minMax: ReadonlyMinMax2D): boolean`
  - `rectangleMinMax(rectA: ReadonlyPosSize2D, minMax: ReadonlyMinMax2D): boolean`

## [`collision-table-3d.ts`](../../workspaces/physics/src/collision-table-3d.ts)

### `class CollisionTable3d`

Collision tests between pairs of 3D objects.

- **Static**
  - `sphereCylinder(sphere: Sphere, cylinder: Cylinder): boolean`
  - `pointCapsule(point: ReadonlySimpleVector3, capsule: Capsule): boolean`
  - `sphereMinMax(sphere: Sphere, minMax: MinMax3D): boolean`
  - `sphereSphere(sphereA: Sphere, sphereB: Sphere): boolean`
  - `spherePoint(sphere: Sphere, point: ReadonlySimpleVector3): boolean`
  - `cylinderBox(cylinder: Cylinder, box: Box): boolean`
  - `cylinderMinMax(cylinder: Cylinder, minMax: MinMax3D): boolean`
  - `cylinderPoint(cylinder: Cylinder, point: ReadonlySimpleVector3): boolean`
  - `cylinderCylinder(cylinderA: Cylinder, cylinderB: Cylinder): boolean`

## [`collisions-2d.ts`](../../workspaces/physics/src/collisions-2d.ts)

- `circleRect2dCollision(cPosX: number, cPosY: number, cRadius: number, rPosX: number, rPosY: number, rSizeX: number, rSizeY: number): boolean`:
  Checks whether a circle collides with (or touches) an axis-aligned rectangle.
- `lineRectangle2dCollision(aStartX: number, aStartY: number, aEndX: number, aEndY: number, bPosX: number, bPosY: number, bSizeX: number, bSizeY: number): boolean`:
  Whether a segment touches a rectangle
- `lineLine2dCollision(aStartX: number, aStartY: number, aEndX: number, aEndY: number, bStartX: number, bStartY: number, bEndX: number, bEndY: number): boolean`:
  Whether two segments intersect (touching end points and overlapping collinear segments included).
- `lineLine2dCollision2(a: number, b: number, c: number, d: number, p: number, q: number, r: number, s: number): boolean`:
  Strict variant of `lineLine2dCollision`
- `rectRect2dCollision(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number): boolean`:
  Whether two `x, y, w, h` rectangles overlap or touch.
- `circleCircle2dCollision(aX: number, aY: number, aRadius: number, bX: number, bY: number, bRadius: number): boolean`:
  Whether two circles overlap or touch.
- `pointRect2dCollision(pointX: number, pointY: number, rectX: number, rectY: number, rectW: number, rectH: number): boolean`:
  Whether a point is inside or on an `x, y, w, h` rectangle.
- `pointRectMinMax2dCollision(pointX: number, pointY: number, minX: number, minY: number, maxX: number, maxY: number): boolean`:
  Whether a point is inside or on a min/max rectangle.
- `minMaxMinMax2dCollision(minAX: number, minAY: number, maxAX: number, maxAY: number, minBX: number, minBY: number, maxBX: number, maxBY: number): boolean`:
  Whether two min/max rectangles overlap or touch.
- `pointCircle2dCollision(pointX: number, pointY: number, circleX: number, circleY: number, circleRadius: number): boolean`:
  Whether a point is inside or on a circle.
- `pointPolygon2dCollision2(x: number, y: number, vs: readonly ReadonlyPair<number>[]): boolean`: Even-odd (ray casting)
  point in polygon test; the boundary is not handled specially.
- `pointMultiPolygon2dCollision(pointX: number, pointY: number, polys: readonly (readonly ReadonlyPair<number>[])[], ignoreBoundary: boolean): boolean`:
  Point in polygon with holes.
- `rayRect2dCollision(originX: number, originY: number, unitDirectionX: number, unitDirectionY: number, size: number, positionX: number, positionY: number, sizeX: number, sizeY: number): boolean`:
  Whether a ray hits a rectangle.
- `rayRect2dCollisionRaw(originX: number, originY: number, directionX: number, directionY: number, positionX: number, positionY: number, sizeX: number, sizeY: number): boolean`:
  Whether a ray (`t >= 0`) hits an `x, y, w, h` rectangle (slab test).
- `pointPolygon2dCollision(pt: readonly number[], ring: readonly (readonly number[])[], ignoreBoundary: boolean): boolean`:
  Point in polygon test with explicit boundary handling.

## [`collisions-3d.ts`](../../workspaces/physics/src/collisions-3d.ts)

- `collision3dSphereSphere(ax: number, ay: number, az: number, aRadius: number, bx: number, by: number, bz: number, bRadius: number): boolean`:
  Whether two spheres overlap or touch.
- `collision3dPointSphere(ax: number, ay: number, az: number, bx: number, by: number, bz: number, bRadius: number): boolean`:
  Whether the point `a` is inside or on the sphere `b`.
- `collision3dLineSphere(ax: number, ay: number, az: number, bx: number, by: number, bz: number, sx: number, sy: number, sz: number, sr: number): boolean`:
  Whether the segment `a–b` touches the sphere.
- `const IntersectionType: { OUTSIDE: string; INSIDE: string; ONE_INTERSECTION: string; TWO_INTERSECTION: string; }`:
  Result of a segment/box test.
- `type IntersectionType = (typeof IntersectionType)[keyof typeof IntersectionType]`: Result of a segment/box test.
- `collision3dLineBox2(p0X: number, p0Y: number, p0Z: number, p1X: number, p1Y: number, p1Z: number, minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number, result: SimpleVector2): IntersectionType`:
  Classifies the segment `p0–p1` against a min/max box; the entry and exit parameters are written into `result`.
- `collision3dBoxBoxMinMax(ax: number, ay: number, az: number, aWidth: number, aHeight: number, aDepth: number, minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): boolean`:
  Whether a position/size box overlaps a min/max box.
- `collision3dMinMaxMinMax(minAX: number, minAY: number, minAZ: number, maxAX: number, maxAY: number, maxAZ: number, minBX: number, minBY: number, minBZ: number, maxBX: number, maxBY: number, maxBZ: number): boolean`:
  Whether two min/max boxes overlap or touch.
- `collision3dPointBox(bx: number, by: number, bz: number, ax: number, ay: number, az: number, aWidth: number, aHeight: number, aDepth: number): boolean`:
  Whether the point `b` is inside the position/size box `a`.
- `collision3dPointBoxMinMax(bPosX: number, bPosY: number, bPosZ: number, minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): boolean`:
  Whether a point is inside a min/max box.
- `collision3dLineBox(a1x: number, a1y: number, a1z: number, a2x: number, a2y: number, a2z: number, bPosX: number, bPosY: number, bPosZ: number, bSizeX: number, bSizeY: number, bSizeZ: number): boolean`:
  Whether the segment `a1–a2` touches a position/size box.
- `collision3dLineSphere2(p0X: number, p0Y: number, p0Z: number, p1X: number, p1Y: number, p1Z: number, centerX: number, centerY: number, centerZ: number, radiusSquared: number): boolean`:
  Whether the segment `p0–p1` touches a sphere given by its squared radius.
- `collision3dBoxBox(ax: number, ay: number, az: number, aw: number, ah: number, ad: number, bx: number, by: number, bz: number, bw: number, bh: number, bd: number): boolean`:
  Whether two position/size boxes overlap or touch.
- `collision3dPointEllipsoid(ax: number, ay: number, az: number, bPosX: number, bPosY: number, bPosZ: number, bSizeX: number, bSizeY: number, bSizeZ: number): boolean`:
  Whether a point is inside an ellipsoid given by its bounding box.
- `collision3dLineEllipsoid(aStartX: number, aStartY: number, aStartZ: number, aEndX: number, aEndY: number, aEndZ: number, bPosX: number, bPosY: number, bPosZ: number, bSizeX: number, bSizeY: number, bSizeZ: number): boolean`:
  Whether a segment touches an ellipsoid given by its bounding box.
- `collision3dCapsulePoint(aX: number, aY: number, aZ: number, aRadius: number, aHeight: number, bX: number, bY: number, bZ: number): boolean`:
  Whether a point is inside an upright (Y axis) capsule.
- `collision3dCylinderCylinder(aX: number, aY: number, aZ: number, aR: number, aH: number, bX: number, bY: number, bZ: number, bR: number, bH: number): boolean`:
  Whether two upright cylinders (bottom center, radius, height) overlap.
- `collision3dPointCylinder(ax: number, ay: number, az: number, bx: number, by: number, bz: number, bRadius: number, bHeight: number): boolean`:
  Whether a point is inside an upright cylinder.
- `collision3dBoxCylinder(ax: number, ay: number, az: number, aSizeX: number, aSizeY: number, aSizeZ: number, bx: number, by: number, bz: number, bRadius: number, bHeight: number): boolean`:
  Whether a position/size box overlaps an upright cylinder.
- `collision3dBoxMinMaxCylinder(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number, bx: number, by: number, bz: number, bRadius: number, bHeight: number): boolean`:
  Whether a min/max box overlaps an upright cylinder.
- `collision3dSphereCylinder(ax: number, ay: number, az: number, aRadius: number, bx: number, by: number, bz: number, bRadius: number, bHeight: number): boolean`:
  Whether a sphere overlaps an upright cylinder.
- `collision3dSphereBoxMinMax(centerX: number, centerY: number, centerZ: number, radiusSquared: number, minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): boolean`:
  Whether a sphere (given by its squared radius) overlaps a min/max box.
- `collision3dLineRectangle(r1x: number, r1y: number, r1z: number, r2x: number, r2y: number, r2z: number, s1x: number, s1y: number, s1z: number, s2x: number, s2y: number, s2z: number, s3x: number, s3y: number, s3z: number, limit: number): boolean`:
  Checks whether the infinite line through `r1` and `r2` crosses the rectangle with corner `s1` and edges `s1 → s2` and
  `s1 → s3` (the edges are expected to be perpendicular).

## [`curves/arc-curve.ts`](../../workspaces/physics/src/curves/arc-curve.ts)

### `class ArcCurve`

Elliptical arc (same parameters as `CanvasRenderingContext2D.ellipse`).

- **Constructor**:
  `constructor(x: number, y: number, radiusX: number, radiusY: number, startAngle: number, endAngle, clockwise: boolean, rotation: number)`
- **Properties**: `x: number`, `y: number`, `radiusX: number`, `radiusY: number`, `startAngle: number`,
  `endAngle: number`, `clockwise: boolean`, `rotation: number`
- **Methods**
  - `getPoint(t: number): ReadonlySimpleVector2`

## [`curves/cubic-bezier-curve-2d.ts`](../../workspaces/physics/src/curves/cubic-bezier-curve-2d.ts)

### `class CubicBezierCurve2D extends Curve2D`

Cubic Bézier curve in 2D given by four control points.

- **Constructor**:
  `constructor(v0: ReadonlySimpleVector2, v1: ReadonlySimpleVector2, v2: ReadonlySimpleVector2, v3: ReadonlySimpleVector2)`
- **Methods**
  - `getPointAt(t: number): ReadonlySimpleVector2`

## [`curves/cubic-bezier-curve-3d.ts`](../../workspaces/physics/src/curves/cubic-bezier-curve-3d.ts)

### `class CubicBezierCurve3D extends Curve3D`

Cubic Bézier curve in 3D given by four control points.

- **Constructor**:
  `constructor(v0: ReadonlySimpleVector3, v1: ReadonlySimpleVector3, v2: ReadonlySimpleVector3, v3: ReadonlySimpleVector3)`
- **Methods**
  - `getPointAt(t: number): ReadonlySimpleVector3`

## [`curves/curve-2d.ts`](../../workspaces/physics/src/curves/curve-2d.ts)

### `abstract class Curve2D extends Curve<ReadonlySimpleVector2>`

Base class of 2D curves.

## [`curves/curve-3d.ts`](../../workspaces/physics/src/curves/curve-3d.ts)

### `abstract class Curve3D extends Curve<ReadonlySimpleVector3>`

Base class of 3D curves.

- **Methods**
  - `computeFrenetFrames(segments: number, closed: boolean): { tangents: Vector3[]; normals: Vector3[]; binormals: Vector3[]; }`

## [`curves/curve-drawer.ts`](../../workspaces/physics/src/curves/curve-drawer.ts)

### `class CurveDrawer`

Debug renderer of `Curve2D` instances into a canvas.

- **Constructor**: `constructor(context: CanvasRenderingContext2D)`
- **Properties**: `pointColor: string`, `lineColor: string`, `lineWidth: number`, `pointSize: number`
- **Methods**
  - `renderPoints(curve: Curve2D, context: CanvasRenderingContext2D, color: string, size: number): void`
  - `renderLine(curve: Curve2D, context: CanvasRenderingContext2D, color: string, width: number): void`
  - `render(curve: Curve2D, context: CanvasRenderingContext2D): void`
  - `renderPoint(value: number, curve: Curve2D, context: CanvasRenderingContext2D, color: string, size: number): void`
  - `renderPointAt(value: number, curve: Curve2D, context: CanvasRenderingContext2D, color: string, size: number): void`
  - `renderPointArcAt(value: number, curve: Curve2D, context: CanvasRenderingContext2D, color: string, size: number): void`

## [`curves/curve.ts`](../../workspaces/physics/src/curves/curve.ts)

### `abstract class Curve<T>`

Base class of parametric curves defined by control points.

- **Constructor**: `constructor(points: readonly T[])`
- **Properties**: `points: readonly T[]`, `length: number`, `protected distance(a: T, b: T): number`
- **Methods**
  - `getPoint(index: number): T`
  - `getPointAt(t: number): T`
  - `getLengths(divisions: number): Float64Array`
  - `getCurveLength(): number`
  - `getUtoTmapping(u: number): number`
  - `getPointAtArc(u: number): T`
  - `getPoints(divisions: number): readonly T[]`
  - `getSpacedPoints(divisions: number): readonly T[]`

## [`curves/interpolations.ts`](../../workspaces/physics/src/curves/interpolations.ts)

- `CubicBezier(t: number, p0: number, p1: number, p2: number, p3: number): number`: Cubic Bézier interpolation of a
  single coordinate.
- `QuadraticBezier(t: number, p0: number, p1: number, p2: number): number`: Quadratic Bézier interpolation of a single
  coordinate.

## [`curves/line-curve-2d.ts`](../../workspaces/physics/src/curves/line-curve-2d.ts)

### `class LineCurve2d extends Curve2D`

Polyline: straight segments between consecutive points.

- **Methods**
  - `getSize(): number`
  - `getCurveLength(): number`
  - `getPointAt(value: number): ReadonlySimpleVector2`
  - `getPointAtArc(value: number): ReadonlySimpleVector2`
  - `getPointAtLinear(value: number): ReadonlySimpleVector2`

## [`curves/quadratic-bezier-curve-2d.ts`](../../workspaces/physics/src/curves/quadratic-bezier-curve-2d.ts)

### `class QuadraticBezierCurve2D extends Curve2D`

Quadratic Bézier curve in 2D given by three control points.

- **Constructor**: `constructor(v0: ReadonlySimpleVector2, v1: ReadonlySimpleVector2, v2: ReadonlySimpleVector2)`
- **Methods**
  - `getPointAt(t: number): ReadonlySimpleVector2`

## [`curves/quadratic-bezier-curve-3d.ts`](../../workspaces/physics/src/curves/quadratic-bezier-curve-3d.ts)

### `class QuadraticBezierCurve3D extends Curve3D`

Quadratic Bézier curve in 3D given by three control points.

- **Constructor**: `constructor(v0: ReadonlySimpleVector3, v1: ReadonlySimpleVector3, v2: ReadonlySimpleVector3)`
- **Methods**
  - `getPointAt(t: number): ReadonlySimpleVector3`

## [`distance-table-2d.ts`](../../workspaces/physics/src/distance-table-2d.ts)

### `class DistanceTable2d`

Distances between 2D objects, see the `distance2d*` functions for the raw-coordinate variants.

- **Static**
  - `pointLine(point: ReadonlySimpleVector2, line: Line2D, signed: boolean): number`
  - `circleCircle(circleA: Circle, circleB: Circle): number`
  - `pointPoint(pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2): number`
  - `pointPointSqr(pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2): number`
  - `pointCircle(point: ReadonlySimpleVector2, circle: Circle): number`

## [`distances-2d.ts`](../../workspaces/physics/src/distances-2d.ts)

- `distance2dPointPointSqr(ax: number, ay: number, bx: number, by: number): number`: Squared distance between the points
  `a` and `b`.
- `distance2dPointPoint(ax: number, ay: number, bx: number, by: number): number`: Distance between the points `a` and
  `b`.
- `distance2dCircleCircle(ax: number, ay: number, ar: number, bx: number, by: number, br: number): number`: Distance
  between the boundaries of two circles (`0` when they overlap).
- `distance2dCircleMinMaxSqr(cx: number, cy: number, cr: number, minX: number, minY: number, maxX: number, maxY: number): number`:
  Squared distance between a circle and an axis-aligned rectangle (`0` when they overlap).
- `distance2dCircleMinMax(cx: number, cy: number, cr: number, minX: number, minY: number, maxX: number, maxY: number): number`:
  Distance between a circle and an axis-aligned rectangle (`0` when they overlap).
- `distance2dCircleCircleSqr(ax: number, ay: number, ar: number, bx: number, by: number, br: number): number`: Squared
  distance between the boundaries of two circles (`0` when they overlap).
- `distance2dPointCircle(ax: number, ay: number, bx: number, by: number, br: number): number`: Distance between a point
  and a circle (`0` when the point is inside).
- `distance2dPointCircleSqr(ax: number, ay: number, bx: number, by: number, br: number): number`: Squared distance
  between a point and a circle (`0` when the point is inside).
- `distance2dPointLineSqr(aX: number, aY: number, bX: number, bY: number, pX: number, pY: number): number`: Squared
  distance between the point `p` and the line segment `a → b`.
- `distance2dPointLineNew(aX: number, aY: number, bX: number, bY: number, pX: number, pY: number, signed: boolean): number`:
  Distance between the point `p` and the infinite line through `a` and `b`.
- `distance2dPointLine(aX: number, aY: number, bX: number, bY: number, pX: number, pY: number): number`: Distance
  between the point `p` and the line segment `a → b`.

## [`distances-3d.ts`](../../workspaces/physics/src/distances-3d.ts)

- `pointPointSqr3dDistance(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number`: Squared
  distance of two points.
- `pointPoint3dDistance(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number`: Distance of
  two points.
- `pointSphereDistance(x: number, y: number, z: number, centerX: number, centerY: number, centerZ: number, radius: number): number`:
  Distance of a point to the surface of a sphere (negative inside).
- `sphereSphereDistance(aCenterX: number, aCenterY: number, aCenterZ: number, aRadius: number, bCenterX: number, bCenterY: number, bCenterZ: number, bRadius: number): number`:
  Distance between the surfaces of two spheres (negative when overlapping).
- `vectorPoint3dDistance(startX: number, startY: number, startZ: number, endX: number, endY: number, endZ: number, pointX: number, pointY: number, pointZ: number): number`:
  Distance of a point to the infinite line through `start` and `end`.
- `pointLine3dDistance(aStartX: number, aStartY: number, aStartZ: number, aEndX: number, aEndY: number, aEndZ: number, bCenterX: number, bCenterY: number, bCenterZ: number): number`:
  Distance of a point to the segment `aStart–aEnd`.
- `pointNormalPlane3dDistance(aNormal: Vector3, aPoint: Vector3, bPoint: Vector3): number`: Distance of `bPoint` to the
  plane given by its normal and a point on it.

## [`intersection-table-2d.ts`](../../workspaces/physics/src/intersection-table-2d.ts)

### `class IntersectionTable2d`

Intersections between 2D objects, see the `intersection*` functions for the raw-coordinate variants.

- **Static**
  - `lineLineIntersection(lineA: Line2D, lineB: Line2D): ReadonlySimpleVector2 | undefined`
  - `circleCircle(circleA: Circle, circleB: Circle): undefined | [ReadonlySimpleVector2] | [ReadonlySimpleVector2, ReadonlySimpleVector2]`

## [`intersection-table-3d.ts`](../../workspaces/physics/src/intersection-table-3d.ts)

### `class IntersectionTable3d`

Ray intersections between 3D objects, see the `intersection3d*` functions for details.

- **Static**
  - `sphereLine(sphere: Sphere, line: Line3D): ReadonlySimpleVector3 | undefined`
  - `minMaxLine(minMax: MinMax3D, start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): ReadonlySimpleVector3 | undefined`
  - `cylinderLine(cylinder: Cylinder, start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): ReadonlySimpleVector3 | undefined`

## [`intersects-2d.ts`](../../workspaces/physics/src/intersects-2d.ts)

- `intersection2dLineLine(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number): undefined | ReadonlySimpleVector2`:
  Intersection of the segments `(x1, y1)–(x2, y2)` and `(x3, y3)–(x4, y4)`.
- `intersectionCircleCircle(ax: number, ay: number, ar: number, bx: number, by: number, br: number): [ReadonlySimpleVector2] | [ReadonlySimpleVector2, ReadonlySimpleVector2] | undefined`:
  Intersection points of two circle outlines.
- `intersection2dCircleMinMax(cx: number, cy: number, cr: number, minX: number, minY: number, maxX: number, maxY: number): ReadonlySimpleVector2 | undefined`:
  Overlap of a circle and an axis aligned rectangle.
- `intersection2dRectCenterRay(x: number, y: number, minX: number, minY: number, maxX: number, maxY: number, validate: boolean): ReadonlySimpleVector2`:
  Finds the intersection point between the rectangle with parallel sides to the x and y axes the half-line pointing
  towards (x,y) originating from the middle of the rectangle

## [`intersects-3d.ts`](../../workspaces/physics/src/intersects-3d.ts)

- `intersection3dPlane3dPlane(normalA: ReadonlySimpleVector3, dA: number, normalB: ReadonlySimpleVector3, dB: number, epsilon: number): Line3dIntersection | undefined`:
  Computes the line where two planes intersect.
- `intersection3dLineSphere(start: ReadonlySimpleVector3, end: ReadonlySimpleVector3, center: ReadonlySimpleVector3, radius: number): ReadonlySimpleVector3 | undefined`:
  Intersection points of a line and a sphere.
- `intersection3dVectorSquare_2(R1: SimpleVector3, R2: SimpleVector3, S1: SimpleVector3, S2: SimpleVector3, S3: SimpleVector3, limit: number): boolean`
  (**deprecated**): Checks whether the infinite line through `R1` and `R2` crosses the rectangle with corner `S1` and
  edges `S1 → S2`, `S1 → S3`.
- `intersection3dLineCylinder(bottomCenter: ReadonlySimpleVector3, radius: number, height: number, start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): ReadonlySimpleVector3 | undefined`:
  Intersects a ray with a vertical (Y axis aligned) cylinder.
- `cylinderLine(center: ReadonlySimpleVector3, radius: number, height: number, start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): ReadonlySimpleVector3 | undefined`
  (**deprecated**): Intersects a ray with a vertical cylinder given by the center of its axis.
- `intersection3dLineMinMax(start: ReadonlySimpleVector3, end: ReadonlySimpleVector3, minMax: MinMax3D): ReadonlySimpleVector3 | undefined`:
  Intersects a ray with an axis-aligned box (slab method).
- `intersection3dVectorSquare(r1x: number, r1y: number, r1z: number, r2x: number, r2y: number, r2z: number, s1x: number, s1y: number, s1z: number, s2x: number, s2y: number, s2z: number, s3x: number, s3y: number, s3z: number): boolean`
  (**deprecated**): Checks whether the infinite line through `r1` and `r2` crosses the rectangle with corner `s1` and
  edges `s1 → s2`, `s1 → s3`.
- `intersection3dPlaneLineIntersectionAdvanced(planePoint: ReadonlySimpleVector3, planeNormal: ReadonlySimpleVector3, linePoint: ReadonlySimpleVector3, lineDirection: ReadonlySimpleVector3, limit: number, result: Vector3): Vector3 | undefined`:
  Determines the point of intersection between a plane defined by a point and a normal vector and a line defined by a
  point and a direction vector.
- `intersection3dPlaneLine(planePointX: number, planePointY: number, planePointZ: number, planeNormalX: number, planeNormalY: number, planeNormalZ: number, linePointX: number, linePointY: number, linePointZ: number, lineDirectionX: number, lineDirectionY: numb...`:
  Intersection of a plane and a line.

### `interface Line3dIntersection`

Line given by a point and a direction.

- **Properties**: `point: ReadonlySimpleVector3`, `direction: ReadonlySimpleVector3`

## [`objects/2d/capsule-2d.ts`](../../workspaces/physics/src/objects/2d/capsule-2d.ts)

### `class Capsule2D implements MassAble2D`

Represents a 2D capsule shape, which is a rectangle with semicircles at both ends.

- **Constructor**: `constructor(start: SimpleVector2, end: SimpleVector2, radius: number)`
- **Properties**: `length: number`, `boundingRadius: number`, `area: number`, `circuit: number`,
  `momentOfInertia: number`
- **Methods**
  - `toMinMax(): MinMax2D`

## [`objects/2d/circle.ts`](../../workspaces/physics/src/objects/2d/circle.ts)

### `class Circle implements MassAble2D`

2D circle with mass.

- **Constructor**: `constructor(radius: number, center: SimpleVector2)`
- **Static**
  - `fromMinMax({min, max}: MinMax2D, chooseSize: "min" | "max"): Circle`
  - `fromPosSize(posSize: PosSize2D, chooseSize: "min" | "max"): Circle`
- **Properties**: `radius: number`, `center: SimpleVector2`, `circuit: number`, `momentOfInertia: number`,
  `boundingRadius: number`, `area: number`
- **Methods**
  - `toMinMax(): MinMax2D`
  - `raycast(result: RaycastResult, ray: RayCast2D): void`

## [`objects/2d/line-2d.ts`](../../workspaces/physics/src/objects/2d/line-2d.ts)

### `class Line2D implements Object2D`

Represents a 2D line segment defined by two points

- **Constructor**: `constructor(pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2)`
- **Static**
  - `fromArray(array: [ReadonlySimpleVector2, ReadonlySimpleVector2]): Line2D`
  - `fromPoints(aX: number, aY: number, bX: number, bY: number): Line2D`
- **Properties**: `pointA: ReadonlySimpleVector2`, `pointB: ReadonlySimpleVector2`,
  `points: readonly [ReadonlySimpleVector2, ReadonlySimpleVector2]`, `direction: ReadonlySimpleVector2`,
  `length: number`, `boundingRadius: number`, `momentOfInertia: number`
- **Methods**
  - `angle(): number`
  - `clip(sideVector: ReadonlySimpleVector2, length: number): Line2D | undefined`
  - `below(point: ReadonlySimpleVector2): boolean`
  - `getDirection(result: Vector2): Vector2`
  - `getPoints(): ReadonlySimpleVector2[]`
  - `getNormal(result: Vector2): Vector2`
  - `toMinMax(): MinMax2D`

## [`objects/2d/object-2d.ts`](../../workspaces/physics/src/objects/2d/object-2d.ts)

### `interface Object2D`

Base of 2D physics objects.

- **Properties**: `momentOfInertia: number`, `boundingRadius: number`
- **Methods**
  - `rayCast?(ray: Ray2D, result: RayCast2D): void`
  - `toMinMax(): MinMax2D`

### `interface MassAble2D extends Object2D`

2D object with a mass.

- **Properties**: `area: number`, `circuit: number`

### `interface CollideAble2D extends Object2D`

2D object that can collide.

- **Methods**
  - `collideWithPoint(point: ReadonlySimpleVector2): boolean`
  - `collideWithCircle(circle: Circle): boolean`
  - `collideWithMinMax(minMax: MinMax2D): boolean`
  - `collideWithCylinder(cylinder: Cylinder): boolean`

## [`objects/2d/polygon-2d.ts`](../../workspaces/physics/src/objects/2d/polygon-2d.ts)

### `class Polygon2d implements MassAble2D`

Represents a 2D polygon shape defined by a collection of points.

- **Constructor**: `constructor(points: readonly ReadonlySimpleVector2[])`
- **Properties**: `boundingRadius: number`, `centroid: ReadonlySimpleVector2`, `momentOfInertia: number`,
  `area: number`, `circuit: number`
- **Methods**
  - `getInertia(mass: number): number`
  - `isConvex(): boolean`
  - `triangulate(): [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2][]`
  - `toMinMax(): MinMax2D`

## [`objects/2d/ray-2d.ts`](../../workspaces/physics/src/objects/2d/ray-2d.ts)

- `const RayMode: { ANY: string; CLOSEST: string; ALL: string; }`: How a ray cast handles multiple intersections.
- `type RayMode = (typeof RayMode)[keyof typeof RayMode]`: How a ray cast handles multiple intersections.

### `class Ray2D`

Represents a 2D ray with an origin point, direction vector, and length

- **Constructor**: `constructor(origin: ReadonlySimpleVector2, direction: ReadonlySimpleVector2, length: number)`
- **Static**
  - `fromLine(start: ReadonlySimpleVector2, end: ReadonlySimpleVector2): Ray2D`
- **Properties**: `origin: ReadonlySimpleVector2`, `direction: ReadonlySimpleVector2`, `length: number`,
  `end: SimpleVector2`

### `class RaycastResult`

Stores the result of a raycast operation including intersection details

- **Properties**: `normal: Vector2`, `shape?: any`, `body?: any`, `faceIndex: number`, `fraction: number`,
  `isStopped: boolean`
- **Methods**
  - `reset(): void`
  - `getHitDistance(ray: RayCast2D): number`
  - `hasHit(): boolean`
  - `getHitPoint(ray: RayCast2D): SimpleVector2`
  - `stop(): void`
  - `shouldStop(ray: RayCast2D): boolean`
  - `set(normal: SimpleVector2, shape: any, body: any, fraction: number, faceIndex: number): void`

### `class RayCast2D`

Performs raycast operations in 2D space with configurable collision detection

- **Constructor**: `constructor(ray: Ray2D)`
- **Properties**: `checkCollisionResponse: boolean`, `skipBackfaces: boolean`, `collisionMask: number`,
  `collisionGroup: number`, `mode: RayMode`, `callback?: (arg: any) => any`, `ray: Ray2D`, `from: SimpleVector2`,
  `to: SimpleVector2`, `direction: SimpleVector2`
- **Methods**
  - `reportIntersection(result: RaycastResult, fraction: number, normal: SimpleVector2, faceIndex: number): void`

## [`objects/2d/rect.ts`](../../workspaces/physics/src/objects/2d/rect.ts)

### `class Rect implements MassAble2D`

Axis aligned 2D rectangle with mass.

- **Constructor**: `constructor(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2)`
- **Static**
  - `fromSphere({radius, center}: Pick<Circle, "radius" | "center">): Rect`
  - `fromRay({origin, direction, length}: Pick<Ray2D, "origin" | "direction" | "length">, realLength): Rect`
  - `fromPoints(points: SimpleVector2[], offsetX: number, offsetY): Rect`
  - `fromMinMax({min, max}: MinMax2D): Rect`
- **Properties**: `position: ReadonlySimpleVector2`, `size: ReadonlySimpleVector2`, `area: number`,
  `momentOfInertia: number`, `boundingRadius: number`, `circuit: number`, `center: ReadonlySimpleVector2`
- **Methods**
  - `toMinMax(): MinMax2D`

## [`objects/2d/triangle-2d.ts`](../../workspaces/physics/src/objects/2d/triangle-2d.ts)

### `class Triangle2D implements MassAble2D`

Represents a 2D triangle shape defined by three vertices in a 2D space.

- **Constructor**: `constructor(pointA: SimpleVector2, pointB: SimpleVector2, pointC: SimpleVector2)`
- **Properties**: `area: number`, `boundingRadius: number`, `circuit: number`, `momentOfInertia: number`
- **Methods**
  - `getCircumscribedCircle(): Circle`
  - `toMinMax(): MinMax2D`

## [`objects/3d/box.ts`](../../workspaces/physics/src/objects/3d/box.ts)

### `class Box implements VolumeAble3D, CollideAble3D<"minMax" | "cylinder" | "point" | "sphere">`

Axis aligned box given by its position (minimal corner) and size.

- **Constructor**: `constructor(position: ReadonlySimpleVector3, size: ReadonlySimpleVector3)`
- **Static**
  - `fromMinMax(min: ReadonlySimpleVector3, max: ReadonlySimpleVector3, offset?: ReadonlySimpleVector3): Box`
  - `fromPoints(points: ReadonlySimpleVector3[], offset?: ReadonlySimpleVector3): Box`
  - `fromLine(start: ReadonlySimpleVector3, end: ReadonlySimpleVector3, offset?: ReadonlySimpleVector3): Box`
- **Properties**:
  `collideWith: { cylinder: (cylinder: Cylinder) => boolean; point: (point: ReadonlySimpleVector3) => boolean; sphere: (sphere: Sphere) => boolean; minMax: (minMax: MinMax3D) => boolean; }`,
  `intersectionWith: { line: (line: Line3D) => ReadonlySimpleVector3 | undefined; }`, `position: ReadonlySimpleVector3`,
  `size: ReadonlySimpleVector3`, `volume: number`
- **Methods**
  - `getCenter(): ReadonlySimpleVector3`
  - `equals(box: any): boolean`
  - `toMinMax(): MinMax3D`

## [`objects/3d/capsule.ts`](../../workspaces/physics/src/objects/3d/capsule.ts)

### `class Capsule implements VolumeAble3D`

Capsule: a segment swept by a sphere.

- **Constructor**: `constructor(position: ReadonlySimpleVector3, radius: number, height: number)`
- **Static**
  - `fromCylinder(cylinder: Cylinder): Capsule`
- **Properties**: `position: ReadonlySimpleVector3`, `radius: number`, `height: number`,
  `collideWith: { point: (point: ReadonlySimpleVector3) => boolean; }`, `volume: number`
- **Methods**
  - `equals(capsule: any): boolean`
  - `getCenter(): ReadonlySimpleVector3`
  - `toMinMax(): MinMax3D`

## [`objects/3d/cylinder.ts`](../../workspaces/physics/src/objects/3d/cylinder.ts)

### `class Cylinder implements VolumeAble3D, CollideAble3D<"minMax" | "cylinder" | "point" | "sphere">`

Upright (Y axis) cylinder given by its bottom center, radius and height.

- **Constructor**: `constructor(position: ReadonlySimpleVector3, radius: number, height: number)`
- **Static**
  - `fromCapsule(capsule: Capsule): Cylinder`
  - `getVolume(height: number, radius: number): number`
- **Properties**:
  `collideWith: { cylinder: (cylinder: Cylinder) => boolean; point: (point: ReadonlySimpleVector3) => boolean; sphere: (sphere: Sphere) => boolean; minMax: (minMax: MinMax3D) => boolean; }`,
  `intersectionWith: { line: (line: Line3D) => ReadonlySimpleVector3 | undefined; }`, `position: ReadonlySimpleVector3`,
  `radius: number`, `height: number`, `volume: number`
- **Methods**
  - `equals(cylinder: any): boolean`
  - `getCenter(): ReadonlySimpleVector3`
  - `toMinMax(): MinMax3D`

## [`objects/3d/ellipsoid.ts`](../../workspaces/physics/src/objects/3d/ellipsoid.ts)

### `class Ellipsoid implements VolumeAble3D`

Ellipsoid given by its center and radii.

- **Constructor**: `constructor(center: ReadonlySimpleVector3, radius: ReadonlySimpleVector3)`
- **Properties**: `center: ReadonlySimpleVector3`, `radius: ReadonlySimpleVector3`, `volume: number`
- **Methods**
  - `getCenter(): ReadonlySimpleVector3`
  - `equals(ellipsoid: any): boolean`
  - `toMinMax(): MinMax3D`

## [`objects/3d/line-3d.ts`](../../workspaces/physics/src/objects/3d/line-3d.ts)

### `class Line3D implements DistanceAble3D<"point">`

3D line segment.

- **Constructor**: `constructor(pointA: ReadonlySimpleVector3, pointB: ReadonlySimpleVector3)`
- **Static**
  - `fromPoints(aX: number, aY: number, aZ: number, bX: number, bY: number, bZ: number): Line3D`
- **Properties**: `pointA: ReadonlySimpleVector3`, `pointB: ReadonlySimpleVector3`,
  `collideWith: { cylinder: (cylinder: Cylinder) => boolean; point: (point: ReadonlySimpleVector3, tolerance: number) => boolean; sphere: (sphere: Sphere) => boolean; minMax: (minMax: MinMax...`,
  `intersectionWith: { cylinder: (cylinder: Cylinder) => ReadonlySimpleVector3 | undefined; sphere: (sphere: Sphere) => ReadonlySimpleVector3 | undefined; minMax: (minMax: MinMax3D) => Reado...`,
  `distanceTo: { point: (point: ReadonlySimpleVector3) => number; }`, `vectorToPointA: Vector3`,
  `vectorToPointB: Vector3`, `length: number`, `lengthSQ: number`, `boundingRadius: number`
- **Methods**
  - `getCenter(): ReadonlySimpleVector3`
  - `equals(line: any): boolean`
  - `toMinMax(): MinMax3D`

## [`objects/3d/object-3d.ts`](../../workspaces/physics/src/objects/3d/object-3d.ts)

### `interface Object3D`

Base of 3D physics objects.

- **Methods**
  - `toMinMax(): MinMax3D`
  - `equals(object: any): boolean`
  - `getCenter(): ReadonlySimpleVector3`

### `interface GPhysics<T>`

One operation (e.g. collision test) implemented for every 3D shape.

- **Methods**
  - `cylinder(cylinder: Cylinder): T`
  - `ellipsoid(ellipsoid: Ellipsoid): T`
  - `triangle(triangle: Triangle3D): T`
  - `line(line: Line3D): T`
  - `plane(plane: Plane3D): T`
  - `ray(ray: Ray3D): T`
  - `point(point: ReadonlySimpleVector3): T`
  - `box(box: ReadonlySimpleVector3): T`
  - `sphere(sphere: Sphere): T`
  - `minMax(minMax: MinMax3D): T`

### `interface CollideAble3D<T extends keyof GPhysics<boolean>> extends Object3D`

3D object supporting collision tests with the shapes `T`.

- **Properties**: `collideWith: Pick<GPhysics<boolean>, T>`

### `interface DistanceAble3D<T extends keyof GPhysics<number>> extends Object3D`

3D object supporting distance computations to the shapes `T`.

- **Properties**: `distanceTo: Pick<GPhysics<number>, T>`

### `interface IntersectAble3D<T extends keyof GPhysics<ReadonlySimpleVector3>> extends Object3D`

3D object supporting intersection computations with the shapes `T`.

- **Properties**: `intersectionWith: Pick<GPhysics<ReadonlySimpleVector3>, T>`

### `interface VolumeAble3D extends Object3D`

3D object with a volume.

- **Properties**: `volume: number`

## [`objects/3d/plane-3d.ts`](../../workspaces/physics/src/objects/3d/plane-3d.ts)

### `class Plane3D`

Infinite plane given by its normal and distance from the origin.

- **Constructor**: `constructor(normal: ReadonlySimpleVector3, point: ReadonlySimpleVector3)`
- **Static**
  - `fromNormalAndDistance(normal: ReadonlySimpleVector3, distance: number): Plane3D`
  - `fromPoints(pointA: ReadonlySimpleVector3, pointB: ReadonlySimpleVector3, pointC: ReadonlySimpleVector3): Plane3D`
  - `fromTriangle(triangle: Triangle3D): Plane3D`
  - `fromPointAndNormal(point: ReadonlySimpleVector3, normal: ReadonlySimpleVector3): Plane3D`
- **Properties**: `normal: ReadonlySimpleVector3`, `d: number`, `point: ReadonlySimpleVector3`
- **Methods**
  - `isFacingTo(point: ReadonlySimpleVector3): boolean`
  - `signedDistanceTo(point: ReadonlySimpleVector3): number`

## [`objects/3d/ray-3d.ts`](../../workspaces/physics/src/objects/3d/ray-3d.ts)

### `class Ray3D`

Ray given by its origin, direction and length.

- **Constructor**: `constructor(origin: ReadonlySimpleVector3, direction: ReadonlySimpleVector3, length: number)`
- **Static**
  - `fromLine(start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): Ray3D`
- **Properties**: `origin: ReadonlySimpleVector3`, `direction: ReadonlySimpleVector3`, `length: number`,
  `end: SimpleVector3`
- **Methods**
  - `getMinMaxIntersection(minMax: MinMax3D): undefined | SimpleVector3`
  - `getSphereIntersection(center: ReadonlySimpleVector3, radius: number): undefined | SimpleVector3`

## [`objects/3d/sphere.ts`](../../workspaces/physics/src/objects/3d/sphere.ts)

### `class Sphere implements VolumeAble3D, CollideAble3D<"minMax" | "cylinder" | "point" | "sphere">, DistanceAble3D<"sphere">`

Sphere given by its center and radius.

- **Constructor**: `constructor(center: ReadonlySimpleVector3, radius: number)`
- **Static**
  - `fromTriangle(triangle: Triangle3D): Sphere`
  - `fromLine(start: ReadonlySimpleVector3, end: ReadonlySimpleVector3): Sphere`
  - `fromPoints(points: ReadonlySimpleVector3[], optionalCenter?: ReadonlySimpleVector3): Sphere`
  - `getVolume(radius: number): number`
- **Properties**: `center: ReadonlySimpleVector3`, `radius: number`,
  `collideWith: { cylinder: (cylinder: Cylinder) => boolean; point: (point: ReadonlySimpleVector3) => boolean; sphere: (sphere: Sphere) => boolean; minMax: (minMax: MinMax3D) => boolean; }`,
  `intersectionWith: { line: (line: Line3D) => ReadonlySimpleVector3 | undefined; }`,
  `distanceTo: { point: (point: ReadonlySimpleVector3) => number; sphere: (sphere: Sphere) => number; }`,
  `volume: number`
- **Methods**
  - `equals(sphere: any): boolean`
  - `getCenter(): ReadonlySimpleVector3`
  - `toMinMax(): MinMax3D`

## [`objects/3d/triangle-3d.ts`](../../workspaces/physics/src/objects/3d/triangle-3d.ts)

### `class Triangle3D implements Object3D`

3D triangle.

- **Constructor**:
  `constructor(pointA: ReadonlySimpleVector3, pointB: ReadonlySimpleVector3, pointC: ReadonlySimpleVector3)`
- **Properties**: `pointA: ReadonlySimpleVector3`, `pointB: ReadonlySimpleVector3`, `pointC: ReadonlySimpleVector3`
- **Methods**
  - `getNormal(): ReadonlySimpleVector3`
  - `getCenter(): ReadonlySimpleVector3`
  - `equals(triangle: any): boolean`
  - `getPlane(): Plane3D`
  - `collideWithMinMax(minMax: MinMax3D): boolean`
  - `toMinMax(): MinMax3D`

## [`objects/object-2d-convertors.ts`](../../workspaces/physics/src/objects/object-2d-convertors.ts)

- `convertMinMaxToPosSize2D({min, max}: ReadonlyMinMax2D): PosSize2D`: Converts an axis-aligned box from `min`/`max`
  corners to `position`/`size`.
- `convertPosSizeToMinMax2D({position, size}: ReadonlyPosSize2D): MinMax2D`: Converts an axis-aligned box from
  `position`/`size` to `min`/`max` corners.

## [`objects/object-3d-convertors.ts`](../../workspaces/physics/src/objects/object-3d-convertors.ts)

- `convertMinMaxToPosSize3D({min, max}: ReadonlyMinMax3D): PosSize3D`: Converts an axis-aligned box from `min`/`max`
  corners to `position`/`size`.
- `convertPosSizeToMinMax3D({position, size}: ReadonlyPosSize3D): MinMax3D`: Converts an axis-aligned box from
  `position`/`size` to `min`/`max` corners.

## [`quad-tree/quad-tree.ts`](../../workspaces/physics/src/quad-tree/quad-tree.ts)

- `type QuadQuarter = "TL" | "TR" | "BR" | "BL"`: Quadrant of a `QuadBoxWithRect`.

### `class QuadBox`

Axis-aligned box defined by its minimal (`low`) and maximal (`high`) corner.

- **Constructor**: `constructor(low: ReadonlySimpleVector2, high: ReadonlySimpleVector2)`
- **Properties**: `low: ReadonlySimpleVector2`, `high: ReadonlySimpleVector2`
- **Methods**
  - `contains(point: ReadonlySimpleVector2): boolean`
  - `overlaps(box: QuadBox): boolean`
  - `containsBox(box: QuadBox): boolean`
  - `split(): [QuadBox, QuadBox, QuadBox, QuadBox]`

### `abstract class AbstractPointQuadTree<Entry, Self extends AbstractPointQuadTree<Entry, Self>>`

Shared implementation of the point quad trees.

- **Properties**: `box: QuadBox`, `protected getPoint(entry: Entry): ReadonlySimpleVector2`, `size: number`
- **Methods**
  - `iterateTree(callback: (tree: Self, values: readonly Entry[], depth: number) => unknown, depth: number): void`
  - `queryRange(box: QuadBox, result: Entry[]): Entry[]`
  - `removePoint(point: ReadonlySimpleVector2): boolean`
  - `clear(): void`

### `class QuadTreeWithPoint<T extends ReadonlySimpleVector2> extends AbstractPointQuadTree<T, QuadTreeWithPoint<T>>`

Quad tree storing items that are points themselves.

- **Constructor**: `constructor(box: QuadBox, max: number)`
- **Methods**
  - `insert(value: T): QuadTreeWithPoint<T> | undefined`
  - `queryPoint(point: ReadonlySimpleVector2): T | null`

### `interface QuadTreeEntry<T>`

Entry of a `QuadTree`.

- **Properties**: `point: ReadonlySimpleVector2`, `value: T`

### `class QuadTree<T> extends AbstractPointQuadTree<QuadTreeEntry<T>, QuadTree<T>>`

Quad tree storing values at points.

- **Constructor**: `constructor(box: QuadBox, max: number)`
- **Methods**
  - `insert(point: ReadonlySimpleVector2, value: T): QuadTree<T> | undefined`
  - `queryPoint(point: ReadonlySimpleVector2): T | null`

### `class QuadTreeWithPointProvider<T> extends AbstractPointQuadTree<T, QuadTreeWithPointProvider<T>>`

Quad tree storing arbitrary items; the position of an item is read by `pointProvider`.

- **Constructor**: `constructor(box: QuadBox, pointProvider: (item: T) => ReadonlySimpleVector2, max: number)`
- **Properties**: `pointProvider: (item: T) => ReadonlySimpleVector2`
- **Methods**
  - `insert(value: T): QuadTreeWithPointProvider<T> | undefined`
  - `queryPoint(point: ReadonlySimpleVector2): T | null`

### `class QuadBoxWithRect extends QuadBox`

`QuadBox` with a precomputed center and helpers for `MinMax2D` rectangles.

- **Constructor**: `constructor(low: ReadonlySimpleVector2, high: ReadonlySimpleVector2)`
- **Properties**: `center: ReadonlySimpleVector2`
- **Methods**
  - `split(): [QuadBoxWithRect, QuadBoxWithRect, QuadBoxWithRect, QuadBoxWithRect]`
  - `overlapsMinMax(box: MinMax2D): boolean`
  - `containsMinMax(box: MinMax2D): boolean`
  - `isOnlyOneQuarter(box: MinMax2D): null | QuadQuarter`

### `class QuadTreeWithRect<T extends MinMax2D>`

Loose quad tree of rectangles

- **Constructor**: `constructor(box: QuadBoxWithRect, maxDepth: number, parent?: QuadTreeWithRect<T>)`
- **Methods**
  - `iterateBoxesUpside(callback: (value: QuadBoxWithRect) => unknown): void`
  - `iterateValues(callback: (value: T) => unknown): void`
  - `query(box: MinMax2D, result: T[]): T[]`
  - `move(oldBox: T, newBox: T): QuadTreeWithRect<T>`
  - `moveInternally(oldBox: T, newBox: T): QuadTreeWithRect<T>`
  - `add(box: T): QuadTreeWithRect<T>`
  - `remove(box: T): boolean`

## [`ray/ray-3d-iterable.ts`](../../workspaces/physics/src/ray/ray-3d-iterable.ts)

### `class Ray3Iterable extends Ray3D`

A `Ray3D` with a cursor that can be moved along the ray.

- **Methods**
  - `step(scale: number): void`

## [`ray/raycaster.ts`](../../workspaces/physics/src/ray/raycaster.ts)

### `interface RayCasterHit`

Result of a `RayCaster` cast.

- **Properties**: `point: SimpleVector3`, `distance: number`

### `class RayCaster`

Casts a ray against primitives and accepts only hits between `near` and `far` (similar to three.js `Raycaster`).

- **Constructor**: `constructor(origin: ReadonlySimpleVector3, direction: ReadonlySimpleVector3, near: number, far)`
- **Properties**: `near: number`, `far: number`, `ray: Ray3D`
- **Methods**
  - `castMinMax(minMax: MinMax3D): RayCasterHit | undefined`
  - `castSphere(center: ReadonlySimpleVector3, radius: number): RayCasterHit | undefined`

## [`ray/voxel-ray-caster.ts`](../../workspaces/physics/src/ray/voxel-ray-caster.ts)

### `class VoxelRayCaster<T extends { block: unknown; position: ReadonlySimpleVector3; }> extends Ray3Iterable`

Walks along a ray through a voxel world and returns the first solid block.

- **Constructor**:
  `constructor(world: { getBlockByPosition(x: number, y: number, z: number): T; }, blockSize: number, origin: ReadonlySimpleVector3, direction: ReadonlySimpleVector3, isSolid: (block: T) => ...`
- **Methods**
  - `getBlock(stepSize: number, maxLength: number): VoxelRayData<T>`

## [`ray/voxel-ray-data.ts`](../../workspaces/physics/src/ray/voxel-ray-data.ts)

### `class VoxelRayData<T>`

Result of `VoxelRayCaster.getBlock`.

- **Constructor**:
  `constructor(fixedPosition: SimpleVector3 | undefined, lastPosition: SimpleVector3 | undefined, rayEnd: SimpleVector3 | undefined, blockData: Partial<T>)`
- **Static**
  - `getEmpty: () => VoxelRayData<S>`
- **Properties**: `fixedPosition: SimpleVector3 | undefined`, `lastPosition: SimpleVector3 | undefined`,
  `rayEnd: SimpleVector3 | undefined`, `blockData: Partial<T>`
- **Methods**
  - `hitBlock(): boolean`

## [`spatial-hash/spatial-hash.ts`](../../workspaces/physics/src/spatial-hash/spatial-hash.ts)

- `type SpatialHashRenderContext = Pick<CanvasRenderingContext2D, "strokeRect" | "strokeStyle">`: Minimal canvas API
  used by the debug renderers.
- `type Bucket<T extends SpatialHashEntity = SpatialHashEntity> = SpatialHashBucket<T>` (**deprecated**)

### `interface SpatialHashEntity`

A circular entity stored in a `StaticSpatialHash`.

- **Properties**: `x: number`, `y: number`, `r: number`

### `class SpatialHashBucket<T extends SpatialHashEntity = SpatialHashEntity>`

A single cell of a `StaticSpatialHash`.

- **Constructor**: `constructor(index: number)`
- **Properties**: `index: number`, `length: number`
- **Methods**
  - `forEachEntity(callback: (entity: T, index: number) => unknown): void`
  - `addEntity(entity: T): void`
  - `removeEntity(entity: T): boolean`

### `class Bucket<T extends SpatialHashEntity = SpatialHashEntity>`

**Deprecated.**

- **Constructor**: `constructor(index: number)`
- **Properties**: `index: number`, `length: number`
- **Methods**
  - `forEachEntity(callback: (entity: T, index: number) => unknown): void`
  - `addEntity(entity: T): void`
  - `removeEntity(entity: T): boolean`

### `class StaticSpatialHash<T extends SpatialHashEntity = SpatialHashEntity>`

Uniform grid of `width × height` cells of size `tileSize`, starting at `[0, 0]`.

- **Constructor**: `constructor(width: number, height: number, tileSize: number)`
- **Properties**: `width: number`, `height: number`, `tileSize: number`
- **Methods**
  - `addEntity(entity: T): void`
  - `removeEntity(entity: T): boolean`
  - `getNearby(entity: SpatialHashEntity, result: Set<T>): Set<T>`
  - `renderTilesFor(context: SpatialHashRenderContext, entity: SpatialHashEntity): void`
  - `renderMap(context: SpatialHashRenderContext): void`

### `class StaticSpatialHashWithSmallObjects<T extends SpatialHashEntity = SpatialHashEntity> extends StaticSpatialHash<T>`

Variant of `StaticSpatialHash` for entities with a radius of at most `tileSize`.

- **Constructor**: `constructor(width: number, height: number, tileSize: number)`
- **Properties**: `protected readonly queryMargin: number`
- **Methods**
  - `addEntity(entity: T): void`
  - `removeEntity(entity: T): boolean`
