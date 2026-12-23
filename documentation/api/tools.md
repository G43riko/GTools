# `@g43/tools` API index

> Snapshot of every public export, generated from `deno doc workspaces/tools/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/tools/AGENTS.md`](../../workspaces/tools/AGENTS.md).

## [`bk-tree.ts`](../../workspaces/tools/src/bk-tree.ts)

### `class BKTree`

BK-tree with configurable distance metric.

- **Constructor**: `constructor(options: BKTreeOptions)`
- **Methods**
  - `add(words: string[]): void`
  - `simWords(source: string, tolerance: number): string[]`

## [`color.ts`](../../workspaces/tools/src/color.ts)

### `interface HexColor`

Color given as a hex string.

- **Properties**: `` hex: `#${string}` ``, `` hex4: `#${string}` ``

### `interface RgbColor`

Color given by its red, green and blue channels.

- **Properties**: `rgb: readonly [number, number, number]`, `` rgbString: `rgb(${number}, ${number}, ${number})` ``

### `interface RgbaColor extends RgbColor`

Color given by its red, green, blue and alpha channels.

- **Properties**: `rgba: readonly [number, number, number, number]`,
  `` rgbaString: `rgba(${number}, ${number}, ${number}, ${number})` ``

### `interface IntColor`

Color given as a packed integer.

- **Properties**: `int: number`

### `class Color implements HexColor, RgbColor, RgbaColor, IntColor`

A comprehensive color manipulation class with support for RGB, RGBA, HEX, and integer color formats.

- **Constructor**: `constructor(red: number, green: number, blue: number, alpha: number)`
- **Static**
  - `WHITE: Color`
  - `YELLOW: Color`
  - `MAGENTA: Color`
  - `AQUA: Color`
  - `LEMON: Color`
  - `ORANGE: Color`
  - `BLACK: Color`
  - `RED: Color`
  - `GREEN: Color`
  - `BLUE: Color`
  - `GRAY: Color`
  - `NAVY: Color`
  - `TEAL: Color`
  - `OLIVE: Color`
  - `PURPLE: Color`
  - `SILVER: Color`
  - `TRANSPARENT: Color`
  - `random(seedOrRandom?: number | Random): Color`
  - `fromHsl(hue: number, saturation: number, lightness: number): Color`
  - `distinct(index: number, saturation: number, lightness: number): Color`
  - `fromRgbaArray(data: readonly [number, number, number, number]): Color`
  - `fromHex(color: string): Color`
  - `fromInt(color: number): Color`
  - `parse(color: string): Color`
- **Properties**: `` hex: `#${string}` ``, `` hexAlpha: `#${string}` ``, `red: number`, `green: number`, `blue: number`,
  `alpha: number`, `rgb: readonly [number, number, number]`,
  `` rgbaString: `rgba(${number}, ${number}, ${number}, ${number})` ``,
  `` rgbString: `rgb(${number}, ${number}, ${number})` ``, `rgba: readonly [number, number, number, number]`,
  `` hex4: `#${string}` ``, `int: number`
- **Methods**
  - `toString(): string`
  - `getDarker(amount: number): Color`
  - `getTransparent(alpha: number): Color`
  - `getLighter(amount: number): Color`
  - `normalized(): Color`
  - `clone(): Color`

## [`g-map.ts`](../../workspaces/tools/src/g-map.ts)

### `class GMap<Key, Value> extends Map<Key, Value>`

An extended Map class with additional utility methods for common operations.

- **Methods**
  - `get(key: Key): Value | undefined` (+1)
  - `require(key: Key, message: string): Value`
  - `forEachValue(callback: (value: Value) => void): void`
  - `forEachKey(callback: (key: Key) => void): void`
  - `addIfMissing(key: Key, value: ValueProvider<Value>): void`
  - `getOrCreate(key: Key, defaultValue: ValueProvider<Value>): Value`
  - `upsert(key: Key, updateCallback: (item: Value) => Value, createCallback: ValueProvider<Value>): Value`
  - `setAll(map: Map<Key, Value> | Record<Key & keyof unknown, Value>): this`

