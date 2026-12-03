/** Kind of pointer device. */
export const PointerType = {
    TOUCH: "TOUCH",
    MOUSE: "MOUSE",
    PEN: "PEN",
    UNKNOWN: "UNKNOWN",
};
/** Kind of pointer device. */
export type PointerType = (typeof PointerType)[keyof typeof PointerType];
