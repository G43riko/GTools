# AGENTS.md: @g43/math

Vectors, matrices, quaternion. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/math.md), [class diagram](../../documentation/package-internals.md#math).

## What to use

| Need                                        | Use                                                                 |
| :------------------------------------------ | :------------------------------------------------------------------ |
| a plain vector without methods              | `SimpleVector.create2/3/4`, constants `ZERO_2`, `ONE_2`…            |
| an operation on plain vectors, a new result | static methods: `Vector2.sum(a, b)`                                 |
| the same without allocation                 | static methods with `result`: `Vector2.sum(a, b, out)`              |
| a chain of changes of one vector            | instance methods: `v.add(b).mul(2)`                                 |
| view, projection, model matrix              | static factories of `Mat4`                                          |
| 2D transformations                          | `Mat3`                                                              |
| rotation                                    | `Quaternion.fromEuler(degrees)`, applied by `Vector3.transformQuat` |

Scalar functions (`clamp`, `lerp`, `toRadians`) are in `utils`, geometry of shapes in `physics`.

## Traps

- Instance methods change `this`. These return a new object: `cross`, `perpendicular`, `Vector2.rotate` and everything
  starting with `get`.
- Static `normalize(vec, result = vec)` and `invert(vec, result = vec)` change the input when `result` is missing.
- `sqrtDist` and `distSqrt` return the squared distance.
- `Vector2.UP` is `(0, 1)`, which is down on a canvas.
- Matrices are column-major: `data[column * 4 + row]`, translation at 12, 13, 14.
- `Quaternion.fromEuler` takes degrees, `toEuler` returns radians, `toEulerDegrees` is the inverse.
- `new Quaternion()` is all zeros, not the identity. Use `new Quaternion(0, 0, 0, 1)`.
- `SimpleMat4.from` ignores rotation, `fromQuaternion` and `getRotation` have bugs, static `Vector3.rotate` always
  throws. Read [TODO.md](../../TODO.md#math) before using less common methods.

## Rules

- Methods with the same meaning have the same name and parameter order in `Vector2`, `Vector3`, `Vector4`, `VectorXZ`.
  When adding one, consider all of them and the `Vector` interface.
- Accept `ReadonlySimpleVector…`; write to `result` by assigning `x`, `y`, `z`, not by `setData`, so that plain objects
  work.
- `result` may be the same object as an input: read all values before writing.
- Hot code: no spread, no destructuring to arrays, no closures. Compare with a `*.bench.ts`.
