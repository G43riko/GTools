# `@g43/types` API index

> Snapshot of every public export, generated from `deno doc workspaces/types/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/types/AGENTS.md`](../../workspaces/types/AGENTS.md).

## [`all-keys.ts`](../../workspaces/types/src/all-keys.ts)

- `type AllKeys<T> = T extends object ? [K in keyof T]: K | (T[K] extends object ? AllKeys<T[K]> : never)[keyof T] : never`:
  Recursively retrieves all keys (including nested keys) from a given object type `T`.

## [`get-type.ts`](../../workspaces/types/src/get-type.ts)

- ``type GetType<T, K> = K extends keyof T ? T[K] : K extends `${infer First}.${infer Rest}` ? GetType<GetType<T, First>, Rest> : never``:
  A utility type that retrieves the type of a deeply nested property from an object type `T` given a key `K`.

## [`horizontal-align.ts`](../../workspaces/types/src/horizontal-align.ts)

- `type HorizontalAlign = "left" | "center" | "right"`: Horizontal alignment.

## [`min-max-2d.ts`](../../workspaces/types/src/min-max-2d.ts)

- `type ReadonlyMinMaxFlat2D = Readonly<MinMaxFlat2D>`: Read only `MinMaxFlat2D`.

### `interface MinMaxFlat2D`

2D bounding box given by flat coordinates.

- **Properties**: `minX: number`, `minY: number`, `maxX: number`, `maxY: number`

### `interface MinMax2D`

2D bounding box given by its minimal and maximal corner.

- **Properties**: `min: SimpleVector2`, `max: SimpleVector2`

### `interface ReadonlyMinMax2D`

Read only `MinMax2D`.

- **Properties**: `min: ReadonlySimpleVector2`, `max: ReadonlySimpleVector2`

## [`min-max-3d.ts`](../../workspaces/types/src/min-max-3d.ts)

- `type ReadonlyMinMaxFlat3D = Readonly<MinMaxFlat3D>`: A readonly version of MinMaxFlat3D.

### `interface MinMaxFlat3D`

Represents a 3D bounding box using individual min/max coordinates.

- **Properties**: `minX: number`, `minY: number`, `minZ: number`, `maxX: number`, `maxY: number`, `maxZ: number`

### `interface MinMax3D`

Represents a 3D bounding box using min/max vectors.

- **Properties**: `min: SimpleVector3`, `max: SimpleVector3`

### `interface ReadonlyMinMax3D`

A readonly version of MinMax3D.

- **Properties**: `min: ReadonlySimpleVector3`, `max: ReadonlySimpleVector3`

## [`object-key-paths.ts`](../../workspaces/types/src/object-key-paths.ts)

- ``type GenNode<K extends string | number, IsRoot extends boolean> = IsRoot extends true ? `${K}` : `.${K}` | (K extends number ? `[${K}]` | `.[${K}]` : never)``:
  Helper of the key path types
- ``type ObjectKeyPaths<T extends object, IsRoot extends boolean = true, K extends keyof T = keyof T> = K extends string | number ? GenNode<K, IsRoot> | (T[K] extends object ? `${GenNode<K, IsRoot>}${ObjectKeyPaths<T[K], false>}` : never) : never``:
  Represents the recursive key paths of an object type `T`.

## [`pair.ts`](../../workspaces/types/src/pair.ts)

- `type Pair<T> = [T, T]`: Tuple of two values of the same type.
- `type ReadonlyPair<T> = readonly [T, T]`: Read only `Pair`.

## [`partially.ts`](../../workspaces/types/src/partially.ts)

- `type PartiallyOptional<T, U extends keyof T> = Partial<Pick<T, U>> & Required<Omit<T, U>>`: Makes only specific
  properties of a type optional while keeping others required.
- `type PartiallyRequired<T, U extends keyof T> = Partial<Omit<T, U>> & Required<Pick<T, U>>`: Makes only specific
  properties of a type required while keeping others optional.

## [`pos-size-2d.ts`](../../workspaces/types/src/pos-size-2d.ts)

### `interface PosSize2D`

2D box given by position and size.

- **Properties**: `position: SimpleVector2`, `size: SimpleVector2`

### `interface ReadonlyPosSize2D`

Read only `PosSize2D`.

- **Properties**: `position: ReadonlySimpleVector2`, `size: ReadonlySimpleVector2`

## [`pos-size-3d.ts`](../../workspaces/types/src/pos-size-3d.ts)

### `interface PosSize3D`

3D box given by position and size.

- **Properties**: `position: SimpleVector3`, `size: SimpleVector3`

### `interface ReadonlyPosSize3D`

Read only `PosSize3D`.

- **Properties**: `position: ReadonlySimpleVector3`, `size: ReadonlySimpleVector3`

## [`round-data.ts`](../../workspaces/types/src/round-data.ts)

