# AGENTS.md: @g43/types

Types without runtime code. General rules: [root AGENTS.md](../../AGENTS.md). Everything exported:
[API index](../../documentation/api/types.md).

## Files

One concept per file, all exported from `index.ts`:

| Files                                                                                                         | Contents                                                    |
| :------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------- |
| `simple-vector2/3/4.ts`, `simple-vector-xz.ts`                                                                | `SimpleVector2/3/4`, `SimpleVectorXZ`                       |
| `min-max-2d/3d.ts`                                                                                            | `MinMax…` `{ min, max }`, `MinMaxFlat…` `{ minX, maxX, … }` |
| `pos-size-2d/3d.ts`, `size-2d/3d.ts`                                                                          | `{ position, size }`, `{ width, height }`                   |
| `xywh.ts`, `xyzwhd.ts`                                                                                        | `{ x, y, w, h }`                                            |
| `pair.ts`, `trinity.ts`                                                                                       | tuples of two and three values                              |
| `simple-lat-long.ts`                                                                                          | geographic coordinates                                      |
| `round-data.ts`, `shadow-options.ts`, `text-options.interface.ts`, `horizontal-align.ts`, `vertical-align.ts` | drawing options                                             |
| `type.ts`, `value-of.ts`, `all-keys.ts`, `get-type.ts`, `object-key-paths.ts`, `partially.ts`                 | type helpers                                                |

## Rules

- Only types and interfaces. A constant belongs to `enums`, a function to `math` or `utils`.
- No imports from other packages; everything else depends on this one.
- Data types have a `Readonly…` variant. Functions accept the readonly one.
- Before adding a rectangle type: there are already four conventions. Converters are in physics
  (`convertMinMaxToPosSize2D`…).
- A change here affects all packages: run `deno task check` and `deno task test` for the whole repository.
