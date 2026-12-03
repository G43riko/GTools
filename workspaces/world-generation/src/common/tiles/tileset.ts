/** Image of a tile set (Tiled format). */
export interface TileSetImage {
    /** Src. */
    readonly src: string;
    /** Width (size along x). */
    readonly width: number;
    /** Height (size along y). */
    readonly height: number;
    /** Transparent color. */
    readonly transparentColor?: string;
}

/** Tile set (Tiled JSON format). */
export interface TileSet {
    /** Unique identifier. */
    readonly id: number;
    /** Image. */
    readonly image: TileSetImage;
    /** Tiles x. */
    readonly tilesX: number;
    /** Tiles y. */
    readonly tilesY: number;
    /** Tile width. */
    readonly tileWidth: number;
    /** Tile height. */
    readonly tileHeight: number;
    /** Margin x. */
    readonly marginX?: number;
    /** Margin y. */
    readonly marginY?: number;
    /** Offset x. */
    readonly offsetX?: number;
    /** Offset y. */
    readonly offsetY?: number;
    /**
     * if is omitted, value `tilesX * tilesY - tileData.map(({sizeX, sizeY}) => (sizeX ?? 1) * (sizeY ?? 1))` will be used
     */
    readonly tileCount?: number;

    /**
     * All sizes bigger than 1 tile must be saved here
     */
    readonly tileData: {
        readonly name?: string;
        readonly tileX: number;
        readonly tileY: number;
        /**
         * If is ommitted, value 1 will be used
         */
        readonly sizeX?: number;
        /**
         * If is ommitted, value 1 will be used
         */
        readonly sizeY?: number;
    }[];
}
