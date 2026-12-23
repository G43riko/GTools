# AGENTS.md: @g43/utils

Small functions without state. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/utils.md). **Most helpers you are about to write are already here.**

## Files

| File              | Contents                                                                              |
| :---------------- | :------------------------------------------------------------------------------------ |
| `array-utils`     | `chunk`, `unique`, `groupBy`, `partition`, `shuffle`, `pairwiseArray`                 |
| `color-utils`     | conversions of hex, rgb, int, hsl; `lerpHexColor`, `shadeHexColor`                    |
| `direction-utils` | opposite direction, neighbour position, direction ↔ vector                            |
| `distance-utils`  | `toMeters`, `convertDistance`                                                         |
| `duration-utils`  | `convertDuration`                                                                     |
| `filter-utils`    | `filterItemsString`, `createFilter` (query language described at the top of the file) |
| `format-utils`    | bytes, elapsed time, relative dates, JSON                                             |
| `geo-utils`       | `haversine`, `calcCrow` in kilometres                                                 |
| `image-utils`     | loading, converting and pixelizing images (browser)                                   |
| `input-utils`     | key, button and pointer type of events                                                |
| `iterator-utils`  | `IteratorUtils`: loops over ranges, around a point, in a circle                       |
| `math-utils`      | `clamp`, `lerp`, `roundToDecimals`, `modPos`, powers of two, hashes, degrees          |
| `net-utils`       | `ping`                                                                                |
| `object-utils`    | access by path, `makeFlat`, `isPlain`                                                 |
| `origin-utils`    | `Origin` → anchor                                                                     |
| `parser-utils`    | booleans, durations, sizes from text                                                  |
| `random-utils`    | `random…` functions, seeded `SeededRandom`                                            |
| `string-utils/`   | `levenshtein`, `jaroWinkler`, `hamming`, `fuzzySearch`, `truncate`, accents           |
| `misc/sort/`      | `mergeSort`, `quickSort`, `insertionSort`                                             |

## Rules

- Functions only. Something with state belongs to `tools`.
- Put a function into the file of its topic; a new file must be exported from `src/index.ts`. `string-utils` has its own
  `index.ts`.
- Do not mutate parameters unless the name or the documentation says so.
- Functions needing a DOM accept a `createCanvas` or similar parameter, so they work in Deno.
- Every function has an `@example`.
- Inside the package import relatively, not from `@g43/utils`.

## Traps

- `lerpColor(from, to, 0)` returns **`to`**; `lerpHexColor` works as expected.
- `randomIntBetween` includes the maximum, `randomItem` takes items as separate arguments: `randomItem(...array)`.
- `parseSize("1KB")` is 1 000 bytes, `formatBytes` divides by 1 024.
- `convertDistance`, `convertDuration` and `parseDuration` support only some units or inputs, see
  [TODO.md](../../TODO.md#utils).
- `setNestedProperty` is not safe with a path from a user.
- `removeAccentedCharacters` is the exported version; `…Alt` exists for the benchmark.