## [`holder/2d/grid2-array-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-array-holder.ts)

### `class Grid2ArrayHolder<T> implements Grid2Holder<T>`

Dense, fixed-size 2D grid stored in a single row-major array (`index = y * width + x`).

- **Constructor**: `constructor(size: ReadonlySimpleVector2, _data: T[])`
- **Static**
  - `initEmpty(x: number, y: number, defaultValue: T): Grid2ArrayHolder<T>`
  - `initWithProvider(x: number, y: number, provider: (x: number, y: number) => T): Grid2ArrayHolder<T>`
- **Properties**: `size: ReadonlySimpleVector2`, `data: readonly T[]`, `maxSize: number`, `length: number`
- **Methods**
  - `clear(): void`
  - `swap(ax: number, ay: number, bx: number, by: number): void`
  - `setData(data: readonly T[]): void`
  - `get(x: number, y: number): T`
  - `require(x: number, y: number): T`
  - `getRandom(): T | undefined`
  - `requireRandom(): T`
  - `set(x: number, y: number, value: T): void`
  - `delete(x: number, y: number): void`
  - `getOrCreate(x: number, y: number, provider: ValueProvider<T>): T`
  - `getAroundData(x: number, y: number, size: number): Grid2Block<T>[]`
  - `getAround(x: number, y: number, size: number): T[]`
  - `getAroundSQ(x: number, y: number, size: number): T[]`
  - `getBetween(pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2): T[]`
  - `getNearest(x: number, y: number, condition: (item: T) => boolean, maxDistance): Grid2Block<T>[]`
  - `expandConditionally(x: number, y: number, condition: (item: T) => boolean): Grid2Block<T>[]`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`
  - `getAreaBlocks(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): Grid2Block<T>[]`
  - `transformAll(transformer: (item: T, x: number, y: number) => T): boolean`
  - `forEach(callback: (item: T, x: number, y: number) => unknown): boolean`
  - `transform(x: number, y: number, transformer: (value: T) => T): void`
  - `getRandomBlockOfSize(size: ReadonlySimpleVector2, filter: GridBlockItemFilter<T>): Grid2Block<T> | undefined`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`
  - `getRandomBlock2(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`

## [`holder/2d/grid2-hash-map-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-hash-map-holder.ts)

### `class Grid2HashMapHolder<T> implements Grid2Holder<T>`

Sparse, unbounded 2D grid backed by a `Map` keyed by a numeric hash of the coordinates (see `hash2Numbers` from
`@g43/utils`).

- **Properties**: `length: number`
- **Methods**
  - `clear(): void`
  - `get(x: number, y: number): T | undefined`
  - `getOrCreate(x: number, y: number, provider: ValueProvider<T>): T`
  - `set(x: number, y: number, value: T): void`
  - `forEach(callback: (value: T, x: number, y: number) => unknown): boolean`
  - `delete(x: number, y: number): void`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`
  - `getAroundData(x: number, y: number, size: number): Grid2Block<T>[]`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`

## [`holder/2d/grid2-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-holder.ts)

- `type ReadonlyGrid2Holder<T> = Pick<Grid2Holder<T>, "length" | "get" | "forEach" | "getAroundData" | "getRandomBlock" | "getArea">`:
  Read-only view of a `Grid2Holder`.

### `interface Grid2Block<T>`

A grid cell value together with its coordinates.

- **Properties**: `item: T`, `coordinates: SimpleVector2`

### `interface Grid2Holder<T>`

Common interface of all 2D grid holders.

- **Properties**: `length: number`
- **Methods**
  - `get(x: number, y: number): T | undefined`
  - `set(x: number, y: number, value: T): void`
  - `forEach(callback: (block: T, x: number, y: number) => unknown): boolean`
  - `transform?(x: number, y: number, transformer: (value: T) => T): void`
  - `fill?(value: ValueProvider<T, [number, number]>): void`
  - `setHolder?(holder: Grid2Block<T>): void`
  - `swap?(ax: number, ay: number, bx: number, by: number): void`
  - `mirrorX?(): void`
  - `mirrorY?(): void`
  - `rotateCW?(): void`
  - `rotateCCW?(): void`
  - `clear(): void`
  - `getAroundData(x: number, y: number, size?: number): Grid2Block<T>[]`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`

## [`holder/2d/grid2-map-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-map-holder.ts)

