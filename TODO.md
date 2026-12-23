# TODO

The single place for plans, known bugs, issues and ideas. Do not add `TODO` / `FIXME` comments to the code or new plan
files; add a line here, and remove it when it is done.

- [Security: do this first](#security-do-this-first)
- [Plans](#plans)
- [Bugs](#bugs)
- [Issues and inconsistencies](#issues-and-inconsistencies)
- [Infrastructure](#infrastructure)
- [Potential improvements](#potential-improvements)

Marks: **[run]** the behaviour was reproduced by running the code, **[read]** found by reading only, so confirm it
first. **(test)** an existing test asserts the current wrong behaviour and has to change with the fix.

## Security: do this first

- [ ] **Revoke the SonarCloud token** that was written in the root `README.md` (docker example). The file now contains a
      placeholder, but the value stays in the git history.
- [ ] Revoke the Coveralls `repo_token` in `.coveralls.yml` and delete the file.
- [ ] Revoke the Code Climate `CC_TEST_REPORTER_ID` in `.travis.yml` and delete the file.

## Plans

### New features

- [ ] Port from [JavaUtils](https://github.com/G43riko/JavaUtils) (from the original README):
  - [ ] [`QuadIterator`](https://github.com/G43riko/JavaUtils/blob/master/GLib2/src/main/java/org/utils/QuadIterator.java)
  - [ ] [noises](https://github.com/G43riko/JavaUtils/tree/master/GLib2/src/main/java/org/utils/noises)
  - [ ] [`Bresenhams3D`](https://github.com/G43riko/JavaUtils/blob/master/GLib2/src/test/java/org/glib2/math/Bresenhams3D.java)
  - [ ] [`GeometryUtils`](https://github.com/G43riko/JavaUtils/blob/master/GLib2/src/main/java/org/utils/GeometryUtils.java)
- [ ] physics: fill the empty cells of the shape pair tables in the [physics README](workspaces/physics/README.md).
- [ ] math: `Vector3.lerp`, `Vector3.center`, `clamp` for `Vector2` and `Vector3`.
- [ ] math: `Quaternion` identity, `slerp`, `conjugate`, `inverse`; implement `Vector3.rotate` (now always throws).
- [ ] utils: `debounce`, `throttle` (new `function-utils.ts`), `deepClone`, `deepEqual`, a `range` generator.
- [ ] utils: `ping` with `retries` and `retryDelay`; replace `any` in its error handling.
- [ ] utils: `convertDistance` and `convertDuration` between all units.
- [ ] tools: `Color.toHsl` (`fromHsl` exists), a `maxResults` parameter of `Grid2ArrayHolder.getNearest`.
- [ ] svg: text and ellipse in `PaintSvgDrawer`, finish `SvgBarDiagram`.
- [ ] canvas: a renderer of `DrawingObject[]`, as `PaintSvgDrawer` is for SVG.
- [ ] html: sorting, filtering, selection and row clicks in `TableMaker` (the configuration already offers them).
- [ ] world-generation: heights and biomes on `GraphHolder`; replace `fromDelaunatorHolderOld`.

### Clean-up

- [ ] Remove deprecated API in the next minor version:

| Deprecated                                                   | File                                                  | Replacement                   |
| :----------------------------------------------------------- | :---------------------------------------------------- | :---------------------------- |
| `Vector2.average`                                            | `workspaces/math/src/vector2.ts`                      | `Vector2.center`              |
| `intersection3dVectorSquare`, `intersection3dVectorSquare_2` | `workspaces/physics/src/intersects-3d.ts`             | `collision3dLineRectangle`    |
| `cylinderLine`                                               | `workspaces/physics/src/intersects-3d.ts`             | `intersection3dLineCylinder`  |
| `Bucket` (class and type)                                    | `workspaces/physics/src/spatial-hash/spatial-hash.ts` | `SpatialHashBucket`           |
| `PositionAble.position`                                      | `workspaces/drawing/src/interfaces/positionable.ts`   | `x`, `y`                      |
| `SizeAble.size`                                              | `workspaces/drawing/src/interfaces/sizeAble.ts`       | `width`, `height`             |
| `StaticCanvasDrawer.getCircularText`                         | `workspaces/canvas/src/static-canvas-drawer.ts`       | `DrawerUtils.getCircularText` |
| `KeyValueCounter` (not exported)                             | `workspaces/tools/src/stats/key-value-counter.ts`     | `Histogram`                   |
| `Random.randomInt`                                           | `workspaces/tools/src/random.ts`                      | `Random.int`                  |
| `KeysOld`                                                    | `workspaces/enums/src/keys.ts`                        | `Keys`                        |
| `min`                                                        | `workspaces/utils/src/array-utils.ts`                 | `Math.min`                    |
| `createUnathorizedResponse`                                  | `workspaces/deno-server/src/response-utils.ts`        | `createUnauthorizedResponse`  |

- [ ] Decide about code that is written but not exported: `ArrayHolder`, `ArrayNibbleHolder`, `TypedArrayHolder`,
      `SpatialHashGrid`, `hex-map/hex-direction.ts` (tools), `removeAccentedCharactersAlt` (utils). Export or delete.
- [ ] Delete `.ai/improvements.md` and `.ai/potential-improvements.md`: mostly finished, the open items are in this
      file.

## Bugs

### utils

- [ ] **[run]** `convertDistance(1, M, CM)` returns 1000 instead of 100 (`distance-utils.ts` multiplies metres by 1000).
- [ ] **[run]** `convertDistance` throws for every target except M, KM and CM, unless converting KM to MI.
- [ ] **[run]** `parseDuration("1.5h")` returns 5 hours; the pattern matches only `5h`.
- [ ] **[run]** `parseDuration(5000, DurationUnit.S)` returns 5000: numeric input is not converted to `outputUnit`.
- [ ] **[run]** `extractButtonFromEvent` returns `UNKNOWN` for the back button (3) and throws for forward (4), although
      `Button.BACK` and `Button.FORWARD` exist.
- [ ] **[run]** `setNestedProperty` throws on a `null` in the path and allows prototype pollution
      (`"constructor.prototype.x"`). Matters when the path comes from a user.
- [ ] **[run]** `convertDuration` throws for hours, days, weeks and years as the source unit.
- [ ] **[run]** `isPowerOf2(0)` returns `true`; the function also works with 32 bits only.
- [ ] **[read]** `parseBooleanValue` logs an error and calls `JSON.parse` for unknown text, so it may throw.
- [ ] **[read]** `Vector3ToDirection7` ignores `y` when `z` is not 0.
- [ ] **[read]** `binomialCoefficient` returns 1 for a negative `k`.
- [ ] **[read]** `pixelizeImage` draws over semi-transparent pixels, which stay visible below.

### enums

- [ ] **[run]** Constant objects have no `as const`, so `type Days` is `string` and `const day: Days = "nonsense"`
      compiles. The same in drawing `DrawingObjectType`, physics `IntersectionType` and `RayMode`, tools `HexDirection`.
- [ ] **[read]** `Keys` has no `K` (`"KeyK"`).

### math

- [ ] **[run]** `SimpleMat4.fromQuaternion` writes the quaternion's x, y, z into the translation.
- [ ] **[run]** `SimpleMat4.from` accepts and silently ignores `rotation`, `angle`, `axes`, `rotX`, `rotY`, `rotZ`.
- [ ] **[run]** `getRotation` is wrong for a matrix with non-uniform scale (elements are divided by the scale of the
      wrong axis).
- [ ] **[run]** `Vector3.getInverted(result)` and `Vector4.getInverted(result)` invert `result` instead of `this`.
- [ ] **[run]** `Vector4.normalize(vec, result)` divides `result` instead of `vec`; a zero vector gives `NaN`, although
      the documentation says it stays zero.
- [ ] **[run]** `Vector4.isZero` ignores `w`.
- [ ] **[run]** `Vector2.min` and `max` throw when `result` is a plain object (`result.setData is not a function`).
- [ ] **[run]** `LatLong.toString` prints `[1, 2}]`. **[read]** `fixedSize = 0` is ignored.
- [ ] **[run]** `new Quaternion()` is `(0, 0, 0, 0)`, not the identity.
- [ ] **[read]** `Vector3.refract` computes a reflection.
- [ ] **[read]** `Vector2.invert(vec)` changes its input when no result is given, unlike `getAbs`, `sum` and `sub`.
- [ ] **[read]** `angle` methods pass an unclamped value to `Math.acos`; rounding can produce `NaN`.
- [ ] **[read]** `Vector2.isVisible` compares angles without an absolute value and without wrapping.

### tools

- [ ] **[run]** **`Random` repeats after 10 466 numbers**, for every seed tried (six). `a * state` exceeds 2^53 and
      loses precision, so the generator falls into a short cycle. Affects world generation too. Multiply with
      `Math.imul` or BigInt; every seeded result will change.
- [ ] **[read]** `Random.nextFloat` divides by `m - 1`, so it can return 1 and `nextIntBetween` can return its excluded
      maximum.
- [ ] **[read]** `Random.items` promises repetitions but there are none, and shuffles with a biased `sort`.
- [ ] **[run]** `Color.parse("rgba(1, 2, 3, 0.5)")` ignores the alpha. `#RGB` and `#RGBA` throw.
- [ ] **[run]** `Color.rgbaString` prints alpha as 0..255 (`rgba(255, 0, 0, 255)`), CSS expects 0..1.
- [ ] **[run]** `Color.hex4` is documented as `#RGBA` but returns `#RRGGBB`.
- [ ] **[run]** `GMap.getOrCreate` and `upsert` treat a stored `0`, `""` or `false` as missing and overwrite it.
      **[read]** The same check is in `require` / `getOrCreate` of `Grid2ArrayHolder`, `Grid2ObjectHolder` and
      `Grid2StringHolder`.
- [ ] **[run]** `Grid2ArrayHolder.get(x, y)` does not check bounds: `get(3, 0)` in a 3×3 grid returns the cell `(0, 1)`.
      **[read]** `getArea` and `getRandomBlockOfSize` as well.
- [ ] **[run]** (test) `Grid2BlockAccessor.top` returns the row `y + 1` and `bottom` `y - 1`; `getByOffset` subtracts
      `y`.
- [ ] **[run]** `SpatialHashGridFast.updateClient` compares only the first cell, so a client that grew stays unfound in
      its new cells.
- [ ] **[run]** `BKTree` crashes when more than `maxWords` words are added. **[read]** Every node allocates 2 048 slots;
      the empty string cannot be stored.
- [ ] **[run]** `NumberCounterTickable` keeps only the last duration (`sum =` instead of `sum +=`), so the average is
      wrong; a period without calls gives `NaN ms`.
- [ ] **[run]** `Observable.notifyAll` skips the next listener when a listener unsubscribes itself.
- [ ] **[run]** `BooleanCounter.toString` has no closing parenthesis: `1 (100.00%`.
- [ ] **[run]** `NumericCounter` average of no values is `NaN`; it also stores all numbers only to count them.

### physics

- [ ] **[run]** (test) `AABB3.fromCenterAndSize` swaps `min` and `max`.
- [ ] **[run]** `CollisionTable3d.sphereMinMax` and `Box.collideWith.sphere` pass a radius to
      `collision3dSphereBoxMinMax`, which expects its square. Wrong for every radius except 1.
- [ ] **[run]** (test) `collision3dLineBox` is documented for a segment and a position/size box, but takes the center
      and half of the size, and tests an infinite line.
- [ ] **[run]** `Curve3D.computeFrenetFrames` returns normals that are not perpendicular to the tangents. It uses
      `cross(tangents[i - 1], normals[0])` instead of `cross(tangents[i - 1], tangents[i])`.
- [ ] **[run]** `Circle.raycast` finds nothing for a `Ray2D` without a length: the end point is `Infinity * 0 = NaN`.
- [ ] **[run]** `pointLine2dClosest` and `getClosestPointOnLine` return `NaN` for a segment of zero length.
- [ ] **[run]** `fixXYWH` aligns a rectangle bigger than the bounds to the maximum unless it already starts before the
      minimum; the documentation says to the minimum. **[read]** `fixPosSize` too.
- [ ] **[run]** `collision3dBoxBox` and `collision3dMinMaxMinMax` return `false` for touching boxes; the documentation
      says "overlap or touch" and the 2D versions return `true`.
- [ ] **[read]** `collision3dPointEllipsoid` and `collision3dLineEllipsoid` are documented as "bounding box" but take
      the center and radii; the line version is not exact.
- [ ] **[read]** `collision3dSphereCylinder` is only approximate at the edges of the caps.
- [ ] **[read]** `rayRect2dCollisionRaw` computes 0 / 0 when the origin lies on an edge parallel to the ray.
- [ ] **[read]** `AABB2.rayCast` returns the fraction in units of the direction vector, not of the ray length.
- [ ] **[read]** `VoxelRayCaster` ignores `blockSize` and has a fixed length of 100.
- [ ] **[read]** `AABB3.getMinMax` returns its internal objects, so the caller can change the box.

### svg, canvas, html

- [ ] **[run]** `setFrom` without `strokeWidth` writes `stroke-width="NaN"` (rectangle, polygon, text).
- [ ] **[run]** `addClassName` together with `setHoverStyles` produces two `class` attributes in the string mode, which
      is invalid XML.
- [ ] **[run]** `PaintSvgDrawer` throws for `TEXT` and `ELLIPSE`. **[read]** It silently ignores opacity, shadow, line
      dash, rounded corners and fill images.
- [ ] **[read]** `SvgBarDiagram` is unfinished: it draws random data, its options cannot be set, and `translate` uses
      `position.x` twice.
- [ ] **[read]** `CustomSvgElement`: `querySelector` searches only direct children; `setAttribute(name, "")` deletes the
      attribute; `textContent` hides children.
- [ ] **[read]** `setStyles` without `setHoverStyles` has no effect, because the class is never set.
- [ ] **[run]** `DrawerUtils.extractColor` uses `color.hex`, so the alpha of a `Color` is lost on canvas.
- [ ] **[read]** `CanvasDrawer.strokePath` and `strokePathWithOffset` draw nothing without both a color and a positive
      width, and do not say so.
- [ ] **[read]** `CanvasDrawer.drawTexts` with center or bottom alignment does not account for the number of lines.
- [ ] **[run]** `TableMaker` leaves out the header cell of a column without `label`, which shifts the headers. The
      documentation says the label defaults to `columnDef`.
- [ ] **[read]** `TableMaker` does not escape labels, class names and colors (cell values are escaped).
- [ ] **[read]** `TableMaker` ignores `selectable` and `onSelectionChange`; its fields `sort`, `sortColumn` and
      `filters` are private and never set.

### world-generation

- [ ] **[run]** `GraphHolder.fromDelaunatorHolderOld` throws: its edges contain triangle indices instead of vertex
      indices.
- [ ] **[run]** `PerlinNoise.makeRectangle` takes the offset in cells, `makeBox` in multiples of the box size.
- [ ] **[run]** `PointSelectorFactory.generateSquare(…)(10)` and `generateHexagon` return 16 points; the count is
      rounded up to a square.
- [ ] **[read]** `Voronoi` stops after 20 edges around a point and rounds vertices down to integers.
- [ ] **[read]** `MapLandGenerator.makeRadial` has a constant `dipWidth = 0`, so the code creating bays never runs.
- [ ] **[read]** Everything seeded is affected by the short period of `Random` (see tools).

## Issues and inconsistencies

- [ ] **Parameter order** `width` / `color`: `CanvasDrawer` uses `(color, width)`, `StaticCanvasDrawer`
      `(width, color)`, except `strokeRotatedRect`. `Circle(radius, center)` against `Sphere(center, radius)`.
      `Circle.raycast(result, ray)` against `Object2D.rayCast(ray, result)`.
- [ ] `StaticCanvasDrawer.fillArc` takes a center and radius, `CanvasDrawer.fillArc` a bounding box. The two `drawArrow`
      methods are unrelated.
- [ ] `lerpColor(a, b, 0)` returns `b`, while `lerpHexColor(a, b, 0)` and `lerp` return the first value.
- [ ] `parseSize("1KB")` is 1 000 bytes, `formatBytes(1000)` prints `1000 B` and `1 KB` for 1 024.
- [ ] Random limits: `randomIntBetween` and `Range.randomInt` include the maximum, `Random.intBetween` excludes it.
- [ ] Depth axis: `Direction6.FRONT` is −z, `SimpleVector.FORWARD_3` is +z.
- [ ] `Quaternion.fromEuler` takes degrees, `toEuler` returns radians (`toEulerDegrees` is the inverse).
- [ ] The shapes of `drawing` require the deprecated `position` and `size` and every other property (`Circle` even
      `startAngle` and `endAngle`), so every literal needs a type assertion. Make optional what renderers do not need.
- [ ] Vertical alignment: `"middle"` in drawing `Text`, `"center"` in types `VerticalAlign`.
- [ ] Mutation is not visible in names: `add` changes the vector, `cross` and `perpendicular` do not.
- [ ] Vector distances `sqrtDist` and `distSqrt` return the **squared** distance.
- [ ] The same names for different things: `Polygon2d` and `Circle` (drawing, physics), `Bucket` (tools, physics).
- [ ] Duplicate implementations are listed in the
      [reuse guide](documentation/reuse-guide.md#duplicates-which-one-to-choose).
- [ ] 3D collision functions exclude touching, 2D ones include it.
- [ ] `ArcCurve` does not extend `Curve`; `AABB3` lacks many methods of `AABB2`, whose constructor takes four numbers.
- [ ] `Plane3D.fromNormalAndDistance(normal, distance)` stores `d = -distance`.
- [ ] `NumericCounter` has `getCount()`, other counters `length`.
- [ ] `ObservableNonReentrant` is documented to ignore nested notifications, but throws.
- [ ] `SpatialHashGridFast` does not declare `implements NearestItem`, although it fits.
- [ ] Several examples in JSDoc import `jsr:@std/assert` instead of `@std/assert` (`tools/src/random.ts`).
- [ ] `utils/src/parser-utils.ts` imports its own package `@g43/utils`.
- [ ] `make-noise-*d.ts` are excluded from type checking (`@ts-nocheck`); the 4D one contains its own `shuffleSeed` next
      to the imported one.
- [ ] Wrong JSDoc: `Direction7` mentions `NONE` (it is `CENTER`), `SimpleVector.createReadonly…` "frozen" (it is not),
      `SimpleMat4` `Float32Array` (it is a plain array), `Sphere.fromPoints` "smallest" (it is not minimal).
- [ ] Commented-out assertions: `direction-utils.spec.ts`, `parser-utils.spec.ts`, `input-utils.spec.ts`,
      `origin-utils.spec.ts`, `key-value-counter.spec.ts`, `aabb.spec.ts`.
- [ ] Typos in names. Public: `NUMPAD_SUBSTRACT`, `minOccurences`, `heighMap…` options,
      `nextWeightItemUsingWeighProvider`, `Vector3ToDirection7` (PascalCase), `LineCurve2d` (others end with `2D`).
      Files: `occurences.ts`, `drawing/src/gradiants/`, `sizeAble.ts`, `numeric-counter-tickable.ts` (contains
      `NumberCounterTickable`).

## Infrastructure

- [ ] **`deno fmt --check` fails on 13 committed files**, so `deno task check` and the CI Build job fail. Fix:
      `deno task check:fix`. Files: `deno-server/src/deno-server.spec.ts`, `math/src/simple-vector.ts`,
      `physics/src/collision-table-2d.ts`, `physics/src/distance-table-2d.ts`, `physics/src/intersects-2d.spec.ts`,
      `physics/src/quad-tree/quad-tree.spec.ts`, `physics/src/spatial-hash/spatial-hash.spec.ts`,
      `svg/src/factories/svg-factories.spec.ts`, `tools/src/range.ts`, `utils/src/image-utils.spec.ts`,
      `utils/src/random-utils.spec.ts`, `utils/src/string-utils/remove-accented-characters.bench.ts`,
      `utils/src/string-utils/string-utils.spec.ts`.
- [ ] `.vscode/settings.json` sets prettier as the formatter of TypeScript, which probably caused the point above. Use
      `denoland.vscode-deno`.
- [ ] `deno task release:patch` changes nothing, because `--dry-run` is on by default. Add `--dry-run=false`, or rename
      the task.
- [ ] `deno task doc:lint` fails with two errors from the third-party `delaunator` types.
- [ ] `deno task bench:utils` passes a path to `--filter`, which filters by name. Use `deno bench workspaces/utils/src`.
- [ ] `fresh:manifest` calls a missing task `cli`; `fresh:build` and `fresh:preview` look for `dev.ts` and `main.ts` in
      the root; `fresh:update` uses `.` instead of the playground.
- [ ] CI does not run for pull requests and other branches. The workflow name has a typo ("Buld").
- [ ] Outdated actions: `checkout@v3`, `setup-deno@v1`, `sonarcloud-github-action@master` (deprecated, not pinned).
- [ ] No workflow publishes to JSR; versions are raised by hand. Consider OIDC publishing on a tag.
- [ ] Delete leftovers of the npm era: `.github/workflows/release-npm.yml`, `.travis.yml`, `.coveralls.yml`,
      `.gitpod.yml`.
- [ ] `workspaces/utils/.deno-report.xml` is a committed test report. Delete and ignore it.
- [ ] Published packages contain tests, baselines and `*-test.ts` scripts; the scripts import files outside of the
      package. Extend `publish.exclude`.
- [ ] The root `index.ts` (import smoke test) leaves out `types`, `core`, `html` and `deno-server`.
- [ ] `utils/canvas-test-utils.ts` and `svg-test-utils.ts` remove an extension with `/.(png|…)$/`; the dot is not
      escaped.

## Potential improvements

- [ ] Property-based tests for math functions, colors and parsers.
- [ ] Tests of the shape tables with random shapes against a sampled reference, which would have found the wrong radius.
- [ ] A test comparing `documentation/api/*.md` with `deno doc`, or generating it by a task.
- [ ] One generic implementation behind `SeededRandom` and `Random`.
- [ ] Merge `SpatialHashGridFast` and `StaticSpatialHash`, or explain the difference in both.
- [ ] Pass `URLPattern` groups and the method to handlers in `deno-server`; use `HttpStatusCodes`; do not send internal
      error messages to clients by default.
- [ ] `utils` filter language: escaping of `:` and `,`.
- [ ] A template for a new workspace and a dev container.
- [ ] Named exports instead of `export *` in the barrels, so that an accidental export is visible in review.
- [ ] `NumericCounter`, `BKTree`: constant memory per item.
- [ ] Document a removal version in every `@deprecated`.
