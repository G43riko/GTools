/** 3D size. */
export interface Size3D {
    /** Width (size along x). */
    width: number;
    /** Height (size along y). */
    height: number;
    /** Depth (size along z). */
    depth: number;
}

/** Read only {@link Size3D}. */
export type ReadonlySize3D = Readonly<Size3D>;
