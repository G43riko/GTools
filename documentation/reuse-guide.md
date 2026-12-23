# Reuse guide

"I need to…" → what already exists. **Look here before writing a helper.** Signatures are in [api/](api); when nothing
fits, also search the code, because this table is maintained by hand:

```bash
grep -rniE "export (abstract )?(function|class|const|interface|type) \w*distance" workspaces/*/src --include=*.ts
```

- [Arrays, objects, iteration](#arrays-objects-iteration)
- [Numbers and randomness](#numbers-and-randomness)
- [Strings, parsing, formatting](#strings-parsing-formatting)
- [Colors](#colors)
- [Vectors, matrices, directions](#vectors-matrices-directions)
- [Geometry and physics](#geometry-and-physics)
- [Grids, collections, events, statistics](#grids-collections-events-statistics)
- [Drawing](#drawing)
- [Terrain and maps](#terrain-and-maps)
- [Browser, HTML, server](#browser-html-server)
- [Types](#types)
- [Duplicates: which one to choose](#duplicates-which-one-to-choose)
- [Does not exist yet](#does-not-exist-yet)

## Arrays, objects, iteration

| I need to…                                     | Use                                                                        | Package      |
| :--------------------------------------------- | :------------------------------------------------------------------------- | :----------- |
| split an array into groups of n                | `chunk`                                                                    | utils        |
| remove duplicates, group, split by a predicate | `unique`, `groupBy`, `partition`                                           | utils        |
| read a flat array as pairs                     | `pairwiseArray`                                                            | utils        |
| shuffle an array                               | `shuffle`, seeded: `new Random(seed).shuffleArray`                         | utils, tools |
| sort (stable merge, quick, insertion)          | `mergeSort`, `quickSort`, `insertionSort`, in place: `insertionSortRange`  | utils        |
| filter objects by a text query                 | `filterItemsString`, `createFilter`                                        | utils        |
| read or write `"a.b.c"`                        | `getNestedProperty`, `getNestedPropertyArray` (`.*.`), `setNestedProperty` | utils        |
| flatten an object, detect a plain object       | `makeFlat`, `isPlain`                                                      | utils        |
| read a property or create it                   | `getOrSetProperty`, for a map `GMap.getOrCreate`                           | utils, tools |
| loop over a 2D / 3D / 4D range                 | `IteratorUtils.iterateXY`, `iterateXYZ`, `iterateXYZW`, `iterateGrid`      | utils        |
| loop around a cell or in a circle              | `IteratorUtils.iterateAround2D`, `iterateAround`, `iterateAroundCircle`    | utils        |
| accept a value or a function                   | `ValueProvider`, `getValueFromProvider`, `isProviderFunction`              | core         |

## Numbers and randomness

| I need to…                                    | Use                                                                                                        | Package      |
| :-------------------------------------------- | :--------------------------------------------------------------------------------------------------------- | :----------- |
| clamp, interpolate, average, positive modulo  | `clamp`, `lerp`, `average`, `modPos`                                                                       | utils        |
| round to n decimals                           | `roundToDecimals`                                                                                          | utils        |
| convert degrees and radians                   | `toRadians`, `toDegrees`                                                                                   | utils        |
| work with powers of two                       | `isPowerOf2`, `nextHighestPowerOfTwo`, `nearestPowerOf2`, `ensurePowerOfTwo`, `log2i`                      | utils        |
| make one key from 2 or 3 integers             | `hash2Numbers`, `hash3Numbers`                                                                             | utils        |
| compute a binomial coefficient                | `binomialCoefficient`                                                                                      | utils        |
| get an unseeded random number                 | `randomIntBetween` (max **included**), `randomFloatBetween`, `randomChance`, `randomBoolean`, `randomItem` | utils        |
| get reproducible random numbers               | `Random` (max **excluded**), `SeededRandom`                                                                | tools, utils |
| choose by weight, sample, normal distribution | `Random.nextWeightItem`, `randomSubset`, `nextGaussian`                                                    | tools        |
| describe a range, parse it from text          | `Range`, `RandomNumberDefinition`                                                                          | tools        |
| convert lengths and durations                 | `toMeters`, `convertDistance`, `convertDuration`, constants `Units`                                        | utils, tools |
| measure distance on Earth                     | `haversine`, `calcCrow` (km)                                                                               | utils        |

## Strings, parsing, formatting

| I need to…                                      | Use                                                                             | Package      |
| :---------------------------------------------- | :------------------------------------------------------------------------------ | :----------- |
| compare strings approximately                   | `levenshtein`, `jaroWinkler`, `hamming`                                         | utils        |
| search in a list with typos                     | `fuzzySearch`, `fuzzySearchCaseSensitive`; big dictionaries: `BKTree`           | utils, tools |
| count occurrences, shorten, remove accents      | `occurrences`, `truncate`, `removeAccentedCharacters`                           | utils        |
| format bytes, elapsed time, relative date, JSON | `formatBytes`, `formatElapsed`, `formatDateAgo`, `formatRelative`, `formatJson` | utils        |
| parse `"1h 30m"`, `"10 MB"`, `"yes"`            | `parseDuration`, `parseSize`, `parseBooleanValue`                               | utils        |
| escape text for HTML / for SVG                  | `escapeHtml` / `escapeXml`                                                      | html, svg    |

## Colors

| I need to…                            | Use                                                                                     | Package |
| :------------------------------------ | :-------------------------------------------------------------------------------------- | :------ |
| hold and modify a color               | `Color` (`getDarker`, `getLighter`, `getTransparent`, constants)                        | tools   |
| parse a CSS color                     | `Color.parse`                                                                           | tools   |
| get n well distinguishable colors     | `Color.distinct(index)`                                                                 | tools   |
| get a random color                    | `Color.random(seed)`                                                                    | tools   |
| convert raw values                    | `hex2rgb`, `rgb2hex`, `rgba2hex`, `int2rgb`, `rgb2int`, `hex2int`, `rgb2hsl`, `hsl2rgb` | utils   |
| mix two colors                        | `lerpHexColor`                                                                          | utils   |
| compute the average color of an image | `getAverageColorFromImage`, `getAverageColorFromArrayData`                              | utils   |

## Vectors, matrices, directions

| I need to…                                     | Use                                                                                                     | Package |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------ | :------ |
| create a plain `{ x, y }` or a constant        | `SimpleVector.create2/3/4`, `clone2`, `ZERO_2`, `ONE_2`, `HALF_2`                                       | math    |
| do vector arithmetic                           | static methods of `Vector2`, `Vector3`, `Vector4` (they accept plain vectors)                           | math    |
| get distance, angle, middle, bounds of points  | `Vector2.dist`, `angleBetweenPoints`, `center`, `createOutlineMinMax`                                   | math    |
| rotate in 3D                                   | `Quaternion.fromEuler`, `Vector3.transformQuat`                                                         | math    |
| build view, projection or model matrices       | `Mat4.createViewMatrix`, `createPerspectiveMatrix`, `createOrthographicMatrix`, `createTransformMatrix` | math    |
| transform in 2D                                | `Mat3`                                                                                                  | math    |
| get the opposite direction or a neighbour cell | `getOppositeDirection4/6`, `getAdjacentPositionBy`, `getAdjacentPositionByData`                         | utils   |
| convert direction and vector                   | `direction4ToVector2`, `vector2ToDirection4`, `Vector3ToDirection7`                                     | utils   |
| place by origin (top left, center…)            | `originToAnchor`, `getOriginMultiplierX/Y`                                                              | utils   |

## Geometry and physics

All in `@g43/physics`. The coverage table of shape pairs is in its [README](../workspaces/physics/README.md).

| I need to…                                      | Use                                                                                  |
| :---------------------------------------------- | :----------------------------------------------------------------------------------- |
| test a 2D collision (objects / raw numbers)     | `CollisionTable2d` / `*2dCollision` (`rectRect2dCollision`…)                         |
| test a 3D collision                             | `object.collideWith.*`, `CollisionTable3d` / `collision3d*`                          |
| test a point in a polygon                       | `pointPolygon2dCollision`, `pointMultiPolygon2dCollision`                            |
| get a distance in 2D / 3D                       | `DistanceTable2d`, `distance2d*` / `*3dDistance`, `object.distanceTo.*`              |
| find where shapes intersect                     | `IntersectionTable2d/3d`, `intersection2d*`, `intersection3d*`                       |
| find the closest point of a segment             | `pointLine2dClosest`, `getClosestPointOnLine`                                        |
| keep a rectangle or circle inside bounds        | `fixXYWH`, `fixPosSize`, `fixSphere`                                                 |
| convert `{min, max}` and `{position, size}`     | `convertMinMaxToPosSize2D/3D`, `convertPosSizeToMinMax2D/3D`                         |
| work with bounding volumes                      | `AABB2`, `AABB3`, `Obb3` (oriented), `BoundingSphere`                                |
| cast a ray                                      | `Ray2D` + `RayCast2D` + `RaycastResult`, `RayCaster` (3D), `VoxelRayCaster`          |
| index many points / moving rectangles / circles | `QuadTree`, `QuadTreeWithPoint(Provider)` / `QuadTreeWithRect` / `StaticSpatialHash` |
| evaluate a curve                                | `QuadraticBezierCurve2D/3D`, `CubicBezierCurve2D/3D`, `LineCurve2d`, `ArcCurve`      |
| triangulate, area, centroid of a polygon        | `Polygon2d` (class)                                                                  |

## Grids, collections, events, statistics

All in `@g43/tools`.

| I need…                                     | Use                                                         |
| :------------------------------------------ | :---------------------------------------------------------- |
| a dense 2D grid                             | `Grid2ArrayHolder`                                          |
| a sparse or unbounded 2D grid               | `Grid2HashMapHolder`                                        |
| the nearest cells / flood fill              | `Grid2ArrayHolder.getNearest` / `expandConditionally`       |
| a cell with access to its neighbours        | `Grid2BlockAccessor`                                        |
| a map with defaults                         | `GMap` (`getOrCreate`, `require`, `upsert`, `addIfMissing`) |
| objects near a position (moving)            | `SpatialHashGridFast`, small counts: `NaiveNearestItem`     |
| an event                                    | `Observable`, `ObservableNonReentrant`                      |
| a path of points                            | `Path2D`                                                    |
| to count occurrences / ratios / values      | `Histogram` / `BooleanCounter` / `NumericCounter`           |
| a histogram of a numeric range              | `Bucket`                                                    |
| to measure FPS / average duration of a call | `FpsCounter` / `NumberCounterTickable`                      |

## Drawing

| I need to…                                           | Use                                             | Package |
| :--------------------------------------------------- | :---------------------------------------------- | :------ |
| draw on canvas with an object                        | `CanvasDrawer`                                  | canvas  |
| draw on canvas with an existing context, statelessly | `StaticCanvasDrawer`                            | canvas  |
| build a rounded, rotated or elliptic path            | `DrawerUtils`                                   | canvas  |
| make an outline of an image                          | `DrawerUtils.createSilhouetteFrom`              | canvas  |
| describe shapes independently of the renderer        | `Rectangle`, `Circle`, `Polygon2d`, `Gradient`… | drawing |
| create a regular or normalised polygon               | `Polygon2dFactory`, `AdvancedPolygon2d`         | drawing |
| turn these shapes into SVG                           | `PaintSvgDrawer`                                | svg     |
| build SVG by hand                                    | `SvgHolder` + `Svg…ElementFactory`              | svg     |
| draw a pie or donut chart                            | `SvgPieDiagram`                                 | svg     |

## Terrain and maps

All in `@g43/world-generation`.

| I need…                                  | Use                                                                                      |
| :--------------------------------------- | :--------------------------------------------------------------------------------------- |
| seeded noise                             | `makeNoise2D`, `makeNoise3D`, `makeNoise4D`; with octaves `PerlinNoise`                  |
| evenly spread random points              | `JitterGrid`, `PointSelectorFactory`                                                     |
| Delaunay triangulation / Voronoi diagram | `DelaunatorHolder` / `Voronoi`                                                           |
| a tileable Voronoi texture               | `VoronoiTexture`                                                                         |
| biomes and heights by coordinates        | `PerlinBiomeGenerator`, `ChunkRandomBiomeGenerator`, `BiomeMinMaxTerrainHeightGenerator` |
| a complete small world                   | `StaticWorldGenerator`                                                                   |
| an island mask                           | `MapLandGenerator`                                                                       |
| to render a tile map quickly             | `StaticMapRenderer` (`mode: "image-data"`)                                               |

## Browser, HTML, server

| I need to…                       | Use                                                                                                    | Package      |
| :------------------------------- | :----------------------------------------------------------------------------------------------------- | :----------- |
| read a key or button of an event | `extractKeyFromEvent`, `compareEventKey`, `extractButtonFromEvent`, `Keys`, `Button`                   | utils, enums |
| load and convert images          | `loadImage`, `imageAsPromise`, `imageToCanvas`, `canvasToImage`, `pixelizeImage`                       | utils        |
| check that a server answers      | `ping`                                                                                                 | utils        |
| build an HTML page or table      | `renderPage`, `TableMaker`                                                                             | html         |
| route HTTP requests              | `createServer`, `createRequestHandler`                                                                 | deno-server  |
| create a response                | `createSuccessResponse`, `createErrorResponse`, `createRedirectResponse`, `createUnauthorizedResponse` | deno-server  |
| name an HTTP status              | `HttpStatusCodes`                                                                                      | enums        |

## Types

| I need…                                  | Use                                                                                             |
| :--------------------------------------- | :---------------------------------------------------------------------------------------------- |
| a point or vector                        | `ReadonlySimpleVector2/3/4` (input), `SimpleVector2/3/4` (mutable)                              |
| a rectangle                              | `MinMax2D`, `MinMaxFlat2D`, `PosSize2D`, `XYWH` (see [the diagram](package-internals.md#types)) |
| a pair or a triple                       | `Pair`, `Trinity`                                                                               |
| some keys optional or required           | `PartiallyOptional`, `PartiallyRequired`                                                        |
| the union of values of a constant object | `ValueOf`                                                                                       |
| property paths such as `"a.b"`           | `ObjectKeyPaths`, `GetType`                                                                     |

## Duplicates: which one to choose

These pairs already overlap. Use the recommended one and do not add a third.

| Duplicates                                                        | Choose                                                                                                                                                |
| :---------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Random` (tools), `SeededRandom` (utils)                          | `SeededRandom` for long sequences: `Random` repeats after about 10 000 numbers, see [TODO](../TODO.md). `Random` for its helpers and in existing code |
| `randomIntBetween` (max included), `Random.intBetween` (excluded) | either; mind the limits                                                                                                                               |
| `lerpHexColor`, `lerpColor`                                       | `lerpHexColor`; `lerpColor` has a reversed progress                                                                                                   |
| `formatElapsed`, `formatElapsedNew`                               | `formatElapsedNew`, it has options (`includeZero`…)                                                                                                   |
| `formatDateAgo`, `formatRelative`                                 | `formatRelative`, it also handles the future, a custom “now” and long names                                                                           |
| `escapeHtml` (html), `escapeXml` (svg)                            | the one of the package you already use                                                                                                                |
| `ValueProvider` (core), `DiagramProvider` (svg)                   | `ValueProvider`                                                                                                                                       |
| `SpatialHashGridFast`, `SpatialHashGrid`                          | the first, the second is not exported                                                                                                                 |
| `SpatialHashGridFast` (tools), `StaticSpatialHash` (physics)      | tools: rectangles that move; physics: circles that do not move                                                                                        |
| `Histogram`, `KeyValueCounter`                                    | `Histogram`, the second is deprecated                                                                                                                 |
| `Bucket` (tools), `Bucket` (physics)                              | unrelated classes; in physics use `SpatialHashBucket`                                                                                                 |
| `Polygon2d`, `Circle` (drawing), `Polygon2d`, `Circle` (physics)  | drawing: data to render; physics: classes with geometry                                                                                               |
| `DurationUnit` (enums), `Units.DURATION` (tools)                  | unit names versus multipliers in milliseconds                                                                                                         |
| `distance2dPointLine`, `distance2dPointLineNew`                   | the first measures to a segment, the second to an infinite line                                                                                       |
| `calcCrow`, `haversine`                                           | either, both return kilometres                                                                                                                        |

## Does not exist yet

Searched for and not present, so it is fine to add them (some are planned in [TODO.md](../TODO.md)): `debounce`,
`throttle`, `deepClone`, `deepEqual`, a `range` generator, `Vector3.lerp`, vector `clamp`, `Color.toHsl`, quaternion
`slerp` / `conjugate` / `inverse` / `identity`, 3D Bresenham, a canvas renderer of `DrawingObject[]`.
