[![license](https://img.shields.io/github/license/mashape/apistatus.svg)](https://github.com/G43riko/GTools/blob/master/LICENSE)
[![JSR](https://jsr.io/badges/@g43/world-generation)](https://jsr.io/@g43/world-generation)
[![JSR Score](https://jsr.io/badges/@g43/world-generation/score)](https://jsr.io/@g43/world-generation)

# @g43/world-generation

Seeded noise, Voronoi diagrams, terrain and tile maps.

## Installation

```bash
deno add jsr:@g43/world-generation
# or
npx jsr add @g43/world-generation
```

## Features

- **Noise**: `makeNoise2D`, `makeNoise3D`, `makeNoise4D` (OpenSimplex) and `PerlinNoise` adding octaves to them.
- **Points**: `JitterGrid`, `PointSelectorFactory` (jitter, square, hexagon, random).
- **Graphs**: `DelaunatorHolder`, `Voronoi`, `GraphHolder`; per pixel and tileable `VoronoiTexture`.
- **Unbounded terrain in chunks**: `BiomeGenerator` and `TerrainHeightGenerator` implementations.
- **Finite maps**: `StaticWorldGenerator` (polygons with biomes), `PerlinStaticMapGenerator` (tiles), `MapLandGenerator`
  (island shapes).
- **Renderers**: canvas and SVG.

## Usage

```typescript
import { makeNoise2D, PerlinNoise, StaticWorldGenerator } from "@g43/world-generation";

// Fractal noise in the range -1..1
const noise = PerlinNoise.createDynamicProvider2(makeNoise2D(42), { octaves: 4 });
const value = noise(12.5, 7.25);

// Small world of Voronoi cells, always the same for the same seed
const generator = new StaticWorldGenerator({ width: 32, height: 32, biomes: ["WATER", "LAND"], seed: 42 });
const world = generator.generateHolder((_index, height) => generator.calculateBiomeIndexForHeight(height));
```

In a browser, draw the world with a renderer:

```typescript
import { CanvasDrawer } from "@g43/canvas";
import { StaticWorldCanvasRenderer, StaticWorldGenerator } from "@g43/world-generation";

function render(canvas: HTMLCanvasElement): void {
    const world = new StaticWorldGenerator({ width: 32, height: 32, biomes: ["WATER", "LAND"], seed: 42 })
        .generateHolder();

    new StaticWorldCanvasRenderer(world).renderBiomes(
        CanvasDrawer.fromCanvas(canvas),
        new Map([["WATER", "blue"], ["LAND", "green"]]),
    );
}
```

## API Documentation

For detailed API documentation, see the [full documentation](https://g43riko.github.io/GTools/).