### `class Grid2MapHolder<T> implements Grid2Holder<T>`

Dense, fixed-size 2D grid stored as an array of columns (`data[x][y]`).

- **Constructor**: `constructor(data: T[][])`
- **Static**
  - `initEmpty(x: number, y: number, defaultValue: S): Grid2MapHolder<S>`
  - `initWithProvider(x: number, y: number, provider: (x: number, y: number) => S): Grid2MapHolder<S>`
- **Properties**: `length: number`, `data: T[][]`
- **Methods**
  - `swap(ax: number, ay: number, bx: number, by: number): void`
  - `clear(): void`
  - `get(x: number, y: number): T | undefined`
  - `set(x: number, y: number, value: T): void`
  - `delete(x: number, y: number): void`
  - `forEach(callback: (block: T, x: number, y: number) => unknown): boolean`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`
  - `getAroundData(x: number, y: number, size: number): Grid2Block<T>[]`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`

## [`holder/2d/grid2-object-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-object-holder.ts)

### `class Grid2ObjectHolder<T> implements Grid2Holder<T>`

Sparse, unbounded 2D grid stored as nested plain objects (`data[x][y]`).

- **Properties**: `length: number`
- **Methods**
  - `get(x: number, y: number): T | undefined`
  - `getOrSet(x: number, y: number, valueProvider: () => T): T`
  - `swap(ax: number, ay: number, bx: number, by: number): void`
  - `remove(x: number, y: number): void`
  - `clear(): void`
  - `forEach(callback: (item: T, x: number, y: number) => unknown): boolean`
  - `set(x: number, y: number, value: T): void`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`
  - `getAroundData(x: number, y: number, size: number): Grid2Block<T>[]`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`

## [`holder/2d/grid2-object-map-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-object-map-holder.ts)

### `class Grid2ObjectMapHolder<T> implements Grid2Holder<T>`

Sparse, unbounded 2D grid stored as nested maps (`x → y → value`).

- **Properties**: `length: number`
- **Methods**
  - `clear(): void`
  - `get(x: number, y: number): T | undefined`
  - `remove(x: number, y: number): boolean`
  - `forEach(callback: (item: T, x: number, y: number) => unknown): boolean`
  - `set(x: number, y: number, value: T): void`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`
  - `getAroundData(x: number, y: number, size: number): Grid2Block<T>[]`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`

## [`holder/2d/grid2-string-holder.ts`](../../workspaces/tools/src/holder/2d/grid2-string-holder.ts)

### `class Grid2StringHolder<T> implements Grid2Holder<T>`

Sparse, unbounded 2D grid keyed by `"x_y"` strings.

- **Properties**: `length: number`
- **Methods**
  - `clear(): void`
  - `getOrCreate(x: number, y: number, provider: ValueProvider<T>): T`
  - `get(x: number, y: number): T | undefined`
  - `require(x: number, y: number, message: string): T`
  - `set(x: number, y: number, value: T): void`
  - `map(mapper: (value: T, x: number, y: number) => Result): Result[]`
  - `forEach(callback: (value: T, x: number, y: number) => unknown): boolean`
  - `delete(x: number, y: number): void`
  - `getArea(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T[]`
  - `getAroundData(x: number, y: number, size: number): Grid2Block<T>[]`
  - `getRandomBlock(filter?: GridBlockItemFilter<T>): Grid2Block<T> | undefined`

## [`holder/grid-filters.ts`](../../workspaces/tools/src/holder/grid-filters.ts)

- `type GridBlockItemFilter<T> = (item: T) => boolean`: Predicate on a grid value.
- `type Grid2BlockFilter<T> = (item: Grid2Block<T>) => boolean`: Predicate on a grid block (value with position).
- `type Grid2AccessorFilter<T> = (item: Grid2BlockAccessor<T>) => boolean`: Predicate on a grid block accessor.

