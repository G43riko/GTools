[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![Actions status](https://github.com/G43riko/GTools/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/G43riko/GTools/actions)
![REPO SIZE](https://img.shields.io/github/repo-size/G43riko/GTools.svg?style=flat-square)
![CODE SIZE](https://img.shields.io/github/languages/code-size/G43riko/GTools.svg?style=flat-square)
[![GitHub commit activity](https://img.shields.io/github/commit-activity/m/G43riko/GTools)](https://github.com/G43riko/GTools/pulse)
[![GitHub last commit](https://img.shields.io/github/last-commit/G43riko/GTools)](https://github.com/G43riko/GTools/commits/main)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=G43riko_GTools&metric=coverage)](https://sonarcloud.io/summary/new_code?id=G43riko_GTools)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=G43riko_GTools&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=G43riko_GTools)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=G43riko_GTools&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=G43riko_GTools)
[![Lines of Code](https://sonarcloud.io/api/project_badges/measure?project=G43riko_GTools&metric=ncloc)](https://sonarcloud.io/summary/new_code?id=G43riko_GTools)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=G43riko_GTools&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=G43riko_GTools)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=G43riko_GTools&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=G43riko_GTools)

# GTools

TypeScript libraries for games, graphics and everyday programming, published to [JSR](https://jsr.io/@g43) as `@g43/*`.
They work in Deno, Node.js, Bun and browsers.

[API documentation](https://g43riko.github.io/GTools/) · [Developer documentation](documentation/README.md) ·
[TODO](TODO.md)

## Packages

| Package                                                          | Contents                                                                            | Version                                                                                     |
| :--------------------------------------------------------------- | :---------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| [`@g43/types`](workspaces/types/README.md)                       | Types of vectors, boxes and sizes, helper types                                     | [![JSR](https://jsr.io/badges/@g43/types)](https://jsr.io/@g43/types)                       |
| [`@g43/core`](workspaces/core/README.md)                         | A value or a function returning it (`ValueProvider`)                                | [![JSR](https://jsr.io/badges/@g43/core)](https://jsr.io/@g43/core)                         |
| [`@g43/enums`](workspaces/enums/README.md)                       | Constants: keys, buttons, directions, units, HTTP codes                             | [![JSR](https://jsr.io/badges/@g43/enums)](https://jsr.io/@g43/enums)                       |
| [`@g43/math`](workspaces/math/README.md)                         | Vectors, matrices, quaternion                                                       | [![JSR](https://jsr.io/badges/@g43/math)](https://jsr.io/@g43/math)                         |
| [`@g43/utils`](workspaces/utils/README.md)                       | Functions for arrays, objects, strings, colors, random numbers, parsing, formatting | [![JSR](https://jsr.io/badges/@g43/utils)](https://jsr.io/@g43/utils)                       |
| [`@g43/deno-server`](workspaces/deno-server/README.md)           | Small HTTP router for Deno                                                          | [![JSR](https://jsr.io/badges/@g43/deno-server)](https://jsr.io/@g43/deno-server)           |
| [`@g43/html`](workspaces/html/README.md)                         | HTML tables and pages as strings                                                    | [![JSR](https://jsr.io/badges/@g43/html)](https://jsr.io/@g43/html)                         |
| [`@g43/tools`](workspaces/tools/README.md)                       | Color, Random, 2D grids, Range, Observable, fuzzy search, statistics                | [![JSR](https://jsr.io/badges/@g43/tools)](https://jsr.io/@g43/tools)                       |
| [`@g43/drawing`](workspaces/drawing/README.md)                   | Descriptions of shapes, independent of a renderer                                   | [![JSR](https://jsr.io/badges/@g43/drawing)](https://jsr.io/@g43/drawing)                   |
| [`@g43/canvas`](workspaces/canvas/README.md)                     | Drawing on canvas 2D                                                                | [![JSR](https://jsr.io/badges/@g43/canvas)](https://jsr.io/@g43/canvas)                     |
| [`@g43/svg`](workspaces/svg/README.md)                           | SVG images and charts, with or without a DOM                                        | [![JSR](https://jsr.io/badges/@g43/svg)](https://jsr.io/@g43/svg)                           |
| [`@g43/physics`](workspaces/physics/README.md)                   | Collisions, distances, ray casting, curves, spatial indexes                         | [![JSR](https://jsr.io/badges/@g43/physics)](https://jsr.io/@g43/physics)                   |
| [`@g43/world-generation`](workspaces/world-generation/README.md) | Noise, Voronoi diagrams, terrain, tile maps                                         | [![JSR](https://jsr.io/badges/@g43/world-generation)](https://jsr.io/@g43/world-generation) |

`deno-server` works only in Deno. [`playground`](workspaces/playground) is a web application with demos.

```mermaid
flowchart BT
    subgraph base["Foundation"]
        types
        core
        enums
        math
        utils
    end
    subgraph domain["Tools and drawing"]
        tools
        drawing
        canvas
        svg
    end
    subgraph sim["Simulation"]
        physics
        wg["world-generation"]
    end
    subgraph web["Web, independent"]
        html
        ds["deno-server"]
    end
    math --> types
    utils --> math
    utils --> enums
    tools --> utils
    tools --> core
    drawing --> tools
    canvas --> drawing
    svg --> drawing
    physics --> utils
    wg --> canvas
    wg --> svg
```

The complete dependency graph and other diagrams are in [documentation/architecture.md](documentation/architecture.md).

## Installation

```bash
deno add jsr:@g43/utils
```

```bash
npx jsr add @g43/utils
```

```typescript
import { chunk, clamp } from "@g43/utils";
import { Vector2 } from "@g43/math";

clamp(150, 0, 100); // 100
chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
new Vector2(1, 2).add({ x: 3, y: 4 }); // Vector2 (4, 6)
```

## Development

Only [Deno](https://deno.com) 2 is needed.

| Command                                         | What it does                                 |
| :---------------------------------------------- | :------------------------------------------- |
| `deno task test`                                | unit tests and examples in the documentation |
| `deno task check`                               | type check, lint, format check               |
| `deno task bench`                               | benchmarks                                   |
| `deno task test:coverage && deno task coverage` | HTML coverage report                         |
| `deno task serve:doc`                           | API documentation in a browser               |
| `deno task fresh:start`                         | playground                                   |

| Document                                                | Contents                                          |
| :------------------------------------------------------ | :------------------------------------------------ |
| [Architecture](documentation/architecture.md)           | diagrams from the whole system to one package     |
| [Package internals](documentation/package-internals.md) | class diagrams of every package                   |
| [Data flows](documentation/data-flows.md)               | rendering, world generation, collisions, requests |
| [Reuse guide](documentation/reuse-guide.md)             | "I need to…" → existing function                  |
| [API index](documentation/api)                          | all exports with signatures                       |
| [Development guide](documentation/development.md)       | conventions, tests, recipes, troubleshooting      |
| [CI and release](documentation/ci-and-release.md)       | pipelines, versions, publishing                   |
| [AGENTS.md](AGENTS.md)                                  | instructions for AI agents, also in every package |
| [TODO.md](TODO.md)                                      | plans, known bugs, ideas                          |

### Local SonarCloud scan

Create the coverage first (`deno task test:coverage && deno task coverage:lcov`) and use your own token. Never commit
it.

```bash
docker run \
    --rm \
    -e SONAR_SCANNER_OPTS="-Dsonar.projectKey=G43riko_GTools -Dsonar.organization=g43riko -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info" \
    -e SONAR_TOKEN="<your token>" \
    -v ".:/usr/src" \
    sonarsource/sonar-scanner-cli
```

## License

[MIT](LICENSE)
