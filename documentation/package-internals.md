# Package internals

Structure of every package, one level below [architecture.md](architecture.md). The diagrams show the important members
only; complete signatures are in [api/](api).

- [types](#types), [core](#core), [enums](#enums)
- [math](#math)
- [utils](#utils)
- [tools](#tools)
- [physics](#physics)
- [drawing](#drawing), [canvas](#canvas), [svg](#svg)
- [html](#html), [deno-server](#deno-server)
- [world-generation](#world-generation)
- [playground](#playground)

## types

Types only, no runtime code. Most data types come in two variants: `X` and `ReadonlyX`.

```mermaid
flowchart TB
    subgraph vec["Vectors"]
        v["SimpleVector2 / 3 / 4<br/>SimpleVectorXZ"]
        geo["SimpleLatLong<br/>LatLongTuple, LatLongAltTuple"]
        tup["Pair, Trinity"]
    end
    subgraph box["Boxes (four conventions)"]
        mm["MinMax2D / 3D<br/>{ min: vec, max: vec }"]
        mmf["MinMaxFlat2D / 3D<br/>{ minX, minY, maxX, maxY }"]
        ps["PosSize2D / 3D<br/>{ position: vec, size: vec }"]
        xywh["XYWH / XYZWHD<br/>{ x, y, w, h }"]
        size["Size2D / 3D<br/>{ width, height }"]
    end
    subgraph draw["Drawing options"]
        d["RoundData, ShadowOptions, TextOptionsInterface<br/>HorizontalAlign, VerticalAlign"]
    end
    subgraph help["Type helpers"]
        h["ValueOf, AllKeys, GetType, ObjectKeyPaths<br/>PartiallyOptional, PartiallyRequired, Type"]
    end
    v --> mm
    v --> ps
```

## core

```mermaid
flowchart LR
    provider["ValueProvider&lt;T, Args&gt;<br/>T or (...args) =&gt; T"] --> check{"isProviderFunction"}
    check -->|"function"| invoke["provider(...args)"]
    check -->|"value"| ret["provider"]
    invoke --> result["getValueFromProvider returns T"]
    ret --> result
```

## enums

```mermaid
flowchart LR
    subgraph input["Input"]
        Keys
        Button
        PointerType
    end
    subgraph space["Space"]
        D4["Direction4 / 6 / 7<br/>Directions4 / 6 / 7<br/>Direction7Bit"]
        Origin
    end
    subgraph units["Units"]
        DurationUnit
        DistanceUnit
        DistanceUnitGroups
    end
    subgraph other["Other"]
        Days
        HttpStatusCodes
    end
    input --> iu["utils: input-utils"]
    D4 --> du["utils: direction-utils"]
    Origin --> ou["utils: origin-utils"]
    units --> cu["utils: duration-utils, distance-utils"]
```

## math

```mermaid
classDiagram
    class Vector~Simple, Self~ {
        <<interface>>
    }
    class Vector2 {
        +x +y
        +static sub, lerp, dot, center…
        +add() mul() normalize() this
        +getNormalized() clone() Vector2
    }
    class Vector3 {
        +x +y +z
        +static cross…, transformQuat, reflect
    }
    class Vector4 {
        +x +y +z +w
    }
    class Quaternion {
        +static fromEuler(degrees)
        +toEuler() radians
        +toEulerDegrees()
    }
    class SimpleMat3 {
        +data
    }
    class Mat3 {
        +mul()
        +getTranslatedVector()
    }
    class SimpleMat4 {
        +data 16 numbers, column-major
        +static from, fromQuaternion, setIdentity…
        +getRotation() getScaling()
    }
    class Mat4 {
        +static createViewMatrix()
        +static createTransformMatrix()
        +static createPerspectiveMatrix()
        +static createOrthographicMatrix()
        +transformVector()
    }
    class SimpleVector {
        <<static factory>>
        +create2/3/4() clone2/3()
        +ZERO_2 ONE_2 HALF_2 FORWARD_3…
    }
    class LatLong
    Vector <|.. Vector2
    Vector <|.. Vector3
    Vector <|.. Vector4
    Vector4 <|-- Quaternion
    SimpleMat3 <|-- Mat3
    SimpleMat4 <|-- Mat4
    Mat4 ..> Quaternion
```

Matrix memory layout (`index = column * 4 + row`), the translation is at 12, 13, 14:

```text
0  4  8 12
1  5  9 13
2  6 10 14
3  7 11 15
```

## utils

One file per topic, functions only (`IteratorUtils` and `SeededRandom` are the exceptions).

```mermaid
flowchart TB
    index["index.ts"]
    subgraph data["Data"]
        array["array-utils"]
        object["object-utils"]
        filter["filter-utils"]
        iterator["iterator-utils<br/>IteratorUtils"]
        sort["misc: sorting algorithms"]
    end
    subgraph text["Text"]
        string["string-utils/<br/>levenshtein, fuzzySearch, truncate…"]
        format["format-utils"]
        parser["parser-utils"]
    end
    subgraph numbers["Numbers and space"]
        mathu["math-utils"]
        random["random-utils<br/>SeededRandom"]
        geo["geo-utils"]
        direction["direction-utils"]
        origin["origin-utils"]
        distance["distance-utils"]
        duration["duration-utils"]
    end
    subgraph io["Color, browser, network"]
        color["color-utils"]
        image["image-utils (DOM)"]
        input["input-utils"]
        net["net-utils"]
    end
    index --> data
    index --> text
    index --> numbers
    index --> io
    parser --> duration
```

## tools

```mermaid
flowchart TB
    subgraph values["Values"]
        Color
        Range
        Path2D
        Units
    end
    subgraph rand["Random"]
        Random["Random<br/>static: Math.random<br/>instance: seeded LCG"]
    end
    subgraph coll["Collections"]
        GMap
        BKTree["BKTree<br/>fuzzy word search"]
        grids["Grid2* holders<br/>Grid2BlockAccessor<br/>grid filters"]
        near["NaiveNearestItem<br/>SpatialHashGridFast"]
    end
    subgraph events["Events"]
        Observable --> ObservableNonReentrant
    end
    subgraph stats["Statistics"]
        Histogram
        Bucket
        BooleanCounter
        NumericCounter
        NumberCounterTickable
        FpsCounter
    end
    Color --> Random
    Range --> Random
    Range --> Color
    grids --> Random
```

### 2D grids

```mermaid
classDiagram
    class ReadonlyGrid2Holder~T~ {
        <<type>>
        reading methods only
    }
    class Grid2Holder~T~ {
        <<interface>>
        +length
        +get(x, y)
        +set(x, y, value)
        +forEach(cb) false stops
        +clear()
    }
    class Grid2ArrayHolder {
        dense, row-major array
        +getNearest() expandConditionally()
        +getAround() getArea()
    }
    class Grid2MapHolder {
        dense, array of columns
    }
    class Grid2HashMapHolder {
        sparse, Map by numeric hash
    }
    class Grid2StringHolder {
        sparse, Map by string key
    }
    class Grid2ObjectHolder {
        sparse, plain object
    }
    class Grid2ObjectMapHolder {
        sparse, nested
    }
    ReadonlyGrid2Holder ..> Grid2Holder : Pick of
    Grid2Holder <|.. Grid2ArrayHolder
    Grid2Holder <|.. Grid2MapHolder
    Grid2Holder <|.. Grid2HashMapHolder
    Grid2Holder <|.. Grid2StringHolder
    Grid2Holder <|.. Grid2ObjectHolder
    Grid2Holder <|.. Grid2ObjectMapHolder
    Grid2BlockAccessor o-- Grid2Holder : one cell and its neighbours
```

```mermaid
flowchart TD
    q{"Is the size known<br/>and mostly filled?"} -->|yes| a["Grid2ArrayHolder<br/>the default"]
    q -->|"no: sparse, unbounded,<br/>negative coordinates"| h["Grid2HashMapHolder"]
```

Both are the ones to start with; compare the rest in `tools/src/holder/2d/grid.bench.ts` before choosing another.

## physics

```mermaid
flowchart TB
    subgraph pure["Pure functions (numbers in, result out)"]
        c2["collisions-2d<br/>xxxYyy2dCollision"]
        c3["collisions-3d<br/>collision3dXxxYyy"]
        d2["distances-2d<br/>distance2dXxxYyy"]
        d3["distances-3d<br/>xxxYyy3dDistance"]
        i2["intersects-2d<br/>intersection2dXxxYyy"]
        i3["intersects-3d<br/>intersection3dXxxYyy"]
        cl["closest-2d / 3d<br/>bounders-2d"]
    end
    subgraph tables["Facades taking objects"]
        t2["CollisionTable2d<br/>DistanceTable2d<br/>IntersectionTable2d"]
        t3["CollisionTable3d<br/>IntersectionTable3d"]
    end
    subgraph objects["Objects"]
        o2["Rect, Circle, Capsule2D, Line2D<br/>Triangle2D, Polygon2d, Ray2D"]
        o3["Box, Sphere, Cylinder, Capsule, Ellipsoid<br/>Line3D, Ray3D, Plane3D, Triangle3D"]
    end
    subgraph bounds["Bounding volumes"]
        bb["AABB2, AABB3, Obb3, BoundingSphere"]
    end
    subgraph index["Spatial indexes"]
        qt["QuadTree family"]
        sh["StaticSpatialHash"]
    end
    subgraph rays["Ray casting"]
        rc["RayCaster, Ray3Iterable<br/>VoxelRayCaster"]
    end
    subgraph curves["Curves"]
        cu["Curve2D / Curve3D, ArcCurve"]
    end
    o2 --> pure
    o3 --> t3
    t2 --> pure
    t3 --> pure
    rays --> o3
    index --> pure
```

A new pair of shapes is implemented bottom-up: a pure function first, then a method of the table, then an entry of the
object's `collideWith` / `intersectionWith` / `distanceTo` map.

```mermaid
classDiagram
    class Object3D {
        <<interface>>
        +getCenter()
        +equals(object)
        +toMinMax() MinMax3D
    }
    class VolumeAble3D {
        <<interface>>
        +volume
    }
    class CollideAble3D~T~ {
        <<interface>>
        +collideWith map of functions
    }
    class IntersectAble3D~T~ {
        <<interface>>
        +intersectionWith
    }
    class DistanceAble3D~T~ {
        <<interface>>
        +distanceTo
    }
    Object3D <|-- VolumeAble3D
    VolumeAble3D <|.. Box
    VolumeAble3D <|.. Sphere
    VolumeAble3D <|.. Cylinder
    VolumeAble3D <|.. Capsule
    VolumeAble3D <|.. Ellipsoid
    Object3D <|.. Triangle3D
    CollideAble3D <|.. Box
    CollideAble3D <|.. Sphere
    CollideAble3D <|.. Cylinder
    DistanceAble3D <|.. Sphere
    DistanceAble3D <|.. Line3D
```

### Curves

```mermaid
classDiagram
    class Curve~T~ {
        <<abstract>>
        +getPointAt(t) parameter
        +getPointAtArc(u) arc length
        +getPoints(n) getSpacedPoints(n)
        +getLengths()
    }
    class Curve2D {
        <<abstract>>
    }
    class Curve3D {
        <<abstract>>
        +computeFrenetFrames()
    }
    class ArcCurve {
        +getPoint(t)
    }
    note for ArcCurve "does not extend Curve"
    Curve <|-- Curve2D
    Curve <|-- Curve3D
    Curve2D <|-- LineCurve2d
    Curve2D <|-- QuadraticBezierCurve2D
    Curve2D <|-- CubicBezierCurve2D
    Curve3D <|-- QuadraticBezierCurve3D
    Curve3D <|-- CubicBezierCurve3D
```

### Quad trees and spatial hash

```mermaid
classDiagram
    class AbstractPointQuadTree {
        <<abstract>>
    }
    class QuadTree~T~ {
        value stored next to a position
    }
    class QuadTreeWithPoint~T~ {
        the item is the position
    }
    class QuadTreeWithPointProvider~T~ {
        position read by a function
    }
    class QuadTreeWithRect~T~ {
        items are MinMax2D
        +add() remove() move() query()
    }
    class StaticSpatialHash~T~
    class StaticSpatialHashWithSmallObjects~T~
    class SpatialHashBucket~T~
    AbstractPointQuadTree <|-- QuadTree
    AbstractPointQuadTree <|-- QuadTreeWithPoint
    AbstractPointQuadTree <|-- QuadTreeWithPointProvider
    QuadBox <|-- QuadBoxWithRect
    QuadTreeWithRect o-- QuadBoxWithRect
    AbstractPointQuadTree o-- QuadBox
    StaticSpatialHash <|-- StaticSpatialHashWithSmallObjects
    StaticSpatialHash o-- SpatialHashBucket
```

## drawing

Interfaces composed from small capabilities, discriminated by `type`.

```mermaid
classDiagram
    class DrawingObject {
        <<interface>>
        +type DrawingObjectType
    }
    class Gradient {
        +isGradient()
    }
    class Polygon2dFactory {
        +setCentered() setNormalized()
        +getPolygon2d()
        +getAdvancedPolygon2d()
    }
    DrawingObject <|-- Rectangle
    DrawingObject <|-- Circle
    DrawingObject <|-- Ellipse
    DrawingObject <|-- Text
    DrawingObject <|-- Polygon2d
    DrawingObject <|-- DrawerPolyline
    Polygon2d <|.. AdvancedPolygon2d
    Polygon2dFactory ..> Polygon2d : creates
    Polygon2dFactory ..> AdvancedPolygon2d : creates
    Gradient <|-- LinearGradient
    Gradient <|-- RadialGradient
```

| Capability     | Properties                                                    | Rectangle | Circle | Ellipse | Text | Polygon2d | DrawerPolyline |
| :------------- | :------------------------------------------------------------ | :-------: | :----: | :-----: | :--: | :-------: | :------------: |
| `PositionAble` | `x`, `y`                                                      |     ✓     |   ✓    |    ✓    |  ✓   |           |                |
| `SizeAble`     | `width`, `height`                                             |     ✓     |        |    ✓    |      |           |                |
| `PointAble`    | `points`                                                      |           |        |         |      |     ✓     |       ✓        |
| `FillAble`     | `fillColor` (color or `Gradient`), `fillOpacity`, `fillImage` |     ✓     |   ✓    |    ✓    |  ✓   |     ✓     |                |
| `StrokeAble`   | `strokeColor`, `strokeWidth`, `strokeOpacity`, `lineDash`…    |     ✓     |   ✓    |    ✓    |  ✓   |     ✓     |       ✓        |
| `ShadowAble`   | `shadowOptions`                                               |     ✓     |        |    ✓    |  ✓   |     ✓     |       ✓        |

## canvas

```mermaid
classDiagram
    class Drawer {
        <<interface>>
    }
    class CanvasDrawer {
        +context
        +static fromCanvas(canvas)
        +static createFromSize(w, h)
        +fillRect(…, color)
        +strokeRect(…, color, width)
    }
    class StaticCanvasDrawer {
        <<static>>
        +fillRect(ctx, …)
        +strokeRect(ctx, …, width, color)
    }
    class DrawerUtils {
        <<static>>
        +makePath() makeRoundedRect()
        +extractColor() extractSize()
        +createSilhouetteFrom(image)
    }
    Drawer <|.. CanvasDrawer
    CanvasDrawer ..> DrawerUtils
    StaticCanvasDrawer ..> DrawerUtils
    canvasShapeUtils ..> CanvasDrawer : renderAdvancedPolygonAtPosition
```

`CanvasDrawer` and `StaticCanvasDrawer` order `color` and `width` differently, see the
[canvas AGENTS.md](../workspaces/canvas/AGENTS.md).

## svg

```mermaid
classDiagram
    class SvgElementProxy {
        <<interface>>
        +create(tag) SvgElementProxy
        +outerHTML
        +setAttribute()
        +addChild()
    }
    class DOMSvgElement
    class CustomSvgElement
    class SvgElementFactory {
        <<abstract>>
        +type DrawingObjectType
        +element SvgElementProxy
        +setFrom(object) everything
        +patchFrom(partial) defined only
        +setFillColor() setStrokeWidth()…
    }
    SvgElementProxy <|.. DOMSvgElement : browser
    SvgElementProxy <|.. CustomSvgElement : no DOM
    SvgElementFactory o-- SvgElementProxy
    SvgElementFactory <|-- SvgRectElementFactory
    SvgElementFactory <|-- SvgCircleElementFactory
    SvgElementFactory <|-- SvgTextElementFactory
    SvgElementFactory <|-- SvgPolylineElementFactory
    SvgElementFactory <|-- SvgPathElementFactory
    SvgPathElementFactory <|-- SvgArcElementFactory
    SvgPathElementFactory <|-- SvgPolygonElementFactory
    SvgElementFactory ..> SvgGradientFactory
    SvgHolder o-- SvgElementProxy : root svg
    SvgHolder ..> SvgElementFactory : add(creator)
    PaintSvgDrawer ..> SvgHolder
    PaintSvgDrawer ..> SvgElementFactory : one per object
    SvgDiagram <|-- SvgPieDiagram
    SvgDiagram <|-- SvgBarDiagram
```

## html

```mermaid
flowchart LR
    config["TableConfig&lt;Obj&gt;<br/>columns, rowClass, rowVisible…"] --> maker["TableMaker"]
    rows["rows: Obj[]"] --> maker
    maker -->|"render(rows)"| table["&lt;table&gt; string"]
    escape["escapeHtml"] --> maker
    table --> page["renderPage(content, options)"]
    page --> doc["complete HTML document"]
```

## deno-server

```mermaid
classDiagram
    class G43ServerRoute {
        <<interface>>
        +pattern URLPattern
        +handler G43ServerRouteHandler
    }
    class CreateRequestHandlerParams {
        <<interface>>
        +routes
        +defaultHandler
        +errorHandler?
    }
    class CreateServerParams {
        <<interface>>
        +port?
    }
    CreateRequestHandlerParams o-- G43ServerRoute
    CreateRequestHandlerParams <|-- CreateServerParams
    createServer ..> CreateServerParams
    createServer ..> createRequestHandler
```

The request flow is in [data-flows.md](data-flows.md#http-request-deno-server).

## world-generation

```mermaid
flowchart TB
    subgraph noise["common/noise"]
        mk["makeNoise2D / 3D / 4D<br/>OpenSimplex, seeded"] --> perlin["PerlinNoise<br/>octaves"]
    end
    subgraph points["Points"]
        jitter["JitterGrid"]
        selector["PointSelectorFactory"]
    end
    subgraph graph["Triangulation"]
        del["DelaunatorHolder"]
        vor["Voronoi : VoronoiDataHolder"]
        gh["GraphHolder"]
        tex["VoronoiTexture (per pixel)"]
    end
    subgraph chunk["flow: chunk based, unbounded"]
        biome["BiomeGenerator<br/>Constant, ChunkRandom, Perlin"]
        height["TerrainHeightGenerator<br/>Constant, Random, Perlin, BiomeMinMax"]
    end
    subgraph static["Static maps"]
        smg["AbstractStaticMapGenerator<br/>SingleValue, Perlin"]
        land["MapLandGenerator<br/>island masks"]
        swg["StaticWorldGenerator → StaticWorldHolder"]
    end
    subgraph render["rendering"]
        r["StaticMapRenderer<br/>VoronoiCanvasRenderer, VoronoiSvgRenderer<br/>StaticWorldCanvasRenderer"]
    end
    jitter --> del --> vor
    selector --> jitter
    perlin --> biome
    perlin --> height
    biome --> height
    perlin --> smg
    perlin --> land
    vor --> swg
    perlin --> swg
    swg --> r
    smg --> r
    vor --> r
```

## playground

```mermaid
flowchart TB
    main["main.ts / dev.ts"] --> cfg["fresh.config.ts<br/>tailwind plugin"]
    main --> gen["fresh.gen.ts (generated)"]
    gen --> routes["routes/"]
    routes --> home["index.tsx"]
    routes --> d1["demos/canvas-drawer"]
    routes --> d2["demos/distances"]
    routes --> d3["demos/world-generation"]
    d1 & d3 --> row["useDemoRow"]
    d2 --> hooks
    subgraph hooks["components/hooks"]
        form["useFormBuilder, FormBuilder"]
        cv["useCanvas"]
    end
    row --> form
    row --> cv
    cv --> drawer["@g43/canvas CanvasDrawer"]
```
