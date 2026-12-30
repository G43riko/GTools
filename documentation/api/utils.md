# `@g43/utils` API index

> Snapshot of every public export, generated from `deno doc workspaces/utils/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/utils/AGENTS.md`](../../workspaces/utils/AGENTS.md).

## [`array-utils.ts`](../../workspaces/utils/src/array-utils.ts)

- `min(array: readonly number[]): number` (**deprecated**): Function return minimal value from numeric array
- `pairwiseArray<T>(arr: ArrayLike<T>): [T, T][]`: Creates an array of pairs from an array-like object
- `chunk<T>(array: readonly T[], size: number): T[][]`: Creates an array of elements split into groups the length of
  size.
- `unique<T>(array: readonly T[]): T[]`: Creates a duplicate-free version of an array, using strict equality for
  comparisons.
- `groupBy<Value, Key extends string | number | symbol>(array: readonly Value[], iteratee: (value: Value) => Key): Record<Key, Value[]>`:
  Creates an object composed of keys generated from the results of running each element of collection through iteratee.
- `partition<T>(array: readonly T[], predicate: (value: T) => boolean): readonly [T[], T[]]`: Creates a new array with
  all elements that pass the test implemented by the provided function.
- `shuffle<T>(array: readonly T[]): T[]`: Creates a new array with the elements in random order.

## [`color-utils.ts`](../../workspaces/utils/src/color-utils.ts)

- `lerpColor(fromColor: readonly [number, number, number, number], toColor: readonly [number, number, number, number], progress: number): [number, number, number, number]`:
  Linearly interpolates between two RGBA colors.
- `lerpHexColor(a: string, b: string, amount: number): string`: Linearly interpolates between two hexadecimal color
  strings.
- `hex2rgb(color: string, validate?: false): ReadonlyTrinity<number>` (+1 overload): Converts a hex color (`#RRGGBB` or
  `RRGGBB`) into an RGB tuple.
- `shadeHexColor(color: string, percent: number): string`: Lightens (positive `percent`) or darkens (negative `percent`)
  a hex color.
- `` rgb2hex(R: number, G: number, B: number, validate?: false): `#${string}` `` (+1 overload): Converts RGB channels
  into an uppercase hex color.
- `` rgba2hex(R: number, G: number, B: number, A: number, validate?: false): `#${string}` `` (+1 overload): Converts
  RGBA channels into an uppercase 8-digit hex color.
- `` rgbaArray2hex(rgba: readonly [number, number, number, number], validate?: false): `#${string}` `` (+1 overload):
  Tuple variant of `rgba2hex`.
- `int2hex(val: number, validate?: false): string` (+1 overload): Converts an integer color (`0xRRGGBB`) into an
  uppercase hex string.
- `int2rgb(val: number, validate?: false): ReadonlyTrinity<number>` (+1 overload): Converts an integer color
  (`0xRRGGBB`) into an RGB tuple.
- `hex2int(val: string, validate?: false): number` (+1 overload): Converts a hex color into an integer color.
- `rgb2int(R: number, G: number, B: number, validate?: false): number` (+1 overload): Packs RGB channels into an integer
  color (`0xRRGGBB`).
- `rgb2hsl(r: number, g: number, b: number): ReadonlyTrinity<number>`: Converts RGB channels into HSL.
- `getAverageColorFromArrayData(data: ArrayLike<number>, colors: number): [number, number, number, number]`: Computes
  the average color of interleaved pixel data (e.g. `ImageData.data`).
- `hsl2rgb(h: number, s: number, l: number): ReadonlyTrinity<number>`: Converts HSL into RGB channels.
- `hue2rgb(v1: number, v2: number, vH: number): number`: Helper of `hsl2rgb` converting a hue offset into a single
  channel value.

## [`direction-utils.ts`](../../workspaces/utils/src/direction-utils.ts)

- `getOppositeDirection6(direction: Direction6): Direction6`: Returns the opposite direction for a given Direction6
  enumerated value.
- `getOppositeDirection4(direction: Direction4): Direction4`: Returns the opposite direction of the given cardinal
  direction.
