# `@g43/world-generation` API index

> Snapshot of every public export, generated from `deno doc workspaces/world-generation/src/index.ts`. Run that command
> for the live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/world-generation/AGENTS.md`](../../workspaces/world-generation/AGENTS.md).

## [`common/delaunator-holder-renderer.ts`](../../workspaces/world-generation/src/common/delaunator-holder-renderer.ts)

### `class DelaunatorHolderRenderer`

Debug renderer of a Delaunay triangulation and its dual Voronoi diagram.

- **Constructor**: `constructor(delaunatorHolder: DelaunatorHolder)`
- **Methods**
  - `fillHalfEdges(context: CanvasRenderingContext2D, radius: number, color: string): void`
  - `fillVertices(context: CanvasRenderingContext2D, radius: number, color: string): void`
  - `drawEdges(context: CanvasRenderingContext2D, width: number, color: string): void`
  - `fillAreas(drawer: CanvasDrawer): void`
  - `fillTriangleCenters(context: CanvasRenderingContext2D, radius: number, color: string): void`
  - `fillTriangles(context: CanvasRenderingContext2D, color: string): void`

## [`common/delaunator-holder.ts`](../../workspaces/world-generation/src/common/delaunator-holder.ts)

### `class DelaunatorHolder`

Delaunay triangulation (via the `delaunator` package) with convenience accessors.

- **Constructor**: `constructor(delaunator: Delaunator<number[]>)`
- **Static**
  - `fromJitter(jitter: JitterGrid, totalOffset?: number): DelaunatorHolder`
  - `fromGridOfVectors(grid: Grid2Holder<ReadonlySimpleVector2>, additional?: readonly ReadonlyPair<number>[], offset: number): DelaunatorHolder`
- **Properties**: `delaunator: Delaunator<number[]>`, `hullIndices: readonly number[]`,
  `triangleIndices: readonly number[]`, `halfEdgeIndices: readonly number[]`,
  `vertices: readonly ReadonlySimpleVector2[]`
- **Methods**
  - `getHullVertices(): readonly ReadonlySimpleVector2[]`
  - `getTriangleVertices(triangleIndex: GraphCellId): [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2]`
  - `isHull(vertexIndex: GraphVertexId): boolean`
  - `getVertex(vertexIndex: GraphVertexId): ReadonlySimpleVector2`
  - `getVertexHalfEdges(vertexIndex: GraphVertexId): readonly ReadonlySimpleVector2[]`
  - `getAdjacentTrianglesIndices(vertexIndex: GraphVertexId): readonly GraphCellId[]`
  - `getAdjacentTriangleCenters(vertexIndex: GraphVertexId): readonly ReadonlySimpleVector2[]`
  - `getAdjacentVerticesOf(vertexIndex: GraphVertexId): readonly ReadonlySimpleVector2[]`
  - `iterateHalfEdges(callback: (pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2, vertexAIndex: GraphCellId, vertexBIndex: GraphCellId) => unknown): void`
  - `getTriangleCenter(triangleIndex: GraphCellId): ReadonlySimpleVector2`
  - `getTriangleCenters(): readonly ReadonlySimpleVector2[]`
  - `iterateTriangles(callback: (points: [ReadonlySimpleVector2, ReadonlySimpleVector2, ReadonlySimpleVector2], indices: [GraphCellId, GraphCellId, GraphCellId]) => unknown): void`

## [`common/graph-holder.ts`](../../workspaces/world-generation/src/common/graph-holder.ts)

- `type GraphVertexId = number & { readonly __graphVertexId: unique symbol; }`: Branded index of a graph vertex.
- `type GraphEdgeId = number & { readonly __graphEdgeId: unique symbol; }`: Branded index of a graph (half-)edge.
- `type GraphCellId = number & { readonly __graphCellId: unique symbol; }`: Branded index of a graph cell.

### `class GraphHolder`

Planar graph of vertices, edges and cells (polygons bounded by edges) with precomputed adjacency.

- **Static**
  - `fromDelaunatorHolderOld(holder: DelaunatorHolder): GraphHolder`
  - `from(vertices: readonly ReadonlySimpleVector2[], edges: readonly [number, number][], cells: readonly number[][]): GraphHolder`
- **Properties**: `vertexCells: readonly GraphCellId[][]`, `vertexEdges: readonly GraphEdgeId[][]`,
  `vertexNeighbors: readonly GraphVertexId[][]`, `edgeCells: [GraphCellId, GraphCellId][]`,
  `cellVertices: readonly GraphVertexId[][]`, `cellNeighbors: readonly GraphCellId[][]`,
  `vertices: readonly ReadonlySimpleVector2[]`, `edges: readonly [GraphVertexId, GraphVertexId][]`,
  `cellBorders: readonly GraphEdgeId[][]`
- **Methods**
  - `getVertex(vertexId: GraphVertexId): ReadonlySimpleVector2`
  - `getVertexNeighbors(vertexId: GraphVertexId): readonly ReadonlySimpleVector2[]`
  - `getVertexEdgesIndices(vertexId: GraphVertexId): readonly GraphEdgeId[]`
  - `getVertexCellsIndices(vertexId: GraphVertexId): readonly GraphCellId[]`
  - `getEdgeVerticesIndices(edgeId: GraphEdgeId): readonly [GraphVertexId, GraphVertexId]`
  - `getEdgeVertices(edgeId: GraphEdgeId): readonly [ReadonlySimpleVector2, ReadonlySimpleVector2]`
  - `getEdgeCellsIndices(edgeId: GraphEdgeId): readonly [GraphCellId, GraphCellId]`
  - `getEdgeNeighbors(edgeId: GraphEdgeId): readonly GraphEdgeId[]`
  - `getEdgeCenter(edgeId: GraphEdgeId): ReadonlySimpleVector2`
  - `getCellVerticesIndices(cellId: GraphCellId): readonly GraphVertexId[]`
  - `getCellVertices(cellId: GraphCellId): readonly ReadonlySimpleVector2[]`
  - `getCellNeighbors(cellId: GraphCellId): readonly GraphCellId[]`
  - `render(drawer: CanvasDrawer): void`

## [`common/jitter-grid-canvas-renderer.ts`](../../workspaces/world-generation/src/common/jitter-grid-canvas-renderer.ts)

### `class JitterCanvasRendererGrid`

Debug renderer of a `JitterGrid`.

- **Static**
  - `renderGrid(grid: JitterGrid, drawer: CanvasDrawer, color: string | Color, width: number): void`

## [`common/jitter-grid.ts`](../../workspaces/world-generation/src/common/jitter-grid.ts)

### `class JitterGrid`

Grid of randomly displaced ("jittered") points

- **Constructor**: `constructor(gridSize: ReadonlySimpleVector2, jitterSize: number, seed: number)`
- **Static**
  - `createJitterGrid(gridSize: ReadonlySimpleVector2, jitterSize: number, seed: number): JitterGrid`
- **Properties**: `gridSize: ReadonlySimpleVector2`, `jitterSize: number`, `grid: Grid2Holder<ReadonlySimpleVector2>`
- **Methods**
  - `getMapWidth(): number`
  - `getMapHeight(): number`
  - `getCenterByCoordinates(x: number, y: number): ReadonlySimpleVector2 | undefined`
  - `getCenterByPosition(position: ReadonlySimpleVector2): ReadonlySimpleVector2`
  - `getCoordinateByPosition(position: ReadonlySimpleVector2): ReadonlySimpleVector2`

### `class JitterGridGeneric<T>`

`JitterGrid` storing a value for every cell.

- **Constructor**:
  `constructor(gridSize: ReadonlySimpleVector2, jitterSize: number, provider: (x: number, y: number, center: ReadonlySimpleVector2) => T, seed: number)`
- **Static**
  - `createJitterGrid(gridSize: ReadonlySimpleVector2, jitterSize: number, seed: number): JitterGridGeneric<undefined>`
  - `createGrid(gridSize: ReadonlySimpleVector2, jitterSize: number, seed: number): Grid2Holder<ReadonlySimpleVector2>`
- **Methods**
  - `getItemByCoordinates(x: number, y: number): T | undefined`
  - `getItemByPosition(position: ReadonlySimpleVector2): T | undefined`

## [`common/map-land-generator-factory.ts`](../../workspaces/world-generation/src/common/map-land-generator-factory.ts)

### `class MapLandGenerator`

Factories of island shapes (land/water masks).

- **Static**
  - `makeRadial(seed: number, islandFactor: number): (x: number, y: number) => boolean`
  - `makeEmpty(): (x: number, y: number) => boolean`
  - `makeFull(): (x: number, y: number) => boolean`
  - `makePerlin(seed: number, frequency: number, octaves: number): (x: number, y: number) => boolean`

## [`common/noise/make-noise-2d.ts`](../../workspaces/world-generation/src/common/noise/make-noise-2d.ts)

- `makeNoise2D(clientSeed: number): (x: number, y: number) => number`: Creates a seeded 2D OpenSimplex noise returning
  values in `-1..1`.

## [`common/noise/make-noise-3d.ts`](../../workspaces/world-generation/src/common/noise/make-noise-3d.ts)

- `makeNoise3D(clientSeed: number): (x: number, y: number, z: number) => number`: Creates a seeded 3D OpenSimplex noise
  returning values in `-1..1`.

## [`common/noise/make-noise-4d.ts`](../../workspaces/world-generation/src/common/noise/make-noise-4d.ts)

- `makeNoise4D(clientSeed: number): (x: number, y: number, z: number, w: number) => number`: Creates a seeded 4D
  OpenSimplex noise returning values in `-1..1`.

## [`common/noise/perlin-noise.ts`](../../workspaces/world-generation/src/common/noise/perlin-noise.ts)

- `type Noise2Fn = (x: number, y: number) => number`: 2D noise function returning values in `-1..1`.
- `type Noise3Fn = (x: number, y: number, z: number) => number`: 3D noise function returning values in `-1..1`.

### `interface PerlinNoiseOptions`

Options of fractal (multi-octave) noise.

- **Properties**: `amplitude: number`, `frequency: number`, `octaves: number`, `persistence: number`

### `class PerlinNoise`

Fractal noise

- **Static**
  - `createDynamicIntProvider2(noise2: Noise2Fn, options: Partial<PerlinNoiseOptions>): (x: number, y: number) => number`
  - `createDynamicProvider2(noise2: Noise2Fn, options: Partial<PerlinNoiseOptions>): (x: number, y: number) => number`
  - `createDynamicIntProvider3(noise3: Noise3Fn, options: Partial<PerlinNoiseOptions>): (x: number, y: number, z: number) => number`
  - `createDynamicProvider3(noise3: Noise3Fn, options: Partial<PerlinNoiseOptions>): (x: number, y: number, z: number) => number`
  - `makeRectangle(width: number, height: number, noise2: Noise2Fn, options: Partial<PerlinNoiseOptions>, offset: { x: number; y: number; }): number[][]`
  - `makeBox(width: number, height: number, depth: number, noise3: Noise3Fn, options: Partial<PerlinNoiseOptions>, offset: { x: number; y: number; z: number; }): number[][][]`

## [`common/point-selector-factory.ts`](../../workspaces/world-generation/src/common/point-selector-factory.ts)

### `class PointSelectorFactory`

Factories of point generators used as seeds of Voronoi diagrams.

- **Static**
  - `generateJitter(size: number, jitterSize: number, seed: number, offset: number): (points: number) => readonly ReadonlySimpleVector2[]`
  - `generateSquare(size: number, offset: number): (points: number) => readonly ReadonlySimpleVector2[]`
  - `generateRandom(size: number, seed: number, offset: number): (points: number) => readonly ReadonlySimpleVector2[]`
  - `generateHexagon(size: number, offset: number): (points: number) => readonly ReadonlySimpleVector2[]`

## [`common/pseudo-random-static-map-generators.ts`](../../workspaces/world-generation/src/common/pseudo-random-static-map-generators.ts)

### `class PerlinStaticMapGenerator extends AbstractStaticMapGenerator<number>`

Creates a map with Perlin noise values between 0 and 1.

- **Constructor**: `constructor(size: ReadonlySimpleVector2, frequency: number, octaves: number, seed: number)`
- **Properties**: `frequency: number`, `octaves: number`, `seed: number`, `provider: (x: number, y: number) => number`
- **Methods**
  - `getTileFor(x: number, y: number): number`

## [`common/single-value-static-map-generator.ts`](../../workspaces/world-generation/src/common/single-value-static-map-generator.ts)

### `class SingleValueStaticMapGenerator<T> extends AbstractStaticMapGenerator<T>`

Map generator returning the same tile everywhere.

- **Constructor**: `constructor(size: ReadonlySimpleVector2, tile: T)`
- **Properties**: `tile: T`
- **Methods**
  - `getTileFor(): T`
  - `generateArrayData(): T[]`
  - `generateMapData(): T[][]`

## [`common/static-map-generator.ts`](../../workspaces/world-generation/src/common/static-map-generator.ts)

### `interface StaticMapGenerator<T>`

Provides a tile for every map position.

- **Methods**
  - `getTileFor(x: number, y: number): T`

### `abstract class AbstractStaticMapGenerator<T> implements StaticMapGenerator<T>`

Generate map data for map with static size

- **Properties**: `mapSize: ReadonlySimpleVector2`
- **Methods**
  - `getTileFor(x: number, y: number): T`
  - `generateArrayData(): T[]`
  - `generateMapData(): T[][]`

## [`common/tiles/tilemap.ts`](../../workspaces/world-generation/src/common/tiles/tilemap.ts)

### `interface TileMapLayerChunk`

Chunk of tile data in a tile map layer (Tiled format).

- **Properties**: `x: number`, `y: number`, `data: readonly number[]`

### `interface TileMapLayer`

Layer of a tile map (Tiled format).

- **Properties**: `name?: string`, `opacity?: number`, `visible?: boolean`, `chunks: readonly TileMapLayerChunk[]`

### `interface TileMap`

Tile map (Tiled JSON format).

- **Properties**: `chunkWidth: number`, `chunkHeight: number`, `tileWidth: number`, `tileHeight: number`,
  `tileSets: readonly TileSet[]`, `layers: readonly TileMapLayer[]`

## [`common/tiles/tileset.ts`](../../workspaces/world-generation/src/common/tiles/tileset.ts)

### `interface TileSetImage`

Image of a tile set (Tiled format).

- **Properties**: `src: string`, `width: number`, `height: number`, `transparentColor?: string`

### `interface TileSet`

Tile set (Tiled JSON format).

- **Properties**: `id: number`, `image: TileSetImage`, `tilesX: number`, `tilesY: number`, `tileWidth: number`,
  `tileHeight: number`, `marginX?: number`, `marginY?: number`, `offsetX?: number`, `offsetY?: number`,
  `tileCount?: number`,
  `tileData: { readonly name?: string; readonly tileX: number; readonly tileY: number; readonly sizeX?: number; readonly sizeY?: number; }[]`

## [`common/voronoi/voronoi-data.ts`](../../workspaces/world-generation/src/common/voronoi/voronoi-data.ts)

### `interface VoronoiData`

Raw Voronoi diagram data (cells and vertices).

- **Properties**: `cells: { v: number[][]; c: number[][]; b: number[]; }`,
  `vertices: { p: ReadonlyPair<number>[]; v: number[][]; c: number[][]; }`

### `class VoronoiDataHolder implements VoronoiData`

Storage of a Voronoi diagram with accessors (see `VoronoiData`).

- **Properties**: `cells: { v: number[][]; c: number[][]; b: number[]; }`,
  `vertices: { p: ReadonlyPair<number>[]; v: number[][]; c: number[][]; }`, `numberOfCells: number`
- **Methods**
  - `forEachCell(callback: (vertices: ReadonlySimpleVector2[], adjacentCellIndices: number[], index: number) => void): void`
  - `getCellVertices(cellIndex: number): ReadonlySimpleVector2[]`
  - `calculateCenterOfCell(cellIndex: number): ReadonlySimpleVector2`
  - `getCellsVertices(): readonly ReadonlySimpleVector2[][]`

## [`common/voronoi/voronoi-texture-data.ts`](../../workspaces/world-generation/src/common/voronoi/voronoi-texture-data.ts)

### `interface VoronoiTextureData`

Per pixel Voronoi texture.

- **Properties**: `maxDist: number`, `numPoints: number`, `size: ReadonlySimpleVector2`,
  `centers: ReadonlySimpleVector2[]`, `points: readonly { readonly dist: number; readonly index: number; }[]`

### `interface VoronoiGrid`

Cell of a Voronoi grid.

- **Properties**: `center: SimpleVector2`, `edges: SimpleVector2[]`, `vertices: SimpleVector2[]`

## [`common/voronoi/voronoi-texture.ts`](../../workspaces/world-generation/src/common/voronoi/voronoi-texture.ts)

- `type VoronoiCenterGenerator = (width: number, height: number, numPoints: number, seed: number) => ReadonlySimpleVector2[]`:
  Places `numPoints` Voronoi centers inside a `width × height` texture.

### `class VoronoiTexture`

Generates seamlessly tileable Voronoi textures.

- **Static**
  - `randomCenters: VoronoiCenterGenerator`
  - `jitteredGridCenters: VoronoiCenterGenerator`
  - `generateVoronoiData(width: number, height: number, numPoints: number, seed: number, centerGenerator: VoronoiCenterGenerator): VoronoiTextureData`
  - `createIndexDataFromVoronoiData(data: VoronoiTextureData): number[][]`
  - `getCellVertices(data: VoronoiTextureData, vertices: [ReadonlySimpleVector2, number[]][]): Map<number, ReadonlySimpleVector2[]>`
  - `determineVerticesFromIndexData(data: number[][]): [ReadonlySimpleVector2, number[]][]`

## [`common/voronoi/voronoi.ts`](../../workspaces/world-generation/src/common/voronoi/voronoi.ts)

### `class Voronoi extends VoronoiDataHolder`

Voronoi diagram built from a Delaunay triangulation.

- **Constructor**:
  `constructor(delaunay: { triangles: Uint32Array; halfedges: Int32Array; } | Delaunator<[number, number]>, points: Pair<number>[], pointsN: number)`
- **Static**
  - `fromDelaunator(data: Delaunator<number[]>): Voronoi`

## [`flow/biome-generators/biome-generator.ts`](../../workspaces/world-generation/src/flow/biome-generators/biome-generator.ts)

- `generateBiomeMapFor<BIOME extends string | number>(chunkX: number, chunkZ: number, generator: BiomeGenerator<BIOME>, chunkSizeX: number, chunkSizeZ: number, defaultBiome: BIOME, result: Grid2ArrayHolder<BIOME>): Grid2Holder<BIOME>`:
  Fills a chunk-sized grid with biomes of the chunk `(chunkX, chunkZ)`.

### `interface BiomeGenerator<Type extends string | number>`

Assigns a biome to every world column.

- **Methods**
  - `getBiomeFor(x: number, z: number): Type`

## [`flow/biome-generators/chunk-random-biome-generator.ts`](../../workspaces/world-generation/src/flow/biome-generators/chunk-random-biome-generator.ts)

### `class ChunkRandomBiomeGenerator<BIOME extends string | number> implements BiomeGenerator<BIOME>`

Assigns a pseudo-random (seeded) biome to every chunk, so all columns of one chunk share a biome.

- **Constructor**: `constructor(seed: number, availableBiomes: readonly BIOME[], chunkSize: number)`
- **Methods**
  - `getBiomeFor(x: number, z: number): BIOME`

## [`flow/biome-generators/constant-biome-generator.ts`](../../workspaces/world-generation/src/flow/biome-generators/constant-biome-generator.ts)

### `class ConstantBiomeGenerator<BIOME extends string | number> implements BiomeGenerator<BIOME>`

Returns the same biome everywhere.

- **Constructor**: `constructor(biome: BIOME)`
- **Methods**
  - `getBiomeFor(_x: number, _z: number): BIOME`

## [`flow/biome-generators/perlin-biome-generator.ts`](../../workspaces/world-generation/src/flow/biome-generators/perlin-biome-generator.ts)

### `interface PerlinBiomeLevel<BIOME>`

Biome band of `PerlinBiomeGenerator`.

- **Properties**: `biome: BIOME`, `endLevel: number`

### `class PerlinBiomeGenerator<BIOME extends string | number> implements BiomeGenerator<BIOME>`

Picks biomes by thresholding a smooth fractal noise

- **Constructor**:
  `constructor(seed: number, data: readonly PerlinBiomeLevel<BIOME>[], frequency: number, octaves: number)`
- **Methods**
  - `getBiomeFor(x: number, z: number): BIOME`

## [`flow/height-generators/biome-min-max-terrain-height-generator.ts`](../../workspaces/world-generation/src/flow/height-generators/biome-min-max-terrain-height-generator.ts)

- `type BiomeMinMaxMap<BIOME extends string | number> = readonly [key in BIOME]: readonly [number, number]`:
  `[min, max]` terrain height of every biome.

### `class BiomeMinMaxTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME>`

Generates heights between per-biome min/max limits.

- **Constructor**:
  `constructor(seed: number, biomeGenerator: BiomeGenerator<BIOME>, minMaxMap: BiomeMinMaxMap<BIOME>, averagingSize: number)`
- **Methods**
  - `getHeightFor(x: number, z: number, _biome?: BIOME): number`
  - `getHeightForChunk(cX: number, cY: number, chunkSize: number): Grid2ArrayHolder<number>`

## [`flow/height-generators/constant-terrain-height-generator.ts`](../../workspaces/world-generation/src/flow/height-generators/constant-terrain-height-generator.ts)

### `class ConstantTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME>`

Flat terrain.

- **Constructor**: `constructor(height: number)`
- **Methods**
  - `getHeightFor(_x: number, _z: number): number`

## [`flow/height-generators/perlin-terrain-height-generator.ts`](../../workspaces/world-generation/src/flow/height-generators/perlin-terrain-height-generator.ts)

### `class PerlinTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME>`

Smooth terrain between `minValue` and `maxValue` driven by a fractal noise.

- **Constructor**: `constructor(seed: number, minValue: number, maxValue: number)`
- **Methods**
  - `getHeightFor(x: number, z: number): number`

## [`flow/height-generators/random-terrain-height-generator.ts`](../../workspaces/world-generation/src/flow/height-generators/random-terrain-height-generator.ts)

### `class RandomTerrainHeightGenerator<BIOME extends string | number> implements TerrainHeightGenerator<BIOME>`

Independent random integer height for every query (white noise).

- **Constructor**: `constructor(seed: number, minValue: number, maxValue: number)`
- **Methods**
  - `getHeightFor(_x: number, _z: number): number`

## [`flow/height-generators/terrain-height-generator.ts`](../../workspaces/world-generation/src/flow/height-generators/terrain-height-generator.ts)

### `interface TerrainHeightGenerator<BIOME extends string | number>`

Returns the terrain height of a column for the given biome.

- **Methods**
  - `getHeightFor(x: number, z: number, biome: BIOME): number`

## [`rendering/canvas/static-map-renderer.ts`](../../workspaces/world-generation/src/rendering/canvas/static-map-renderer.ts)

- `type ColorProvider<T> = (value: T) => Color | undefined`: Maps a tile value to its color; tiles without a color are
  not drawn.
- `type StaticMapRenderMode = "direct" | "small-canvas" | "image-data"`: How `StaticMapRenderer` draws tiles

### `interface StaticMapRendererParams`

Options of `StaticMapRenderer.renderGenerator`.

- **Properties**: `context?: CanvasRenderingContext2D`, `canvas?: HTMLCanvasElement`,
  `canvasSize?: ReadonlySimpleVector2`, `tileSize?: ReadonlySimpleVector2`, `mode?: StaticMapRenderMode`,
  `createCanvas?: () => HTMLCanvasElement`

### `class StaticMapRenderer`

Renders tiles of a static map generator into a canvas.

- **Methods**
  - `renderGenerator(generator: AbstractStaticMapGenerator<T>, colorProvider: ColorProvider<T>, {canvas, context, tileSize, canvasSize, mode, createCanvas}: StaticMapRendererParams): HTMLCanva...`

## [`rendering/canvas/voronoi-canvas-renderer.ts`](../../workspaces/world-generation/src/rendering/canvas/voronoi-canvas-renderer.ts)

### `class VoronoiCanvasRenderer`

Renders a `VoronoiDataHolder` into a canvas context.

- **Constructor**: `constructor(voronoi: VoronoiDataHolder)`
- **Methods**
  - `renderCells(context: CanvasRenderingContext2D, color: string, width: number): void`
  - `renderVertices(context: CanvasRenderingContext2D, radius: number, color: string): void`
  - `renderCellVertices(context: CanvasRenderingContext2D, colorProvider: (cellIndex: number) => string): void`

## [`rendering/canvas/voronoi-data-canvas-renderer.ts`](../../workspaces/world-generation/src/rendering/canvas/voronoi-data-canvas-renderer.ts)

### `class VoronoiDataCanvasRenderer`

Renders `VoronoiTextureData` into RGBA pixels / canvases.

- **Static**
  - `getImageDataFromVoronoiData(voronoiData: VoronoiTextureData, color?: Color): Uint8ClampedArray`
  - `renderInto(context: CanvasRenderingContext2D, voronoiData: VoronoiTextureData, color?: Color): void`
  - `createCanvasFromVoronoiData(voronoiData: VoronoiTextureData, color?: Color, canvas: HTMLCanvasElement): HTMLCanvasElement`

## [`rendering/svg/voronoi-svg-renderer.ts`](../../workspaces/world-generation/src/rendering/svg/voronoi-svg-renderer.ts)

### `class VoronoiSvgRenderer`

Renders a `VoronoiDataHolder` as SVG.

- **Constructor**: `constructor(voronoi: VoronoiDataHolder)`
- **Methods**
  - `renderCells(): SvgElementProxy`

## [`static-world-canvas-renderer.ts`](../../workspaces/world-generation/src/static-world-canvas-renderer.ts)

### `class StaticWorldCanvasRenderer<Cell extends MapHolderCell = MapHolderCell, Biome extends string = string>`

Renders a `StaticWorldHolder` into a canvas.

- **Constructor**: `constructor(world: StaticWorldHolder<Cell, Biome>)`
- **Methods**
  - `renderBiomes(drawer: CanvasDrawer, biomeMap: Map<Biome, string>): void`

## [`static-world-generator.ts`](../../workspaces/world-generation/src/static-world-generator.ts)

### `interface MapAccessorCell`

Minimal cell description

- **Properties**: `index: number`

### `interface MapAccessor<Cell extends MapAccessorCell>`

Read access to cells of a generated map.

- **Methods**
  - `forEachCell(callback: (cell: Cell) => void): void`
  - `forEachAdjacentCells(cellOrIndex: MapAccessorCell | number, callback: (cell: Cell) => void): void`
  - `forEachCellVertices(cellOrIndex: MapAccessorCell | number, callback: (vertex: ReadonlySimpleVector2) => void): void`

### `interface StaticWorldGeneratorOptions<Biome extends string = string>`

Options of `StaticWorldGenerator`.

- **Properties**: `seed?: number`, `width: number`, `jitterSize?: number`, `height: number`,
  `heighMapTileSize?: number`, `heighMapFrequency?: number`, `heighMapOctaves?: number`, `minHeight?: number`,
  `maxHeight?: number`, `biomes: Biome[]`

### `class StaticWorldGenerator<Cell extends MapAccessorCell, Biome extends string = string>`

Generates a static world made of Voronoi cells.

- **Constructor**: `constructor(options: StaticWorldGeneratorOptions<Biome>)`
- **Methods**
  - `generateHolder(biomeIndexProvider?: (cellIndex: number, centerHeight: number) => number): StaticWorldHolder<HolderCell, Biome>`
  - `calculateCellHeight(cellOrIndex: number | Cell): number`
  - `calculateBiomeFor(cellOrIndex: number | Cell): Biome`
  - `calculateBiomeIndexForHeight(height: number): number`

## [`static-world-holder.ts`](../../workspaces/world-generation/src/static-world-holder.ts)

### `interface StaticWorldHolderOptions<Biome extends string = string>`

Options of `StaticWorldHolder`.

- **Properties**: `seed: number`, `width: number`, `height: number`, `biomes: Biome[]`

### `interface MapHolderCell extends MapAccessorCell`

Generated cell

- **Properties**: `biomeIndex: number`, `centerHeight: number`

### `class StaticWorldHolder<Cell extends MapHolderCell = MapHolderCell, Biome extends string = string>`

Result of `StaticWorldGenerator`

- **Constructor**:
  `constructor(cells: readonly Cell[], voronoi: VoronoiDataHolder, options: StaticWorldHolderOptions<Biome>)`
- **Properties**: `voronoi: VoronoiDataHolder`, `cellCount: number`
- **Methods**
  - `getHeightOf(cellOrIndex: number | Cell): number`
  - `getBiomeFor(cellOrIndex: number | Cell): Biome`
