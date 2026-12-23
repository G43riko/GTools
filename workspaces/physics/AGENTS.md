# AGENTS.md: @g43/physics

Geometry: collisions, distances, intersections, rays, curves, spatial indexes. There is no simulation. General rules:
[root AGENTS.md](../../AGENTS.md). [API index](../../documentation/api/physics.md),
[diagrams](../../documentation/package-internals.md#physics), [table of shape pairs](README.md).

## Where things are

| Path                                   | Contents                                                    |
| :------------------------------------- | :---------------------------------------------------------- |
| `collisions-2d.ts`, `collisions-3d.ts` | pure functions → `boolean`                                  |
| `distances-2d.ts`, `distances-3d.ts`   | pure functions → `number`                                   |
| `intersects-2d.ts`, `intersects-3d.ts` | pure functions → points                                     |
| `closest-*.ts`, `bounders-2d.ts`       | closest point, keeping inside bounds                        |
| `*-table-2d.ts`, `*-table-3d.ts`       | the same taking objects                                     |
| `objects/2d`, `objects/3d`             | shapes with `collideWith`, `intersectionWith`, `distanceTo` |
| `bounding-boxes/`                      | `AABB2`, `AABB3`, `Obb3`, `BoundingSphere`                  |
| `ray/`, `curves/`                      | ray casters, Bézier curves                                  |
| `quad-tree/`, `spatial-hash/`          | spatial indexes                                             |

## Adding a pair of shapes

1. Pure function taking numbers, named like its neighbours: `rectRect2dCollision`, `collision3dSphereBox`,
   `distance2dPointLine`, `intersection3dLinePlane`.
2. Method in the table class.
3. Entry in the `collideWith` / `distanceTo` / `intersectionWith` map of both objects and in its type.
4. Tests of: apart, overlapping, touching, one inside the other, degenerate size.
5. The table in [README.md](README.md).

## Traps

- `new Circle(radius, center)` but `new Sphere(center, radius)`.
- `Cylinder` has its position at the center of the bottom.
- Touching counts as a collision in 2D, not in 3D (box × box).
- `collision3dSphereBoxMinMax` expects the **squared** radius and its callers pass a plain one.
- `collision3dLineBox` takes the center and half of the size, and tests an infinite line.
- `AABB3.fromCenterAndSize` swaps `min` and `max`; its test asserts that.
- A `Ray2D` without a length does not hit a `Circle`.
- `distance2dPointLine` is the distance to a segment, `distance2dPointLineNew` to an infinite line.
- `Plane3D` stores `d = -distance`.
- `StaticSpatialHash.removeEntity` needs the entity at the position where it was added.
  `QuadTreeWithRect.moveInternally` must not be used from outside, use `move`.
- Use `SpatialHashBucket`, `Bucket` is deprecated here.

Details: [TODO.md](../../TODO.md#physics).