## [`holder/grid2-block-accessor.ts`](../../workspaces/tools/src/holder/grid2-block-accessor.ts)

### `class Grid2BlockAccessor<T>`

Access to a grid cell and its neighbours.

- **Constructor**: `constructor(holder: Grid2Holder<T>, position: SimpleVector2)`
- **Properties**: `top: Grid2BlockAccessor<T>`, `bottom: Grid2BlockAccessor<T>`, `left: Grid2BlockAccessor<T>`,
  `right: Grid2BlockAccessor<T>`
- **Methods**
  - `check(filter: GridBlockItemFilter<T>): boolean`
  - `getByOffset(x: number, y: number): Grid2BlockAccessor<T>`

## [`nearest/naive-nearest-item.ts`](../../workspaces/tools/src/nearest/naive-nearest-item.ts)

### `interface NaiveNearestItemClient`

Client of `NaiveNearestItem`

- **Properties**: `position: ReadonlySimpleVector2`, `size: ReadonlySimpleVector2`

### `class NaiveNearestItem implements NearestItem<NaiveNearestItemClient>`

Brute-force `NearestItem` implementation

- **Constructor**: `constructor(bounds?: ReadonlyMinMax2D, dimensions?: ReadonlySimpleVector2)`
- **Properties**: `bounds?: ReadonlyMinMax2D`, `dimensions?: ReadonlySimpleVector2`, `length: number`
- **Methods**
  - `newClient(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): NaiveNearestItemClient`
  - `findNear(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): NaiveNearestItemClient[]`
  - `findNearest(position: ReadonlySimpleVector2): NaiveNearestItemClient | undefined`
  - `updateClient(_client: NaiveNearestItemClient): void`
  - `remove(client: NaiveNearestItemClient): void`

## [`nearest/nearest-item.ts`](../../workspaces/tools/src/nearest/nearest-item.ts)

### `interface NearestItem<T extends { position: ReadonlySimpleVector2; }>`

Spatial index answering "which clients are near this area" queries.

- **Methods**
  - `newClient(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): T`
  - `findNear(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): readonly T[]`
  - `updateClient(client: T): void`

## [`nearest/spatial-hash-grid-fast.ts`](../../workspaces/tools/src/nearest/spatial-hash-grid-fast.ts)

### `interface SpatialHashGridFastClient`

Entry of `SpatialHashGridFast`.

- **Properties**: `position: ReadonlySimpleVector2`, `size: ReadonlySimpleVector2`,
  `indices: undefined | Pair<ReadonlySimpleVector2>`, `queryId: number`

### `class SpatialHashGridFast`

https://github.com/simondevyoutube/Tutorial_SpatialHashGrid_Optimized/blob/main/src/spatial-grid.js

- **Constructor**: `constructor(bounds: ReadonlyMinMax2D, dimensions: ReadonlySimpleVector2)`
- **Methods**
  - `newClient(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): SpatialHashGridFastClient`
  - `findNear(position: ReadonlySimpleVector2, size: ReadonlySimpleVector2): readonly SpatialHashGridFastClient[]`
  - `updateClient(client: SpatialHashGridFastClient): void`
  - `remove(client: SpatialHashGridFastClient): void`

## [`observable/observable-non-reentrant.ts`](../../workspaces/tools/src/observable/observable-non-reentrant.ts)

### `class ObservableNonReentrant<T> extends Observable<T>`

Observable that ignores notifications sent while it is already notifying.

- **Methods**
  - `register(observer: Observer<T>): () => void`
  - `subscribe(func: Listener<T>): () => void`
  - `unregister(observer: Observer<T>): void`
  - `unsubscribe(func: Listener<T>): void`
  - `clear(): void`
  - `notifyAll(message: T): void`

## [`observable/observable-types.ts`](../../workspaces/tools/src/observable/observable-types.ts)

- `type Listener<T> = (message: T) => void`: Function receiving observable messages.

### `interface Observer<T>`

Receiver of observable messages.

- **Methods**
  - `notify(message: T): void`

