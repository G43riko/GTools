/** Discriminator values of drawing objects. */
export const DrawingObjectType = {
    RECTANGLE: "RECTANGLE",
    TEXT: "TEXT",
    ARC: "ARC",
    CIRCLE: "CIRCLE",
    ELLIPSE: "ELLIPSE",
    POLYLINE: "POLYLINE",
    POLYGON: "POLYGON",
    PATH: "PATH",
};
/** Discriminator values of drawing objects. */
export type DrawingObjectType = (typeof DrawingObjectType)[keyof typeof DrawingObjectType];