- `getAdjacentPositionByData(x: number, y: number, z: number, direction: Direction7, offset: number): ReadonlySimpleVector3`:
  Calculates the adjacent position in a 3D space based on a given direction and offset.
- `getAdjacentPositionBy(position: ReadonlySimpleVector3, direction: Direction7, offset: number): ReadonlySimpleVector3`:
  Calculates the adjacent position in a specified direction and offset from a given position.
- `direction4ToVector2(direction: Direction4): Vector2`: Converts a 4-directional input into a 2D vector representation.
- `Vector3ToDirection7(vec: ReadonlySimpleVector3): Direction7`: Converts a 3D vector into a corresponding direction in
  the Direction7 enum.
- `vector2ToDirection4(vec: ReadonlySimpleVector2): Direction4`: Converts a given 2D vector into the closest
  corresponding direction from a set of predefined directions.

## [`distance-utils.ts`](../../workspaces/utils/src/distance-utils.ts)

- `toMeters(value: number, unit: DistanceUnit): number`: Converts a numeric distance from the specified unit to meters.
- `convertDistance(value: number | undefined, from: DistanceUnit, to: DistanceUnit): number`: Converts a distance
  between two units.

## [`duration-utils.ts`](../../workspaces/utils/src/duration-utils.ts)

- `convertDuration(value: number | undefined, from: DurationUnit, to: DurationUnit): number`: Converts a duration
  between two units.

## [`filter-utils.ts`](../../workspaces/utils/src/filter-utils.ts)

- `const MatchCharacter: { EVERY: string; NONE: string; SOME: string; }`: Prefix characters of array matching modes.
- `type MatchCharacter = (typeof MatchCharacter)[keyof typeof MatchCharacter]`: Prefix of an operator describing how
  array (`.*.`) values are matched.
- `createFilter<ITEM, CUSTOM_FILTERS extends Record<string, (item: ITEM) => boolean>, CUSTOM_FILTER_VALUE_MAPPERS extends Record<string, (key: string) => unknown>>(search?: string, customFilters: CUSTOM_FILTERS, customFilterValueMappers: CUSTOM_FILTER_VALUE_MA...`:
  Compiles a search string into a predicate.
- `filterItemsString<ITEM, CUSTOM_FILTERS extends Record<string, (item: ITEM) => boolean>, CUSTOM_FILTER_VALUE_MAPPERS extends Record<string, (key: string) => unknown>>(items: readonly ITEM[], search?: string, customFilters: CUSTOM_FILTERS, customFilterValueMa...`:
  Filters items by a search string.

## [`format-utils.ts`](../../workspaces/utils/src/format-utils.ts)

- `formatElapsed(ms: number): string`: Formats an elapsed time duration given in milliseconds into a human-readable
  string.
- `formatElapsedNew(ms: number, options?: FormatElapsedOptions): string`: Formats a duration (in milliseconds) into a
  human-readable string.
- `formatBytes(bytes: number, decimalsOrOptions?: number | { readonly decimals?: number; readonly long?: boolean; }): string`:
  Converts a byte size into a human-readable string with appropriate units.
- `formatDateAgo(input: number | string | Date): string`: Returns a human-readable relative time string for the given
  date or timestamp.
- `formatRelative(iso: string | number | Date | null | undefined, options: { now?: number; justNowThresholdMs?: number; suffixPast?: string; prefixFuture?: string; short?: boolean; }): string`:
  Formats a date/time value into a human-readable relative string (e.g. "2h ago", "in 5m").
- `formatJson(value: unknown): string`: Pretty-prints JSON with 2-space indentation.

### `interface FormatElapsedOptions`

Options for `formatElapsedNew`.

- **Properties**: `msDecimals?: number`, `maxUnits?: number`, `includeZero?: boolean`, `trim?: boolean`

## [`geo-utils.ts`](../../workspaces/utils/src/geo-utils.ts)