## [`observable/observable.ts`](../../workspaces/tools/src/observable/observable.ts)

### `class Observable<T>`

Single event Observable

- **Methods**
  - `register(observer: Observer<T>): () => void`
  - `subscribe(func: Listener<T>): () => void`
  - `unregister(observer: Observer<T>): void`
  - `unsubscribe(func: Listener<T>): void`
  - `notifyAll(message: T): void`
  - `clear(): void`

## [`path-2d.ts`](../../workspaces/tools/src/path-2d.ts)

### `class Path2D<T extends ReadonlySimpleVector2 = ReadonlySimpleVector2>`

A class representing a 2D path made up of points (vectors).

- **Constructor**: `constructor(points: readonly T[])`
- **Properties**: `length: number`, `first: T`, `last: T`
- **Methods**
  - `getFirstN(count: number): T[]`
  - `getFrom(index: number): T[]`
  - `getLastN(count: number): T[]`
  - `getPoint(index: number): T`

## [`random.ts`](../../workspaces/tools/src/random.ts)

- `type RandomNumberDefinition<T extends number> = T | readonly [T, T] | { readonly min: T; readonly max: T; }`: A
  flexible definition for representing numeric values or numeric ranges.

### `class Random`

A utility class for generating random numbers and selecting random items.

- **Constructor**: `constructor(seed?: number)`
- **Static**
  - `valueFromF(min: number, max: number): number` (+4)
  - `valueFromI(min: number, max: number): number` (+4)
  - `intBetween(min: number, max: number): number`
  - `item(array: readonly [T, ...T[]]): T` (+1)
  - `items(args: readonly T[], count: number): T[]`
  - `itemRequired(array: ArrayLike<T>): T`
  - `floatBetween(min: number, max: number): number`
  - `angleInRadians(): number`
  - `angleInDegrees(): number`
  - `chance(probability: 1): true` (+2)
  - `int(seed: number): number`
  - `randomInt(seed: number): number` (deprecated)
- **Methods**
  - `nextInt(): number`
  - `nextFloat(): number`
  - `nextFloatBetween(start: number, end: number): number`
  - `nextIntBetween(start: number, end: number): number`
  - `nextItem(array: readonly [T, ...T[]]): T` (+1)
  - `nextWeightItemUsingWeighProvider(data: readonly T[], weightProvider: (item: T) => number): T | undefined`
  - `nextWeightItem(data: Record<T, number>): T | undefined`
  - `requireNextWeightItem(data: Record<T, number>, message: string): T`
  - `requireNextItem(array: readonly T[], message: string): T`
  - `shuffleArray(array: T[]): T[]`
  - `randomSubset(array: T[], count: number): T[]`
  - `nextGaussian(mean: number, standardDeviation: number): number`
  - `nextBoolean(chance: number): boolean`

## [`range.ts`](../../workspaces/tools/src/range.ts)

### `class Range<T>`

Represents a closed interval [min, max] for various value types.

- **Constructor**: `constructor(min: T, max?: T)`
- **Static**
  - `parse(param: RandomNumberDefinition<T>): Range<T>`
  - `createFromRandomness(value: number, randomness: number): Range<number>`
  - `randomFloat(range: Range<number>): number`
  - `randomInt(range: Range<number>): number`
  - `randomVector2i(range: Range<ReadonlySimpleVector2>): SimpleVector2`
  - `randomVector3i(range: Range<ReadonlySimpleVector3>): SimpleVector3`
  - `randomVector4i(range: Range<ReadonlySimpleVector4>): SimpleVector4`
  - `randomVector2f(range: Range<ReadonlySimpleVector2>): SimpleVector2`
  - `randomVector3f(range: Range<ReadonlySimpleVector3>): SimpleVector3`
  - `randomVector4f(range: Range<ReadonlySimpleVector4>): SimpleVector4`
  - `randomColorF(range: Range<Color>): Color`
  - `randomColorI(range: Range<Color>): Color`
- **Properties**: `min: T`, `max: T`
- **Methods**
  - `map(fn: (v: T) => U): Range<U>`

