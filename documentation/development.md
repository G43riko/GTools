# Development guide

- [Setup](#setup)
- [Commands](#commands)
- [Workflow](#workflow)
- [Code conventions](#code-conventions)
- [Tests](#tests)
- [Benchmarks](#benchmarks)
- [Rendering examples](#rendering-examples)
- [Recipes](#recipes)
- [Troubleshooting](#troubleshooting)

## Setup

Only [Deno](https://deno.com) 2 is needed. There is no `package.json`; dependencies are declared in the `imports` of
[`deno.jsonc`](../deno.jsonc) and downloaded on first use. Recommended editor extensions are in
[`.vscode/extensions.json`](../.vscode/extensions.json).

## Commands

| Command                    | What it does                                                                   |
| :------------------------- | :----------------------------------------------------------------------------- |
| `deno task check`          | Type check, lint, format check. The same step as in CI                         |
| `deno task check:fix`      | The same, but repairs lint findings and formatting **in the whole repository** |
| `deno task test`           | All unit tests and all JSDoc `@example` blocks (about half a minute)           |
| `deno task bench`          | All benchmarks                                                                 |
| `deno task test:coverage`  | Tests with coverage collection                                                 |
| `deno task coverage`       | HTML coverage report in `coverage/html`                                        |
| `deno task serve:coverage` | The same, served over HTTP                                                     |
| `deno task doc`            | HTML API documentation in `docs/`                                              |
| `deno task serve:doc`      | The same, served over HTTP                                                     |
| `deno task fresh:start`    | Playground with reload                                                         |
| `deno task release:patch`  | Prints the next versions (dry run), see [ci-and-release.md](ci-and-release.md) |

Narrower and faster:

```bash
deno test --doc workspaces/utils/src/math-utils.ts workspaces/utils/src/math-utils.spec.ts
```

```bash
deno test --parallel --allow-net=0.0.0.0,localhost --doc workspaces/physics/src/**/*.ts
```

```bash
deno bench workspaces/utils/src/color-utils.bench.ts
```

```bash
deno doc --filter Vector2 workspaces/math/src/index.ts
```

Do not use `bench:utils`: it passes a path to `--filter`, which filters by benchmark name. The tasks `fresh:build`,
`fresh:preview` and `fresh:manifest` do not work from the root either (see [TODO.md](../TODO.md#infrastructure)).

## Workflow

```mermaid
flowchart TD
    a(["Task"]) --> b["Search: reuse-guide.md, api/, grep"]
    b --> c{"Exists?"}
    c -->|"yes"| d["Use it, or extend it"]
    c -->|"almost"| d
    c -->|"no"| e["Choose the package<br/>architecture.md, level 3"]
    d --> f["Implement + JSDoc with @example"]
    e --> f
    f --> g["Unit test in *.spec.ts"]
    g --> h["Export from src/index.ts"]
    h --> i["deno check, lint, fmt, test"]
    i -->|"fails"| f
    i -->|"passes"| j["Update api/, reuse-guide.md, README, TODO.md"]
    j --> k(["Commit"])
```

Commit messages follow the existing history: `feat: …`, `fix: …`, `style: …`, optionally with a scope.

## Code conventions

**Language**

- `erasableSyntaxOnly`: no `enum`, no `namespace`, no parameter properties (`constructor(private x)`). Constants are
  `const` objects with a type of the same name.
- Relative imports have the `.ts` extension. Imports of external packages use names from the import map
  (`no-import-prefix`); a new dependency is added to `deno.jsonc`.
- Between packages always import `@g43/<package>`, never a relative path, and never the package itself.
- `import type` for types.
- Exported functions, methods and properties have explicit types (`no-slow-types`, required by JSR).

**API design**

- Parameters are the `Readonly…` interfaces of `@g43/types`, not classes, unless methods are needed.
- Optional `result` / `out` parameter is last. Do not allocate in loops of hot functions.
- Options with several optional fields are an object with a default: `{ timeout = 1000 }: PingParams = {}`.
- Angles are in radians and functions say so in JSDoc. (`Quaternion.fromEuler` and `Euler` helpers use degrees.)
- Names: `get…` returns or computes without changing, `create…` / `from…` are static constructors, `require…` throws
  when the value is missing, `is…` is a type guard or predicate.

**Style**

- 4 spaces, 120 columns, double quotes, semicolons: whatever `deno fmt` produces. Do not use prettier.
- Explicit `public` / `private` on class members, `readonly` where possible.
- Every export has JSDoc. Comments explain why, including what a fixed bug used to do.

**Suffixes**

| Suffix          | Meaning                                                             |
| :-------------- | :------------------------------------------------------------------ |
| `*.spec.ts`     | unit tests                                                          |
| `*.bench.ts`    | benchmarks                                                          |
| `*.baseline.ts` | previous implementation, kept only for comparison; do not import it |
| `*-test.ts`     | (outside `src`) script rendering example images, not a unit test    |

## Tests

```mermaid
flowchart LR
    cmd["deno task test"] --> spec["*.spec.ts<br/>describe / it, expect"]
    cmd --> doc["JSDoc @example blocks<br/>assertEquals"]
    ex["excluded: *.bench.ts, *.baseline.ts"] -.-> cmd
```

```ts
import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import { clamp } from "./math-utils.ts";

describe("clamp", () => {
    it("limits the value to the maximum", () => {
        expect(clamp(150, 0, 100)).toBe(100);
    });
});
```

An `@example` is compiled and run as a separate module, so it has to import `@std/assert`. Public exports of the
documented file are imported automatically, everything else has to be imported too.

````ts
/**
 * Doubles a number.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(double(2), 4);
 * ```
 */
````

Some tests describe **wrong** behaviour as it is now (for example `AABB3.fromCenterAndSize`, `Grid2BlockAccessor.top`).
When fixing such a bug, change the test with it. They are marked in [TODO.md](../TODO.md).

There is no DOM in the tests. Canvas code is tested with hand-made mock contexts, SVG code in its string mode.

## Benchmarks

Put `thing.bench.ts` next to `thing.ts`, group the variants with `group` and mark the old one as `baseline`. When you
replace an implementation because of speed, keep the old one in `thing.baseline.ts` and write the measured gain into the
comment.

## Rendering examples

Scripts `<package>/*-test.ts` draw into PNG or SVG files for visual checking. They exist in `canvas`, `tools` and
`world-generation`:

```bash
cd workspaces/world-generation && deno task run-tests
```

```mermaid
sequenceDiagram
    participant S as voronoi-test.ts
    participant F as utils/canvas-test-utils.ts
    participant O as out/images/voronoi
    S->>F: createCanvasFactory(outDirectory)
    F->>O: delete and create the directory
    S->>F: createExample(name, size, draw)
    Note over F: examples are collected
    Note over S: the script ends (unload event)
    loop every example
        F->>F: canvas from @gfx/canvas-wasm, draw(ctx)
        F->>O: name.png
    end
```

`out/` is git-ignored. `createExample.skip(…)` leaves an example out.

## Recipes

### Add a function

1. Look into [reuse-guide.md](reuse-guide.md) and `api/<package>.md`.
2. Add it to the file of the topic (`utils/src/array-utils.ts`), or create a file and export it from `src/index.ts`.
3. Write JSDoc with an `@example` and a `*.spec.ts` test.
4. Add the line to `api/<package>.md`.

### Add a package

1. Create `workspaces/<name>/` with `deno.json`:

   ```json
   {
       "name": "@g43/<name>",
       "version": "0.0.1",
       "exports": "./src/index.ts"
   }
   ```

2. Add `./workspaces/<name>` to `workspace`, and `workspaces/<name>/src/index.ts` to the tasks `doc` and `doc:lint` in
   [`deno.jsonc`](../deno.jsonc).
3. Write `src/index.ts` with an `@module` comment, `README.md` and `AGENTS.md`.
4. Add it to [architecture.md](architecture.md), the root `README.md` and `AGENTS.md`.

### Add a playground demo

1. Create `routes/demos/<name>/index.tsx` and the interactive part in `routes/demos/<name>/(_islands)/<demo>.tsx`, using
   `useDemoRow`.
2. Link it in `routes/index.tsx`. `fresh.gen.ts` is regenerated by the running dev server.

## Troubleshooting

| Problem                                                    | Cause and solution                                                                                |
| :--------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| `deno task check` ends with "Found 13 not formatted files" | Known, see [TODO.md](../TODO.md#infrastructure). Check your own files: `deno fmt --check <files>` |
| `This syntax is not allowed when 'erasableSyntaxOnly'…`    | Used `enum`, `namespace` or a parameter property                                                  |
| Lint `no-slow-types`                                       | Missing explicit type on something exported                                                       |
| Lint `no-import-prefix`                                    | Add the package to `imports` in `deno.jsonc` and use its short name                               |
| `document is not defined`                                  | Code for the browser. Pass a canvas or `createCanvas`, or use the string mode of `svg`            |
| A test hangs or reports a leaking timer                    | `cleanUp()` was not called on `FpsCounter` or `NumberCounterTickable`                             |
| An export is missing in another package                    | It is not in `src/index.ts`                                                                       |
