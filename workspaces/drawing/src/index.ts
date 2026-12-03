/**
 * Renderer independent descriptions of drawable objects (shapes, texts, gradients) and their style interfaces.
 *
 * The objects are plain data, so they can be rendered by any backend (`@g43/canvas`, `@g43/svg`, ...).
 *
 * @module
 */
export * from "./drawing-object-type.ts";
export * from "./drawing-object.ts";

export * from "./gradiants/gradient.ts";
export * from "./gradiants/linear-gradient.ts";
export * from "./gradiants/radial-gradient.ts";

export * from "./shapes/advanced-polygon-2d.ts";
export * from "./shapes/circle.ts";
export * from "./shapes/drawer-polyline.ts";
export * from "./shapes/ellipse.ts";
export * from "./shapes/polygon-2d-factory.ts";
export * from "./shapes/polygon-2d.ts";
export * from "./shapes/rectangle.ts";
export * from "./shapes/text.ts";

export * from "./interfaces/fillable.ts";
export * from "./interfaces/pointable.ts";
export * from "./interfaces/positionable.ts";
export * from "./interfaces/shadowable.ts";
export * from "./interfaces/sizeAble.ts";
export * from "./interfaces/strokeable.ts";
