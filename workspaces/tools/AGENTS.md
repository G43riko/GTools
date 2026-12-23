# AGENTS.md: @g43/tools

Classes with state and value objects. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/tools.md), [diagrams](../../documentation/package-internals.md#tools).

## What exists

| Area        | Classes                                                                                                                 |
| :---------- | :---------------------------------------------------------------------------------------------------------------------- |
| values      | `Color`, `Range`, `Path2D`, `Units`                                                                                     |
| random      | `Random` (static: unseeded, instance: seeded), `RandomNumberDefinition`                                                 |
| 2D grids    | `Grid2ArrayHolder` (dense, default), `Grid2HashMapHolder` (sparse), other `Grid2…Holder`, `Grid2BlockAccessor`, filters |
| search      | `BKTree` (words), `SpatialHashGridFast` and `NaiveNearestItem` (positions)                                              |
| collections | `GMap`                                                                                                                  |
| events      | `Observable`, `ObservableNonReentrant`                                                                                  |
| statistics  | `Histogram`, `Bucket`, `BooleanCounter`, `NumericCounter`, `NumberCounterTickable`, `FpsCounter`                        |

Not exported, so do not use from other packages: `ArrayHolder`, `ArrayNibbleHolder`, `TypedArrayHolder`,
`SpatialHashGrid`, `HexDirection`, functions of `grid2-holder-utils.ts`, `KeyValueCounter` (deprecated).

## Traps

- **`Random` repeats after about 10 000 numbers.** For long sequences use `SeededRandom` from `utils`. Fixing it changes
  all generated worlds and snapshot-like tests, so do it as a separate change.
- `Random.intBetween` excludes the maximum. `Random.item(array)` is static, `nextItem(array)` belongs to an instance.
- `Color` is always parsed with alpha 255 from `rgba(…)`; `hex` has uppercase letters and no alpha.
- `GMap.getOrCreate` overwrites stored `0`, `""` and `false`.
- `Grid2ArrayHolder.get(x, y)` does not check bounds and returns a cell of another row. Check `x` and `y` yourself.
- `Grid2BlockAccessor.top` is `y + 1`.
- Do not unsubscribe from an `Observable` inside its listener.
- `FpsCounter` and `NumberCounterTickable` run a timer: call `cleanUp()`, in tests too.

Details: [TODO.md](../../TODO.md#tools).

## Rules

- A grid implements `Grid2Holder`, its `forEach` stops on `false`, and it is added to `holder/2d/grid.bench.ts`.
- Statistics share the interface of `Histogram`: `add`, `addAll`, `merge`, `forEach`.
- A function without state belongs to `utils`.
- `deno task run-tests` in this directory renders pictures of random generators and colors into `out/`.
