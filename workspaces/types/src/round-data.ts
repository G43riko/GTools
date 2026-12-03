/** Corner radius: one value for all corners, per corner object or `[tr, br, bl, tl]`. */
export type RoundData =
    | number
    | { tr?: number; tl?: number; br?: number; bl?: number }
    | [tr: number, br: number, bl: number, tl: number];
