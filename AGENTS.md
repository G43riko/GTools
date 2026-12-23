# AGENTS.md

Instructions for AI agents (and people) working in this repository. Every package also has its own `AGENTS.md`; read the
one of the package you are changing.

## What this is

GTools is a Deno 2 monorepo of 13 TypeScript libraries published to JSR as `@g43/*`, plus a Fresh playground. No
`package.json`, no build step, no backend, no database.

| Package                                                   | Contents                                                       | May import (`@g43/…`)                  |
| :-------------------------------------------------------- | :------------------------------------------------------------- | :------------------------------------- |
| [types](workspaces/types/AGENTS.md)                       | types only: vectors, boxes, helpers                            | none                                   |
| [core](workspaces/core/AGENTS.md)                         | `ValueProvider`                                                | none                                   |
| [enums](workspaces/enums/AGENTS.md)                       | constants: keys, directions, units, HTTP codes                 | none                                   |
| [math](workspaces/math/AGENTS.md)                         | vectors, matrices, quaternion                                  | types                                  |
| [utils](workspaces/utils/AGENTS.md)                       | functions: array, string, color, random, parsing…              | enums, math, types                     |
| [deno-server](workspaces/deno-server/AGENTS.md)           | small HTTP router                                              | none                                   |
| [html](workspaces/html/AGENTS.md)                         | HTML tables and pages as strings                               | none                                   |
| [tools](workspaces/tools/AGENTS.md)                       | stateful classes: Color, Random, grids, Observable, statistics | core, enums, math, types, utils        |
| [drawing](workspaces/drawing/AGENTS.md)                   | descriptions of shapes, independent of a renderer              | math, tools, types                     |
| [canvas](workspaces/canvas/AGENTS.md)                     | canvas 2D drawing                                              | drawing, tools, types                  |
| [svg](workspaces/svg/AGENTS.md)                           | SVG with or without a DOM, charts                              | drawing, tools, types                  |
| [physics](workspaces/physics/AGENTS.md)                   | collisions, distances, rays, curves, spatial indexes           | math, types, utils                     |
| [world-generation](workspaces/world-generation/AGENTS.md) | noise, Voronoi, terrain, tile maps                             | canvas, math, svg, tools, types, utils |
| [playground](workspaces/playground/AGENTS.md)             | Fresh 1 app with demos, not published                          | anything                               |

Never create a cycle: a package may import only what is in its row, or lower layers. Adding a new edge is a decision to
mention to the user.

## Before writing code: search

This repository already contains many small helpers, and duplicates are the most common mistake.

1. Look up the task in [documentation/reuse-guide.md](documentation/reuse-guide.md) ("I need to…" → function).
2. Look at `documentation/api/<package>.md`: every export with its signature.
3. Search the code: `grep -rniE "export .*\w*<word>" workspaces/*/src --include=*.ts`.
4. Extend what is almost right. Create something new only when all three found nothing, in the package chosen by
   [the decision diagram](documentation/architecture.md).

## Commands

```bash
deno test --doc workspaces/<package>/src/<file>.ts workspaces/<package>/src/<file>.spec.ts
```

```bash
deno task test
```

```bash
deno lint && deno fmt --check <changed files>
```

- `deno task check` is the CI step (types, lint, format). **Its format check currently fails on 13 old files**, listed
  in [TODO.md](TODO.md#infrastructure). Check that you add no others.
- Do not run `deno task check:fix` in an unrelated change: it reformats those files too. Use `deno fmt <your files>`.
- `deno task test` runs unit tests and all JSDoc `@example` blocks in about half a minute.
- Markdown is formatted by `deno fmt` as well (120 columns).
- More in [documentation/development.md](documentation/development.md).

## Rules

**The compiler and linter reject**

- `enum`, `namespace`, `constructor(private x)`. Use a `const` object `as const` with a type of the same name.
- Exported symbols without explicit types; `await` in loops; `!` after `?.`; `jsr:` / `npm:` / `https:` imports in `src`
  (add the dependency to `imports` in `deno.jsonc`).

**Conventions**

- Import other packages as `@g43/<package>`, own files relatively with `.ts`. Never import own package by its name.
- Parameters accept plain objects: `ReadonlySimpleVector2`, not `Vector2`. Import such types from `@g43/types`.
- An optional `result` / `out` is the last parameter and is returned.
- Everything exported has JSDoc, ideally with a runnable `@example` using `@std/assert`.
- Tests are next to the source as `*.spec.ts` with `describe` / `it` / `expect`.
- A public symbol must be exported from `src/index.ts` of the package.
- 4 spaces, 120 columns, double quotes, explicit `public` / `private`.

## Traps

- **Static methods return a new value, instance methods usually change `this`**: `a.add(b)` changes `a`. Exceptions:
  `cross`, `perpendicular`, `Vector2.rotate` return a new object, and static `Vector2/3.normalize(v)` changes `v`.
- `sqrtDist` and `distSqrt` are **squared** distances.
- Angles are in radians, except the input of `Quaternion.fromEuler` (degrees).
- Matrices are column-major.
- `forEach` of the collections stops when the callback returns `false`. Beware of `(x) => set.delete(x)`.
- Names exist twice: `Polygon2d` and `Circle` (`drawing`: data, `physics`: classes), `Bucket` (`tools`, `physics`).
- `Random.intBetween` excludes the maximum, `randomIntBetween` includes it.
- `docs/`, `coverage/`, `out/`, `workspaces/playground/fresh.gen.ts` are generated. Hand-written documentation is in
  `documentation/`.
- `*.baseline.ts` files are old implementations for benchmarks. Do not import or fix them.
- Tests have no DOM. `loadImage`, `CanvasDrawer.createFromSize` and similar work only in a browser.
- Known bugs are in [TODO.md](TODO.md#bugs). Check it before relying on a rarely used function; some tests assert the
  wrong behaviour and are marked there.

## Finishing a change

1. Tests, lint and format of the changed files pass.
2. A new, renamed or removed export: update `documentation/api/<package>.md`, and
   [reuse-guide.md](documentation/reuse-guide.md) if others should find it.
3. A changed structure or data flow: update the diagram in `documentation/`.
4. Found a bug or left something unfinished: add it to [TODO.md](TODO.md). No `TODO` comments in code, no other plan
   files. Fixed something listed there: remove the line.
5. Do not raise versions unless asked ([release process](documentation/ci-and-release.md)). A change of a public API
   behaviour is worth mentioning, the packages are published.
6. Never commit tokens. Some old ones are in the history, see [TODO.md](TODO.md#security-do-this-first).

## Documentation map

| File                                                                     | Read it when                              |
| :----------------------------------------------------------------------- | :---------------------------------------- |
| [documentation/reuse-guide.md](documentation/reuse-guide.md)             | before writing any helper                 |
| `documentation/api/<package>.md`                                         | you need an exact signature               |
| [documentation/architecture.md](documentation/architecture.md)           | choosing where code belongs               |
| [documentation/package-internals.md](documentation/package-internals.md) | you need the class structure of a package |
| [documentation/data-flows.md](documentation/data-flows.md)               | you need to know what happens at runtime  |
| [documentation/development.md](documentation/development.md)             | commands, tests, recipes, troubleshooting |
| [documentation/ci-and-release.md](documentation/ci-and-release.md)       | CI fails or a release is prepared         |
| [TODO.md](TODO.md)                                                       | planning, or something behaves strangely  |
