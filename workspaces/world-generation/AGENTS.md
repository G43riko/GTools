# AGENTS.md: @g43/world-generation

Noise, Voronoi diagrams, terrain, tile maps. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/world-generation.md),
[diagram](../../documentation/package-internals.md#world-generation),
[data flows](../../documentation/data-flows.md#world-generation).

## Which part to use

| Goal                               | Start with                                                                 |
| :--------------------------------- | :------------------------------------------------------------------------- |
| noise −1..1                        | `makeNoise2D/3D/4D(seed)`; octaves: `PerlinNoise`                          |
| finite map of polygons with biomes | `StaticWorldGenerator` → `StaticWorldHolder` → `StaticWorldCanvasRenderer` |
| unbounded map in chunks            | `PerlinBiomeGenerator` + `BiomeMinMaxTerrainHeightGenerator`               |
| finite map of numbers 0..1         | `PerlinStaticMapGenerator`                                                 |
| Voronoi polygons                   | `JitterGrid` → `DelaunatorHolder.fromJitter` → `Voronoi.fromDelaunator`    |
| Voronoi per pixel, tileable        | `VoronoiTexture`                                                           |
| island shape                       | `MapLandGenerator` (coordinates −1..1)                                     |
| fast rendering of tiles            | `StaticMapRenderer`, `mode: "image-data"`                                  |

## Traps

- `PerlinNoise` adds octaves to any base noise; `makeNoise…` is OpenSimplex, not Perlin.
- Output must depend only on the seed: no `Math.random()`. Seeds are shifted by constants (`seed + 13874`), so that
  parts do not correlate; do not change them, generated worlds would change.
- `Random` from `tools` repeats after about 10 000 numbers, which is visible on big maps.
- `RandomTerrainHeightGenerator` depends on the order of calls.
- `GraphHolder.fromDelaunatorHolderOld` crashes, use `GraphHolder.from`. Its identifiers are branded types: do not mix
  vertex, edge and cell.
- `PerlinNoise.makeRectangle` takes the offset in cells, `makeBox` in multiples of its size.
- `PointSelectorFactory` returns at least the wanted number of points for squares and hexagons, often more.
- Options `heighMap…` are typos in the public API.
- Files `make-noise-*d.ts` have `@ts-nocheck`: the compiler does not check your changes in them.

Details: [TODO.md](../../TODO.md#world-generation).

## Rules

- Generators do not draw, renderers do not generate. Renderers are `…CanvasRenderer` / `…SvgRenderer` and take a
  context.
- Test determinism (the same seed gives the same result) and limits of values, not exact numbers.
- Visual check: `deno task run-tests` in this directory renders 36 pictures into `out/images/`. Look at them after
  changing noise or Voronoi.