## [`stats/boolean-counter.ts`](../../workspaces/tools/src/stats/boolean-counter.ts)

### `class BooleanCounter`

Counts `true` and `false` values.

- **Properties**: `trueValues: number`, `falseValues: number`, `totalValues: number`
- **Methods**
  - `add(value: unknown): void`
  - `reset(): void`
  - `toPercentage(fixedValues: number): string`
  - `toString(): string`
  - `toJSON(): { trueValues: number; totalValues: number; percentage: string; }`

## [`stats/bucket.ts`](../../workspaces/tools/src/stats/bucket.ts)

### `interface BucketOptions`

Options of `Bucket`.

- **Properties**: `min: number`, `max: number`, `outliers: "ERROR" | "IGNORE"`

### `class Bucket`

Fixed size bucket of numeric samples with statistics.

- **Constructor**: `constructor(buckets: number, options: Partial<BucketOptions>)`
- **Static**
  - `createKeyMapper(bucket: Bucket, valueMapper: (value: number) => string): (index: unknown) => string`
- **Methods**
  - `add(value: number): void`
  - `getMap(): Record<string, number>`

## [`stats/fps-counter.ts`](../../workspaces/tools/src/stats/fps-counter.ts)

### `class FpsCounter`

Counts rendered frames and reports frames per second.

- **Methods**
  - `tick(): void`
  - `getFps(): number`
  - `cleanUp(): void`

## [`stats/histogram.ts`](../../workspaces/tools/src/stats/histogram.ts)

### `interface HistogramQueryParams`

Filters applied when reading a `Histogram`.

- **Properties**: `minOccurences?: number`, `maxOccurences?: number`, `limit?: number`

### `class Histogram<Key extends string | number = string | number>`

Counts occurrences of keys.

- **Constructor**: `constructor(options: { includeFalsyValues?: boolean; })`
- **Properties**: `totalLength: number`, `length: number`
- **Methods**
  - `reset(): void`
  - `get(key: Key): number`
  - `forEach(callback: (key: Key, count: number) => void): void`
  - `merge(other: Histogram<Key>): void`
  - `printHist(histogram: Histogram, length: number, {minOccurences, maxOccurences, fillEmpty, appendValue, flat}): Record<string, string> | Array<string>`
  - `getSortedEntries(sort: "ASC" | "DESC", {minOccurences, maxOccurences, limit}: HistogramQueryParams): [Key, number][]`
  - `getSorted(sort: "ASC" | "DESC", params: HistogramQueryParams): Record<Key, number>`
  - `addAll(keys: readonly Key[]): void`
  - `add(key: Key): void`
  - `toJSON(order?: "ASC" | "DESC", params?: HistogramQueryParams): Record<Key, number>`

## [`stats/numeric-counter-tickable.ts`](../../workspaces/tools/src/stats/numeric-counter-tickable.ts)

### `class NumberCounterTickable`

A utility class that measures and tracks execution time of operations over periodic intervals.

- **Constructor**: `constructor(tickDuration: number)`
- **Methods**
  - `execute(callback: () => unknown): void`
  - `getAverageTime(): number | string`
  - `cleanUp(): void`

## [`stats/numeric-counter.ts`](../../workspaces/tools/src/stats/numeric-counter.ts)

### `class NumericCounter`

A class for tracking statistics of numeric values including minimum, maximum, sum, and average

- **Properties**: `min: number`, `max: number`, `sum: number`
- **Methods**
  - `reset(): void`
  - `add(value: number): void`
  - `getMin(): number`
  - `getMax(): number`
  - `getCount(): number`
  - `getAverage(): number`
  - `addAll(items: readonly number[]): void`

## [`units.ts`](../../workspaces/tools/src/units.ts)

- `const Units: { MEMORY: { MB: (mb: number) => unknown; BYTES: (bytes: number) => unknown; }; DURATION: { SECOND: () => number; SECONDS: (seconds: number) => number; MINUTE: () => number; MINUTES: (minutes: number) => number; HOUR: () => number; HOURS: (hours...`:
  A collection of unit-conversion helpers grouped by category.
