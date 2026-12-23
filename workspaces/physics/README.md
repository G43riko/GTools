[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/physics)](https://jsr.io/@g43/physics)
[![JSR Score](https://jsr.io/badges/@g43/physics/score)](https://jsr.io/@g43/physics)

# @g43/physics

Geometry for games and simulations: collisions, distances, intersections, ray casting, curves and spatial indexes in 2D
and 3D.

## Installation

```bash
deno add jsr:@g43/physics
# or
npx jsr add @g43/physics
```

## Features

- **Functions with raw numbers** without allocation: `rectRect2dCollision`, `collision3dSphereSphere`,
  `distance2dPointLine`, …
- **Tables taking objects**: `CollisionTable2d`, `CollisionTable3d`, `DistanceTable2d`, `IntersectionTable2d`,
  `IntersectionTable3d`.
- **Objects**: `Rect`, `Circle`, `Capsule2D`, `Line2D`, `Triangle2D`, `Polygon2d`; `Box`, `Sphere`, `Cylinder`,
  `Capsule`, `Ellipsoid`, `Line3D`, `Plane3D`, `Triangle3D`.
- **Bounding volumes**: `AABB2`, `AABB3`, `Obb3`, `BoundingSphere`.
- **Rays**: `Ray2D`, `Ray3D`, `RayCaster`, `VoxelRayCaster`.
- **Curves**: quadratic and cubic Bézier curves in 2D and 3D, `ArcCurve`.
- **Spatial indexes**: `QuadTree` and its variants, `QuadTreeWithRect`, `StaticSpatialHash`.

## Usage

```typescript
import { CollisionTable2d, QuadBox, QuadTree, rectRect2dCollision, Sphere } from "@g43/physics";

// Raw numbers: x, y, width, height
rectRect2dCollision(0, 0, 10, 10, 5, 5, 10, 10); // true

// Plain objects
CollisionTable2d.pointMinMax({ x: 5, y: 5 }, { min: { x: 0, y: 0 }, max: { x: 10, y: 10 } }); // true

// Objects with methods
const sphere = new Sphere({ x: 0, y: 0, z: 0 }, 2);
sphere.collideWith.sphere(new Sphere({ x: 3, y: 0, z: 0 }, 2)); // true

// Spatial index
const tree = new QuadTree<string>(new QuadBox({ x: 0, y: 0 }, { x: 100, y: 100 }), 4);
tree.insert({ x: 10, y: 20 }, "tree");
tree.queryPoint({ x: 10, y: 20 }); // "tree"
```

## Supported pairs

`X` exact, `A` approximate, empty: not implemented, `J`: not implemented here, but exists in
[JavaUtils](https://github.com/G43riko/JavaUtils/blob/master/GLib2/src/main/java/org/physics/physics.md). Known problems
of some functions are in [TODO.md](https://github.com/G43riko/GTools/blob/master/TODO.md).

### 2D

#### Collision 2D

|         | Point | Line | Circle | Rect | Polygon | Ray |
| :------ | :---: | :--: | :----: | :--: | :-----: | :-: |
| Point   |       |      |   X    |  X   |    X    |     |
| Line    |   _   |  X   |        |  X   |         |     |
| Circle  |   _   |  _   |   X    |  X   |         |  X  |
| Rect    |   _   |  _   |   _    |  X   |         |  X  |
| Polygon |   _   |  _   |   _    |  _   |         |     |

#### Distance 2D

|        | Point | Line | Circle | Rect |
| :----- | :---: | :--: | :----: | :--: |
| Point  |   X   |  X   |   X    |      |
| Line   |   _   |      |        |      |
| Circle |   _   |  _   |   X    |  X   |
| Rect   |   _   |  _   |   _    |      |

#### Intersection 2D

|        | Line | Circle | Rect | Ray |
| :----- | :--: | :----: | :--: | :-: |
| Line   |  X   |        |      |     |
| Circle |  _   |   X    |  X   |     |
| Rect   |  _   |   _    |      |  A  |

The ray is intersected only when it starts in the center of the rectangle.

### 3D

#### Collision 3D

|           | Point | Line | Sphere | Box | Cylinder | Capsule | Ellipsoid | Triangle |
| :-------- | :---: | :--: | :----: | :-: | :------: | :-----: | :-------: | :------: |
| Point     |       |      |   X    |  X  |    X     |    X    |     X     |          |
| Line      |   _   |      |   X    |  X  |          |         |     A     |          |
| Sphere    |   _   |  _   |   X    |  X  |    A     |         |           |          |
| Box       |   _   |  _   |   _    |  X  |    X     |         |           |    X     |
| Cylinder  |   _   |  _   |   _    |  _  |    X     |         |     J     |          |
| Capsule   |   _   |  _   |   _    |  _  |    _     |         |           |          |
| Ellipsoid |   _   |  _   |   _    |  _  |    _     |    _    |     J     |          |
| Triangle  |   _   |  _   |   _    |  _  |    _     |    _    |     _     |          |

Boxes are axis aligned. Two oriented boxes: `Obb3.collideWithObb`. A line and a bounded rectangle in space:
`collision3dLineRectangle`.

#### Distance 3D

|        | Point | Line | Sphere | Plane |
| :----- | :---: | :--: | :----: | :---: |
| Point  |   X   |  X   |   X    |   X   |
| Line   |   _   |      |        |       |
| Sphere |   _   |  _   |   X    |       |
| Plane  |   _   |  _   |   _    |       |

#### Intersection 3D

|       | Sphere | Box | Cylinder | Plane |
| :---- | :----: | :-: | :------: | :---: |
| Line  |   X    |  X  |    X     |   X   |
| Plane |        |     |          |   X   |

See also [3D shapes](https://www.skillsyouneed.com/num/3d-shapes.html).

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).
