/** Geographic coordinate. */
export interface SimpleLatLong {
    /**
     * Value between -90 and 90
     */
    lat: number;
    /**
     * value between -180 and 180
     */
    long: number;
}
/** Read only {@link SimpleLatLong}. */
export type ReadonlySimpleLatLong = Readonly<SimpleLatLong>;
/** `[latitude, longitude]` tuple. */
export type LatLongTuple = [lat: number, lng: number];
/** Read only {@link LatLongTuple}. */
export type ReadonlyLatLongTuple = readonly [lat: number, lng: number];

/** `[latitude, longitude, altitude]` tuple. */
export type LatLongAltTuple = [lat: number, lng: number, alt: number];
/** Read only {@link LatLongAltTuple}. */
export type ReadonlyLatLongAltTuple = readonly [lat: number, lng: number, alt: number];
