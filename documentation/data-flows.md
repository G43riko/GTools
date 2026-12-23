# Data flows

How data moves at runtime. Structure is in [package-internals.md](package-internals.md).

- [Rendering](#rendering)
- [World generation](#world-generation)
- [Collision and ray casting](#collision-and-ray-casting)
- [HTTP request (deno-server)](#http-request-deno-server)
- [Observable](#observable)
- [Text filter](#text-filter)
- [Playground demo](#playground-demo)

## Rendering

Three independent ways lead to an image:

```mermaid
flowchart LR
    code["Your code"]
    code -->|"imperative calls"| cd["CanvasDrawer /<br/>StaticCanvasDrawer"]
    code -->|"plain data"| obj["DrawingObject[]<br/>@g43/drawing"]
    code -->|"fluent builders"| fac["Svg*ElementFactory"]
    obj --> paint["PaintSvgDrawer"]
    paint -->|"factory.setFrom(object)"| fac
    fac --> holder["SvgHolder"]
    cd --> ctx["CanvasRenderingContext2D"]
    holder --> str["SVG string"]
    holder --> dom["SVGSVGElement<br/>(browser)"]
```

There is no renderer of `DrawingObject[]` for canvas; only `AdvancedPolygon2d` has one
(`renderAdvancedPolygonAtPosition`).

### Drawing objects to SVG

```mermaid
sequenceDiagram
    participant U as Caller
    participant P as PaintSvgDrawer
    participant H as SvgHolder
    participant F as SvgElementFactory (per type)
    participant E as SvgElementProxy
    U->>P: getSvgStringForObjects(w, h, objects)
    P->>H: createNew(size)
    loop every object
        P->>P: factory by object.type
        alt TEXT, ELLIPSE (not registered)
            P--xU: Error "Cannot find svg factory"
        else supported type
            P->>F: new factory, setFrom(object)
            F->>E: setAttribute(…)
            P->>H: append factory (defs, styles, element)
        end
    end
    P-->>U: holder.toString()
```

## World generation

### Static Voronoi world

Everything is computed at once, deterministic for a given `seed`.

```mermaid
flowchart LR
    opt["options<br/>width, height, jitterSize,<br/>biomes, seed"] --> jit["JitterGrid<br/>one random point per cell"]
    jit --> del["DelaunatorHolder.fromJitter<br/>+ ring of border points"]
    del --> vor["Voronoi.fromDelaunator<br/>cells, neighbours, vertices"]
    opt --> noise["PerlinNoise<br/>over makeNoise2D"]
    vor --> cells["generateHolder()<br/>height and biome per cell"]
    noise --> cells
    cells --> holder["StaticWorldHolder"]
    holder --> render["StaticWorldCanvasRenderer.renderBiomes"]
```

By default the biome of a cell is random. For biomes following the height, pass a provider:

```mermaid
sequenceDiagram
    participant U as Caller
    participant G as StaticWorldGenerator
    participant V as VoronoiDataHolder
    participant N as PerlinNoise
    U->>G: new (options)
    G->>V: jitter → Delaunay → Voronoi
    U->>G: generateHolder((index, height) => generator.calculateBiomeIndexForHeight(height))
    loop every cell
        G->>V: calculateCenterOfCell(index)
        G->>N: sample(center)
        N-->>G: -1..1 → minHeight..maxHeight
        G->>U: provider(index, height)
        U-->>G: biome index
    end
    G-->>U: StaticWorldHolder
```

### Chunked, unbounded terrain

```mermaid
flowchart LR
    chunk["chunk (cx, cz)"] --> bg["BiomeGenerator.getBiomeFor(x, z)"]
    bg --> bm["generateBiomeMapFor()<br/>Grid2ArrayHolder of biomes"]
    bg --> hg["BiomeMinMaxTerrainHeightGenerator<br/>getHeightForChunk()"]
    limits["min/max height per biome"] --> hg
    n["fractal noise"] --> hg
    hg --> hm["Grid2ArrayHolder of heights"]
```

The min/max limits are averaged over neighbouring columns (radius `averagingSize`), which smooths the biome borders.

### Voronoi texture

```mermaid
flowchart LR
    gen["VoronoiTexture.generateVoronoiData<br/>(width, height, points, seed)"] --> data["VoronoiTextureData<br/>per pixel: nearest cell, distance"]
    data --> idx["createIndexDataFromVoronoiData"] --> vert["determineVerticesFromIndexData"] --> poly["getCellVertices<br/>polygon per cell"]
    data --> px["VoronoiDataCanvasRenderer<br/>RGBA pixels or canvas"]
```

## Collision and ray casting

```mermaid
sequenceDiagram
    participant U as Caller
    participant S as Sphere (object)
    participant T as CollisionTable3d (facade)
    participant F as collision3dSphereCylinder (pure)
    U->>S: sphere.collideWith.cylinder(cylinder)
    S->>T: sphereCylinder(this, cylinder)
    T->>F: cx, cy, cz, radius, …
    F-->>U: boolean
    Note over U,F: hot loops call the pure function directly
```

```mermaid
flowchart LR
    all["all entities"] -->|"broad phase"| idx{"spatial index"}
    idx -->|"points"| q1["QuadTree,<br/>QuadTreeWithPoint(Provider)"]
    idx -->|"moving rectangles"| q2["QuadTreeWithRect"]
    idx -->|"static circles { x, y, r }"| q3["StaticSpatialHash"]
    q1 & q2 & q3 --> cand["candidates"]
    cand -->|"narrow phase"| test["collision functions,<br/>Obb3, Triangle3D"]
    test --> hit["contacts"]
```

2D rays collect hits in a `RaycastResult`:

```mermaid
flowchart LR
    hit["shape found a hit"] --> rep["ray.reportIntersection(result, fraction, normal)"]
    rep --> mode{"ray.mode"}
    mode -->|"ALL"| all["overwrite result,<br/>call ray.callback for every hit"]
    mode -->|"CLOSEST"| close["overwrite result<br/>only by a smaller fraction"]
    mode -->|"ANY"| any["store the first hit,<br/>result.shouldStop(ray) is true"]
    all & close & any --> res["result.hasHit()<br/>getHitPoint(ray), getHitDistance(ray)"]
```

## HTTP request (deno-server)

```mermaid
sequenceDiagram
    participant B as Client
    participant S as Deno.serve
    participant H as createRequestHandler
    participant R as Route handler
    B->>S: Request
    S->>H: request
    H->>H: first route whose URLPattern matches
    alt route found
        H->>R: handler({ url, request })
    else no route
        H->>R: defaultHandler({ url, request })
    end
    alt handler succeeds
        R-->>H: Response
    else throws or rejects
        R--xH: error
        alt errorHandler configured
            H->>H: errorHandler(error, params)
        else default
            H->>H: JSON 500 with error message
        end
    end
    H-->>B: Response
```

The HTTP method is not part of matching, and groups of the `URLPattern` are not passed on; the handler has to look at
`request.method` and `url` itself.

## Observable

```mermaid
sequenceDiagram
    participant A as Subscriber
    participant O as Observable
    participant P as Publisher
    A->>O: subscribe(listener)
    O-->>A: unsubscribe()
    P->>O: notifyAll(value)
    O->>A: listener(value)
    A->>O: unsubscribe()
```

`ObservableNonReentrant` throws when a listener notifies, registers or unregisters during a notification.

## Text filter

`filterItemsString` in `utils` understands a small query language; every condition has to match.

```mermaid
flowchart LR
    q["'person.age:>=:18,tags.*.name:*EQ:new'"] -->|"split by ,"| parts["conditions"]
    parts -->|"split by :"| cond["key : operator : value"]
    cond --> kind{"path contains .*. ?"}
    kind -->|"no"| one["getNestedProperty<br/>one value"]
    kind -->|"yes"| many["getNestedPropertyArray<br/>&amp; every, * some, ! none"]
    one --> cmp["EQ GT LT GET LET TYPEOF<br/>or == &gt; &lt; &gt;= &lt;="]
    many --> cmp
    cmp --> out["filtered items"]
```

Values cannot contain `:` or `,`.

## Playground demo

```mermaid
sequenceDiagram
    actor U as User
    participant F as Form (useFormBuilder)
    participant D as useDemoRow
    participant C as useCanvas
    participant L as @g43 library
    D->>C: canvas of canvasSize
    C-->>D: CanvasDrawer (after mount)
    U->>F: changes an input
    F->>D: result signal
    D->>L: renderCallback(drawer, values)
    L->>C: pixels
```
