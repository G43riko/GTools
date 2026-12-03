import type { TileSet } from "./tileset.ts";

/** Chunk of tile data in a tile map layer (Tiled format). */
export interface TileMapLayerChunk {
    /** X coordinate. */
    readonly x: number;
    /** Y coordinate. */
    readonly y: number;
    /**
     * Size is {@link TileMap.chunkWidth} * {@link TileMap.chunkHeight}
     */
    readonly data: readonly number[];
}

/** Layer of a tile map (Tiled format). */
export interface TileMapLayer {
    /** Name. */
    readonly name?: string;
    /** Opacity. */
    readonly opacity?: number;
    /** Visible. */
    readonly visible?: boolean;
    /** Tile chunks of the layer. */
    readonly chunks: readonly TileMapLayerChunk[];
}

/** Tile map (Tiled JSON format). */
export interface TileMap {
    /** Chunk width. */
    readonly chunkWidth: number;
    /** Chunk height. */
    readonly chunkHeight: number;
    /** Tile width. */
    readonly tileWidth: number;
    /** Tile height. */
    readonly tileHeight: number;
    /** Tile sets. */
    readonly tileSets: readonly TileSet[];
    /** Layers of the map. */
    readonly layers: readonly TileMapLayer[];
}
