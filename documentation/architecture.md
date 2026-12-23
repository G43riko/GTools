# Architecture

GTools is a Deno monorepo of small TypeScript libraries, published to [JSR](https://jsr.io/@g43) as `@g43/*`, plus one
private demo application. There is no backend, database or shared runtime: every package is a library that is imported.

- [Level 1: system context](#level-1-system-context)
- [Level 2: packages](#level-2-packages)
- [Level 3: layers and what belongs where](#level-3-layers-and-what-belongs-where)
- [Level 4: anatomy of a package](#level-4-anatomy-of-a-package)
- [Cross-cutting patterns](#cross-cutting-patterns)
- [Runtime requirements](#runtime-requirements)

## Level 1: system context

```mermaid
flowchart TB
    dev(["Developer / AI agent"])
    consumer(["Consumer application<br/>browser, Deno, Node through JSR"])

    subgraph repo["GTools repository"]
        libs["13 published libraries<br/>workspaces/*"]
        play["playground<br/>private Fresh demo app"]
        scripts["utils/*.ts<br/>repository scripts"]
    end

    jsr[("JSR registry<br/>@g43/*")]
    gh["GitHub Actions"]
    sonar["SonarCloud"]
    ext["External packages<br/>@std/*, delaunator, fresh, preact, tailwind"]

    dev -->|"deno task check, test, bench"| repo
    dev -->|"push"| gh
    gh -->|"lint, check, test"| libs
    gh -->|"coverage"| sonar
    libs -->|"deno publish (manual)"| jsr
    jsr --> consumer
    ext --> libs
    ext --> play
    libs --> play
    scripts -->|"bump versions, serve docs, render test images"| libs
```

## Level 2: packages

Arrows mean "imports from" and are taken from the non-test sources. Edges that a longer path already implies are drawn
dotted, so the solid ones show the shape of the graph.

```mermaid
flowchart BT
    types["types"]
    core["core"]
    enums["enums"]
    html["html"]
    denoServer["deno-server"]
    math["math"] --> types
    utils["utils"] --> math
    utils --> enums
    utils -.-> types
    tools["tools"] --> utils
    tools --> core
    tools -.-> math
    tools -.-> enums
    tools -.-> types
    physics["physics"] --> utils
    physics -.-> math
    physics -.-> types
    drawing["drawing"] --> tools
    drawing -.-> math
    drawing -.-> types
    canvas["canvas"] --> drawing
    canvas -.-> tools
    canvas -.-> types
    svg["svg"] --> drawing
    svg -.-> tools
    svg -.-> types
    world["world-generation"] --> canvas
    world --> svg
    world -.-> tools
    world -.-> utils
    world -.-> math
    world -.-> types
    playground["playground (private)"] --> world
    playground --> physics
    playground -.-> canvas
    playground -.-> utils
    playground -.-> math
    playground -.-> types
```

`core`, `enums`, `types`, `html` and `deno-server` import no other `@g43` package.

| Package                                                      | Version | Purpose                                                                          | `@g43` dependencies                                   |
| :----------------------------------------------------------- | :------ | :------------------------------------------------------------------------------- | :---------------------------------------------------- |
| [types](../workspaces/types/AGENTS.md)                       | 0.0.13  | Type definitions only: plain vectors, sizes, rectangles, type helpers            | –                                                     |
| [core](../workspaces/core/AGENTS.md)                         | 0.0.4   | `ValueProvider`: a value or a function returning it                              | –                                                     |
| [enums](../workspaces/enums/AGENTS.md)                       | 0.0.11  | Constant objects: keys, buttons, directions, units, HTTP codes                   | –                                                     |
| [math](../workspaces/math/AGENTS.md)                         | 0.0.10  | Vectors, matrices, quaternions                                                   | types                                                 |
| [utils](../workspaces/utils/AGENTS.md)                       | 0.0.32  | Stateless functions: arrays, colors, strings, math, parsing, formatting, sorting | enums, math, types                                    |
| [tools](../workspaces/tools/AGENTS.md)                       | 0.0.26  | Stateful classes: `Color`, `Random`, `GMap`, 2D grids, observables, statistics   | core, enums, math, types, utils                       |
| [physics](../workspaces/physics/AGENTS.md)                   | 0.0.7   | 2D/3D geometry: collisions, distances, intersections, curves, spatial indexes    | math, types, utils                                    |
| [drawing](../workspaces/drawing/AGENTS.md)                   | 0.0.3   | Renderer-independent description of shapes (plain data)                          | math, tools, types                                    |
| [canvas](../workspaces/canvas/AGENTS.md)                     | 0.0.8   | Drawing on `CanvasRenderingContext2D`                                            | drawing, tools, types                                 |
| [svg](../workspaces/svg/AGENTS.md)                           | 0.0.3   | Building SVG, with or without a DOM                                              | drawing, tools, types                                 |
| [html](../workspaces/html/AGENTS.md)                         | 0.0.3   | HTML strings: escaping, page shell, tables                                       | –                                                     |
| [deno-server](../workspaces/deno-server/AGENTS.md)           | 0.0.2   | Minimal router and response helpers for `Deno.serve`                             | –                                                     |
| [world-generation](../workspaces/world-generation/AGENTS.md) | 0.0.3   | Noise, Voronoi, Delaunay, biomes, height maps and their renderers                | canvas, math, svg, tools, types, utils                |
| [playground](../workspaces/playground/AGENTS.md)             | –       | Fresh application with interactive demos                                         | canvas, math, physics, types, utils, world-generation |

Two edges exist only outside the library sources: the tests of `canvas` import `math`, and `tools/random-test.ts` (a
rendering script) imports `canvas`. The second one would be a cycle if it moved into `src`.

## Level 3: layers and what belongs where

```mermaid
flowchart TB
    subgraph L6["Applications"]
        playground
    end
    subgraph L5["Domain"]
        world["world-generation"]
    end
    subgraph L4["Rendering"]
        canvas
        svg
    end
    subgraph L3["Models"]
        drawing
        physics
    end
    subgraph L2["Stateful building blocks"]
        tools
    end
    subgraph L1["Stateless building blocks"]
        utils
        math
    end
    subgraph L0["Foundations"]
        types
        core
        enums
    end
    subgraph S["Standalone"]
        html
        denoServer["deno-server"]
    end
    L6 --> L5 --> L4 --> L3 --> L2 --> L1 --> L0
```

Imports only go down. Choose the place for new code with this chart:

```mermaid
flowchart TD
    start(["New code"]) --> t{"Only a type,<br/>used by several packages?"}
    t -->|yes| types["types"]
    t -->|no| e{"Set of constants?"}
    e -->|yes| enums["enums"]
    e -->|no| v{"Vector, matrix or<br/>quaternion operation?"}
    v -->|yes| math["math"]
    v -->|no| g{"Geometric test, distance,<br/>curve, spatial index?"}
    g -->|yes| physics["physics"]
    g -->|no| r{"Produces pixels or markup?"}
    r -->|"canvas"| canvas["canvas"]
    r -->|"SVG"| svg["svg"]
    r -->|"HTML"| html["html"]
    r -->|"shape description only"| drawing["drawing"]
    r -->|no| w{"Terrain, noise, map?"}
    w -->|yes| world["world-generation"]
    w -->|no| s{"Keeps state<br/>(class, container)?"}
    s -->|yes| tools["tools"]
    s -->|"no, pure function"| utils["utils"]
```

`utils` must not import `tools`; `math` must not import `utils`. A helper needed by both `math` and `utils` therefore
belongs in `math` or `types`.

## Level 4: anatomy of a package

```mermaid
flowchart LR
    subgraph pkg["workspaces/&lt;package&gt;"]
        cfg["deno.json<br/>name, version, exports"]
        readme["README.md<br/>for users (shown on JSR)"]
        agents["AGENTS.md<br/>for agents"]
        script["*-test.ts<br/>renders images into out/"]
        subgraph src["src"]
            index["index.ts<br/>@module doc + export *"]
            impl["thing.ts<br/>implementation + JSDoc @example"]
            spec["thing.spec.ts<br/>unit tests"]
            bench["thing.bench.ts<br/>benchmarks"]
            base["thing.baseline.ts<br/>old version for the benchmark"]
        end
    end
    cfg -->|"exports"| index
    index -->|"export *"| impl
    spec --> impl
    bench --> impl
    bench --> base
    script --> impl
```

| File                   | Type-checked | Tested                             | Benchmarked | Published to JSR |
| :--------------------- | :----------: | :--------------------------------- | :---------: | :--------------: |
| `src/**/*.ts`          |     yes      | JSDoc `@example` blocks are tests  |      –      |       yes        |
| `src/**/*.spec.ts`     |     yes      | yes                                |      –      |       yes        |
| `src/**/*.bench.ts`    |     yes      | –                                  |     yes     |        no        |
| `src/**/*.baseline.ts` |     yes      | –                                  | by a bench  |       yes        |
| `<package>/*-test.ts`  |      –       | run by hand: `deno task run-tests` |      –      |       yes        |

An export missing from `src/index.ts` is invisible to users. Known unexported code is listed in the `AGENTS.md` of its
package.

## Cross-cutting patterns

### Plain data in, classes optional

Functions accept the plain interfaces from `@g43/types` (`ReadonlySimpleVector2` is just `{ x, y }`). The classes in
`math` implement them, so both a literal and a `Vector2` can be passed.

```mermaid
classDiagram
    class ReadonlySimpleVector2 {
        <<interface, types>>
        +x number
        +y number
    }
    class SimpleVector2 {
        <<interface, types>>
    }
    class Vector2 {
        <<class, math>>
        +add(v) this
        +getNormalized() Vector2
        +dist(v) number
    }
    class SimpleVector {
        <<static factory, math>>
        +create2(x, y) SimpleVector2
        +clone2(v) SimpleVector2
    }
    SimpleVector2 --|> ReadonlySimpleVector2
    Vector2 ..|> SimpleVector2
    SimpleVector ..> SimpleVector2 : creates
```

### Results without allocation

Hot functions take an optional output object as the last parameter (`result` or `out`), and return it.

```mermaid
sequenceDiagram
    participant C as Caller (hot loop)
    participant V as Vector2.sub
    C->>V: sub(a, b)
    V-->>C: new Vector2
    Note over C,V: convenient, allocates
    C->>V: sub(a, b, tmp)
    V-->>C: tmp (overwritten)
    Note over C,V: no allocation, tmp must not be shared
```

Static methods return a new object or `result`. Instance methods mostly **change the instance and return `this`**
(`add`, `mul`, `normalize`); the ones named `get…` (`getNormalized`, `getAbs`) return a copy. Exceptions are listed in
the [math AGENTS.md](../workspaces/math/AGENTS.md).

### Constants instead of enums

`erasableSyntaxOnly` forbids TypeScript `enum`, `namespace` and constructor parameter properties. A constant object and
a type share one name:

```ts
export const Direction = { UP: "UP", DOWN: "DOWN" } as const;
export type Direction = (typeof Direction)[keyof typeof Direction];
```

### Value or provider

Configuration that can be computed is typed as `ValueProvider<T, Args>` (`core`) and read by `getValueFromProvider`.

### One description, several renderers

`drawing` describes shapes as data. `svg` renders these descriptions, `canvas` has its own imperative API and shares
only the drawing of `AdvancedPolygon2d`. See [data-flows.md](data-flows.md#rendering).

### Performance work is measured

An optimised implementation keeps its predecessor in `*.baseline.ts` and a `*.bench.ts` comparing both; comments refer
to the benchmark. Run it before simplifying code that looks needlessly complicated.

## Runtime requirements

```mermaid
flowchart LR
    subgraph any["Any JavaScript runtime"]
        types
        core
        enums
        math
        utils["utils (most)"]
        tools
        physics["physics (all but CurveDrawer)"]
        drawing
        html
        svg["svg (string mode)"]
        worldA["world-generation (algorithms)"]
    end
    subgraph dom["Needs a DOM or canvas"]
        imageUtils["utils: image-utils"]
        canvas
        svgDom["svg: getSvgElement, getSvgForObjects"]
        worldB["world-generation: canvas renderers"]
    end
    subgraph denoOnly["Needs Deno"]
        denoServer["deno-server"]
        scripts["utils/*.ts scripts"]
    end
```

`svg` chooses automatically: `SvgElementProxy.create()` uses real DOM elements in a browser and a string-based
implementation elsewhere.