- `type RoundData = number | { tr?: number; tl?: number; br?: number; bl?: number; } | [number, number, number, number]`:
  Corner radius

## [`shadow-options.ts`](../../workspaces/types/src/shadow-options.ts)

### `interface ShadowOptions`

Shadow settings.

- **Properties**: `x: number`, `y: number`, `color: string`, `blur: number`

## [`simple-lat-long.ts`](../../workspaces/types/src/simple-lat-long.ts)

- `type ReadonlySimpleLatLong = Readonly<SimpleLatLong>`: Read only `SimpleLatLong`.
- `type LatLongTuple = [number, number]`: `[latitude, longitude]` tuple.
- `type ReadonlyLatLongTuple = readonly [number, number]`: Read only `LatLongTuple`.
- `type LatLongAltTuple = [number, number, number]`: `[latitude, longitude, altitude]` tuple.
- `type ReadonlyLatLongAltTuple = readonly [number, number, number]`: Read only `LatLongAltTuple`.

### `interface SimpleLatLong`

Geographic coordinate.

- **Properties**: `lat: number`, `long: number`

## [`simple-vector-xz.ts`](../../workspaces/types/src/simple-vector-xz.ts)

- `type ReadonlySimpleVectorXZ = Readonly<SimpleVectorXZ>`: Read only `SimpleVectorXZ`.

### `interface SimpleVectorXZ`

Horizontal vector (`x` and `z`).

- **Properties**: `x: number`, `z: number`

## [`simple-vector2.ts`](../../workspaces/types/src/simple-vector2.ts)

- `type ReadonlySimpleVector2 = Readonly<SimpleVector2>`: A readonly version of SimpleVector2.

### `interface SimpleVector2`

Represents a simple 2D vector with x and y coordinates.

- **Properties**: `x: number`, `y: number`

## [`simple-vector3.ts`](../../workspaces/types/src/simple-vector3.ts)

- `type ReadonlySimpleVector3 = Readonly<SimpleVector3>`: Read only `SimpleVector3`.

### `interface SimpleVector3`

Plain 3D vector.

- **Properties**: `x: number`, `y: number`, `z: number`

## [`simple-vector4.ts`](../../workspaces/types/src/simple-vector4.ts)

- `type ReadonlySimpleVector4 = Readonly<SimpleVector4>`: Read only `SimpleVector4`.

### `interface SimpleVector4`

Plain 4D vector.

- **Properties**: `x: number`, `y: number`, `z: number`, `w: number`

## [`size-2d.ts`](../../workspaces/types/src/size-2d.ts)

- `type ReadonlySize2D = Readonly<Size2D>`: Read only `Size2D`.

### `interface Size2D`

2D size.

- **Properties**: `width: number`, `height: number`

## [`size-3d.ts`](../../workspaces/types/src/size-3d.ts)

- `type ReadonlySize3D = Readonly<Size3D>`: Read only `Size3D`.

### `interface Size3D`

3D size.

- **Properties**: `width: number`, `height: number`, `depth: number`

## [`text-options.interface.ts`](../../workspaces/types/src/text-options.interface.ts)

### `interface TextOptionsInterface`

Text rendering options.

- **Properties**: `fontSize: number`, `font: string`, `fontColor: string`, `rotation?: number`,
  `verticalAlign: VerticalAlign`, `horizontalAlign: HorizontalAlign`

## [`trinity.ts`](../../workspaces/types/src/trinity.ts)

- `type Trinity<T> = [T, T, T]`: Tuple of three values of the same type.
- `type ReadonlyTrinity<T> = readonly [T, T, T]`: Read only `Trinity`.

## [`type.ts`](../../workspaces/types/src/type.ts)

- `type Type<T>`: Constructor of `T`.

## [`value-of.ts`](../../workspaces/types/src/value-of.ts)

- `type ValueOf<T> = T[keyof T]`: Union of the value types of `T`.

## [`vertical-align.ts`](../../workspaces/types/src/vertical-align.ts)

- `type VerticalAlign = "top" | "center" | "bottom"`: Vertical alignment.

## [`xywh.ts`](../../workspaces/types/src/xywh.ts)

### `interface XYWH extends SimpleVector2`

Rectangle given by `x`, `y`, `w` and `h`.

- **Properties**: `w: number`, `h: number`

### `interface ReadonlyXYWH extends ReadonlySimpleVector2`

Read only `XYWH`.

- **Properties**: `w: number`, `h: number`

## [`xyzwhd.ts`](../../workspaces/types/src/xyzwhd.ts)

### `interface XYZWHD extends SimpleVector3`

Box given by `x`, `y`, `z`, `w`, `h` and `d`.

- **Properties**: `w: number`, `h: number`, `d: number`

### `interface ReadonlyXYZWHD extends ReadonlySimpleVector3`

Read only `XYZWHD`.

- **Properties**: `w: number`, `h: number`, `d: number`
