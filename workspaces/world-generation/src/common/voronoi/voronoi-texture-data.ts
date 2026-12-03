import type { ReadonlySimpleVector2, SimpleVector2 } from "@g43/types";

/** Per pixel Voronoi texture. */
export interface VoronoiTextureData {
    /** Max dist. */
    readonly maxDist: number;
    /** Num points. */
    readonly numPoints: number;
    /** Size. */
    readonly size: ReadonlySimpleVector2;
    /** Centers. */
    readonly centers: ReadonlySimpleVector2[];
    /** Vertices. */
    readonly points: readonly {
        readonly dist: number;
        readonly index: number;
    }[];
}

/** Cell of a Voronoi grid. */
export interface VoronoiGrid {
    /** Center point. */
    center: SimpleVector2;
    /** Edges. */
    edges: SimpleVector2[]; // Midpoints of edges
    /** Vertices. */
    vertices: SimpleVector2[]; // Corner points
}