- `calcCrow(lat1: number, lon1: number, lat2: number, lon2: number): number`: Calculates the great-circle distance ("as
  the crow flies") between two points on the Earth's surface given their latitude and longitude, using the haversine
  formula.

## [`image-utils.ts`](../../workspaces/utils/src/image-utils.ts)

- `pixelizeImage(image: HTMLImageElement, pixelSize: number, canvas: HTMLCanvasElement): HTMLImageElement`: Pixelizes an
  image
- `canvasToImage(canvas: HTMLCanvasElement, format: string): HTMLImageElement`: Converts a canvas element to an image
  element.
- `getAverageColorFromImage(image: HTMLImageElement): [number, number, number, number]`: Averages all pixels of an
  image.
- `imageAsPromise(src: string): Promise<HTMLImageElement>`: Loads an image from the given source and resolves with the
  HTMLImageElement once loaded.
- `serializeImage(image: HTMLImageElement): string`: Encodes an image as a PNG data URL.
- `loadImage(src: string): HTMLImageElement`: Loads an image from the specified source URL and returns it as an
  HTMLImageElement.
- `loadImageAnd(src: string, transform: (image: HTMLImageElement) => HTMLImageElement): HTMLImageElement`: Loads an
  image from the specified source and applies a transformation to it.
- `imageToContext(image: HTMLImageElement, params: { readonly rotate?: number; }): CanvasRenderingContext2D`: Draws an
  image (optionally rotated around its center) on a new canvas.
- `imageToCanvas(image: HTMLImageElement, params: { readonly rotate?: number; }): HTMLCanvasElement`: Converts an
  HTMLImageElement to an HTMLCanvasElement with optional transformations.

## [`input-utils.ts`](../../workspaces/utils/src/input-utils.ts)

- `type PointerInputEvent = TouchEvent | PointerEvent | MouseEvent`: Events carrying pressed buttons.
- `extractKeyFromEvent(event: any): Keys`: Returns the key of a keyboard event.
- `compareEventKey(event: KeyboardEvent, ...keys: Keys[]): boolean`: Whether the event key is one of `keys`.
- `isTouchEvent(event: Event): event is TouchEvent`: Type guard for touch events (safe where `TouchEvent` is not
  defined).
- `isPointerEvent(event: Event): event is PointerEvent`: Type guard for pointer events (safe where `PointerEvent` is not
  defined).
- `compareEventButton(event: PointerInputEvent, ...buttons: Button[]): boolean`: Whether the event button is one of
  `buttons`.
- `const NativePointerButton: { NoButton; Left: number; Middle: number; Right: number; Unknown: number; }`:
  `MouseEvent.button` values.
- `type NativePointerButton = (typeof NativePointerButton)[keyof typeof NativePointerButton]`: `MouseEvent.button`
  values.
- `simplifyKey(key: Keys): string`: Short, human readable name of a key (`KeyA` → `A`, `Digit1` → `1`, `ControlLeft` →
  `CTRL`).
- `extractButtonFromEvent(event: PointerInputEvent): Button` (+1 overload): Returns the pressed button of a pointer,
  mouse or touch event.
- `extractPointerTypeFromPointerEvent(event: PointerEvent): PointerType`: Maps `PointerEvent.pointerType` to
  `PointerType`.

## [`iterator-utils.ts`](../../workspaces/utils/src/iterator-utils.ts)

### `class IteratorUtils`

Collection of static grid iteration helpers.

- **Static**
  - `iterateGrid(startA: number, startB: number, endA: number, endB: number, callback: (a: number, b: number) => void): void`
  - `iterateXY(x: number, y: number, callback: (x: number, y: number, index: number) => void): void`
  - `iterateXYZ(x: number, y: number, z: number, callback: (x: number, y: number, z: number, index: number) => void): void`
  - `iterateXYZW(x: number, y: number, z: number, w: number, callback: (x: number, y: number, z: number, w: number, index: number) => void): void`
  - `iterateAroundCircle(steps: number, callback: (angleInRadians: number) => void): void`
  - `iterateAround2D(centerX: number, centerY: number, radius: number, squared: boolean, callback: (x: number, y: number) => unknown): void`
  - `iterateAround(x: number, z: number, distance: number, callback: (x: number, z: number) => unknown, finishOnFalse: boolean): boolean`

## [`math-utils.ts`](../../workspaces/utils/src/math-utils.ts)

- `roundToDecimals(num: number, decimals: number, type: "floor" | "ceil" | "round"): string`: Rounds a number to the
  given number of decimal places and returns it as a fixed-point string.
- `hash2Numbers(x: number, y: number): number`: Creates a unique non-negative number for a pair of integers using
  zig-zag encoding followed by the Cantor pairing function.
- `hash3Numbers(x: number, y: number, z: number): number`: Creates a unique non-negative number for a triple of integers
  by applying the Cantor pairing function twice (see `hash2Numbers`).
- `clamp(value: number, min: number, max: number): number`: Constrains a value to be within a specified range.
- `binomialCoefficient(n: number, k: number): number`: Computes the binomial coefficient "n choose k".
- `lerp(a: number, b: number, t: number): number`: Linearly interpolates between two values.
- `nextHighestPowerOfTwo(x: number): number`: Returns the smallest power of two that is greater than or equal to `x`.
- `ensurePowerOfTwo(x: number): number`: Returns `x` when it is already a power of two, otherwise the next higher power
  of two.
- `log2i(value: number): number`: Integer (floored) base-2 logarithm.
- `average(args: readonly number[]): number`: Computes the arithmetic mean of the given numbers.
- `nearestPowerOf2(n: number): number`: Returns the power of two closest to `n` (rounded in logarithmic space).
- `isPowerOf2(value: number): boolean`: Checks whether an integer is a power of two.
- `toDegrees(radians: number): number`: Converts radians to degrees.
- `toRadians(degrees: number): number`: Converts degrees to radians.
- `modPos(value: number, mod: number): number`: Modulo operation that always returns a non-negative result for a
  positive `mod`.

## [`misc/sort/insertion-sort.ts`](../../workspaces/utils/src/misc/sort/insertion-sort.ts)

- `insertionSortRange<T>(list: T[], from: number, to: number, comparator: (a: T, b: T) => number): void`: Sorts
  `list[from..to]` (inclusive) in place using insertion sort.
- `insertionSort<T>(list: readonly T[], comparator: (a: T, b: T) => number): T[]`: Sorts an array using insertion sort.

## [`misc/sort/merge-sort.ts`](../../workspaces/utils/src/misc/sort/merge-sort.ts)

- `mergeSort<T>(arr: readonly T[], comparator: (a: T, b: T) => number): T[]`: Sorts an array using a top-down merge
  sort.

## [`misc/sort/quick-sort.ts`](../../workspaces/utils/src/misc/sort/quick-sort.ts)

- `quickSort<T>(arr: readonly T[], comparator: (a: T, b: T) => number): T[]`: Sorts an array using quicksort (Hoare
  partitioning with a middle pivot).

## [`net-utils.ts`](../../workspaces/utils/src/net-utils.ts)

- `async function ping(url: string, {silent, errorLogger, methods, timeout, headers}: PingParams): Promise<PingResult>`:
  Measures the response time of a URL.

### `interface PingResult`

Result of `ping`.

- **Properties**: `status: boolean`, `date: string`, `error?: string`, `duration: number`

### `interface PingParams`

Options of `ping`.

- **Properties**: `timeout?: number`, `methods?: readonly ("GET" | "POST" | "HEAD" | "OPTIONS")[]`, `silent?: boolean`,
  `errorLogger?: (...params: unknown[]) => void`, `headers?: HeadersInit`

## [`object-utils.ts`](../../workspaces/utils/src/object-utils.ts)

- `getOrSetProperty<S, T extends keyof S>(obj: S, index: T, value: S[T]): S[T]`: Returns `obj[index]` when it is
  defined, otherwise stores `value` under `index` and returns it.
- `getNestedPropertyArray(object: any, propertyPath: string | string[], separator: string): any`: Reads a nested
  property, supporting `*` wildcards that map over arrays.
- `getNestedProperty(object: any, propertyPath: string | string[], separator: string): any`: Reads a nested property.
- `setNestedProperty<T, A extends keyof T, B extends keyof T[A]>(item: T, key: [A, B], value: T[A][B]): boolean` (+1
  overload): Sets a nested property, creating missing intermediate objects.
- `isPlain<T extends Record<string, unknown>>(object: T): boolean`: Checks whether an object is "plain", i.e. none of
  its own properties is an object (or `null`).
- `makeFlat<T, R = any>(list: readonly T[], propertyPath: string, separator: string, skipUndefined: boolean): R[]`: Maps
  a list of objects to the values of one (nested) property.

## [`origin-utils.ts`](../../workspaces/utils/src/origin-utils.ts)

- `originToAnchor(origin: Origin): ReadonlySimpleVector2`: Relative anchor (`0..1` per axis) of an origin.
- `getOriginMultiplierX(origin: Origin): 0 | 0.5 | 1`: Relative horizontal anchor (`0`, `0.5` or `1`) of an origin.
- `getOriginMultiplierY(origin: Origin): 0 | 0.5 | 1`: Relative vertical anchor (`0`, `0.5` or `1`) of an origin.

## [`parser-utils.ts`](../../workspaces/utils/src/parser-utils.ts)

- `parseBooleanValue(stringValue: unknown): boolean`: Parses `true`/`false`, `yes`/`no`, `1`/`0` and similar values.
- `parseDuration(input: string | number, outputUnit): number`: Parses a duration like `1h 30m` or `1.5h` (numbers are
  milliseconds) into `outputUnit`.
- `parseSize(input: string): number`: Parses a size like `10 KB` or `2MB` into bytes.

## [`random-utils.ts`](../../workspaces/utils/src/random-utils.ts)

- `randomFloatBetween(min: number, max: number): number`: Returns a random float in `[min, max)`.
- `randomAngleInRadians(): number`: Returns a random angle in radians in `[0, 2π)`.
- `randomChance(probability: 1): true` (+2 overloads): Returns `true` with the given probability.
- `randomAngleInDegrees(): number`: Returns a random integer angle in degrees in `[0, 360)`.
- `randomInt(): number`: Returns a random non-negative integer below `Number.MAX_SAFE_INTEGER`.
- `randomIntBetween(min: number, max: number): number`: Returns a uniformly distributed random integer in `[min, max]`
  (both inclusive).
- `randomBoolean(): boolean`: Returns `true` or `false` with the same probability.
- `randomItem<T>(...items: T[]): T`: Returns a random item of the arguments.

### `class SeededRandom`

Deterministic pseudo random generator (xorshift32), inspired by Prando
(https://github.com/zeh/prando/blob/main/src/Prando.ts).

- **Constructor**: `constructor(seed: number | string)`
- **Methods**
  - `nextUint32(): number`
  - `next(min: number, max: number): number`
  - `nextInt(min: number, max: number): number`
  - `nextBoolean(probability: number): boolean`
  - `nextItem(items: readonly T[]): T | undefined`
  - `shuffle(items: T[]): T[]`
  - `skip(iterations: number): void`
  - `reset(): void`

## [`string-utils/index.ts`](../../workspaces/utils/src/string-utils/index.ts)

- `truncate(str: string | undefined, maxLength: number): string`: Truncates a string to a maximum length and adds
  ellipsis ("...") if it exceeds that length.
- `hamming(hash1: string, hash2: string): number`: Calculates the Hamming distance between two strings of equal length.
- `fuzzySearch(pattern: string, str: string): boolean`: Performs a case-insensitive fuzzy search to check if `pattern`
  exists as a subsequence within `str`.
- `fuzzySearchCaseSensitive(pattern: string, str: string): boolean`: Performs a case-sensitive fuzzy search to check if
  `pattern` exists as a subsequence within `str`.

## [`string-utils/jaro-winkler.ts`](../../workspaces/utils/src/string-utils/jaro-winkler.ts)

- `jaroWinkler(s1: string, s2: string): number`: Computes the Jaro-Winkler similarity between two strings.

## [`string-utils/levenshtein.ts`](../../workspaces/utils/src/string-utils/levenshtein.ts)

- `levenshtein(a: string, b: string): number`: Calculates the Levenshtein distance between two strings.

## [`string-utils/occurences.ts`](../../workspaces/utils/src/string-utils/occurences.ts)

- `occurrences(text: string, key: string, overlapping: boolean): number`: Returns number of occurrences of a substring.

## [`string-utils/remove-accented-characters.ts`](../../workspaces/utils/src/string-utils/remove-accented-characters.ts)

- `removeAccentedCharacters(word: string): string`: Replaces accented characters in a string with their plain ASCII
  equivalents.
