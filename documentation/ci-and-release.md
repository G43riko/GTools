# CI and release

## Continuous integration

[`build-and-test.yml`](../.github/workflows/build-and-test.yml) runs on every push to `master` and `development`. Pushes
to other branches and pull requests do not start it.

```mermaid
flowchart LR
    push(["push to master / development"]) --> A & B
    subgraph A["Job: SonarCloud"]
        a1["checkout (full history)"] --> a2["setup Deno v2.x"] --> a3["deno task coverage:lcov"] --> a4["SonarCloud scan"]
    end
    subgraph B["Job: Build"]
        b1["checkout"] --> b2["setup Deno v2.x"] --> b3["deno lint"] --> b4["deno task check"] --> b5["deno task test"]
    end
    a4 --> badge["coverage and quality badges in README"]
```

`deno task check` is a type check, `deno lint` and `deno fmt --check`, in that order. One badly formatted file (Markdown
included) fails the job before the tests run.

> **Current state:** `deno fmt --check` fails on 13 already committed files, so the Build job is expected to be red. See
> [TODO.md](../TODO.md#infrastructure).

[`release-npm.yml`](../.github/workflows/release-npm.yml) is a leftover from the time of the npm package. It calls `npm`
scripts, but there is no `package.json`, so it cannot work.

## Release to JSR

There is no publish workflow; releasing is a manual process.

```mermaid
sequenceDiagram
    actor D as Developer
    participant R as Repository
    participant B as utils/bump-versions.ts
    participant J as JSR
    D->>R: deno task check and deno task test
    D->>B: deno task release:patch
    B-->>D: list of versions (dry run, nothing written)
    D->>B: deno -A ./utils/bump-versions.ts --skip playground --dry-run=false patch
    B->>R: rewrites version in every workspaces/*/deno.json
    D->>R: commit
    D->>J: deno publish
    J-->>D: @g43/* published
```

1. Run the checks:

   ```bash
   deno task check
   ```

   ```bash
   deno task test
   ```

2. Raise the versions. `deno task release:patch` only **prints** them, because `--dry-run` defaults to `true` in
   [`bump-versions.ts`](../utils/bump-versions.ts). To write them:

   ```bash
   deno -A ./utils/bump-versions.ts --skip playground --dry-run=false patch
   ```

   `patch` can be `minor` or `major`. All packages are raised together; leave more out with a comma-separated list:
   `--skip playground,html`.

3. Check what would be published (`playground` has no name and version, so it is left out):

   ```bash
   deno publish --dry-run
   ```

4. Commit, then publish with `deno publish`. It asks for a JSR login in the browser.

Benchmarks are excluded from publishing; tests, baselines and the `*-test.ts` rendering scripts are not. Packages refer
to each other by the bare name (`@g43/types`); Deno resolves it to the workspace during development and to the released
version when publishing.

## Generated API documentation

`deno task doc` writes HTML for all 13 libraries into `docs/` (git-ignored), and `deno task serve:doc` serves it.
`deno task doc:lint` reports missing JSDoc; its only two current errors come from the third-party `delaunator` types.
