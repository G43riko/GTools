/** Filters applied when reading a {@link Histogram}. */
export interface HistogramQueryParams {
    /** Only keys with at least this many occurrences are returned (default `0`). */
    readonly minOccurences?: number;
    /** Only keys with at most this many occurrences are returned (default `Infinity`). */
    readonly maxOccurences?: number;
    /** Maximal number of returned keys, applied after sorting (default `Infinity`). */
    readonly limit?: number;
}

/**
 * Counts occurrences of keys.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const histogram = new Histogram();
 * histogram.add("ITEM_A");
 * histogram.add("ITEM_B");
 * histogram.add("ITEM_A");
 *
 * assertEquals(histogram.getSorted(), {"ITEM_A": 2, "ITEM_B": 1});
 * assertEquals(histogram.length, 2);
 * assertEquals(histogram.totalLength, 3);
 * ```
 *
 * Use {@link Histogram.printHist} to render numeric keys (e.g. years) as a text bar chart.
 */
export class Histogram<Key extends string | number = string | number> {
    private readonly options: { includeFalsyValues?: boolean };
    private _totalLength = 0;
    private readonly _data: Map<Key, number> = new Map();

    /**
     * Gets the total number of items added to the histogram
     * @returns The total count of all items
     */
    public get totalLength(): number {
        return this._totalLength;
    }

    /**
     * Gets the number of unique keys in the histogram
     * @returns The count of unique keys
     */
    public get length(): number {
        return this._data.size;
    }
    /**
     * Creates a new instance of Histogram
     * @param options - Configuration options
     * @param options.includeFalsyValues - Whether to include falsy values in the histogram
     */
    public constructor(options: { includeFalsyValues?: boolean } = {}) {
        this.options = options;
    }

    /**
     * Clears all data from the histogram (including {@link totalLength}).
     */
    public reset(): void {
        this._data.clear();
        this._totalLength = 0;
    }

    /**
     * Returns the number of occurrences of `key`.
     *
     * @param key - Key to look up.
     * @returns Number of occurrences (`0` for unknown keys).
     */
    public get(key: Key): number {
        return this._data.get(key) ?? 0;
    }

    /**
     * Iterates over all keys and their counts in insertion order.
     *
     * @param callback - Called for every key.
     */
    public forEach(callback: (key: Key, count: number) => void): void {
        this._data.forEach((count, key) => callback(key, count));
    }

    /**
     * Adds all counts of another histogram to this one.
     *
     * @param other - Histogram to merge into this one.
     */
    public merge(other: Histogram<Key>): void {
        other.forEach((key, count) => {
            this._data.set(key, (this._data.get(key) ?? 0) + count);
            this._totalLength += count;
        });
    }

    /**
     * Renders a simple textual bar histogram for numeric-like keys (e.g., years).
     *
     * This utility is intended for quick inspection in logs/CLI. It scales each bar
     * proportionally to the maximum bucket count and returns either a flat array of
     * formatted strings or a key/value object of padded labels to bar strings.
     *
     * Note: When fillEmpty is true, the function will include missing keys between
     * the minimal and maximal observed keys. Missing keys get count 0. Keys are
     * treated as strings but coerced via Number(...) to determine range bounds.
     *
     * @param histogram - Source histogram (typically built with numeric keys such as years)
     * @param length - Maximum number of '#' chars for the bucket with the highest count
     * @param options - Rendering options
     * @param options.minOccurences - Buckets with occurrences below this threshold are ignored
     * @param options.maxOccurences - Buckets with occurrences above this threshold are ignored
     * @param options.fillEmpty - Whether to print entries for missing keys between min and max
     * @param options.appendValue - Whether to append the raw count after the bar
     * @param options.flat - When true returns an array of 'label: bar [count]'; when false an object
     * @returns Flat array of lines when flat=true; otherwise a mapping of label->bar
     */
    public printHist(
        histogram: Histogram,
        length: number,
        {
            minOccurences = 1,
            maxOccurences = Infinity,
            fillEmpty = true,
            appendValue = true,
            flat = true,
        } = {},
    ): Record<string, string> | Array<string> {
        let minYear = Infinity;
        let maxYear = -Infinity;
        let maxKeyLength = 0;
        let maxCount = 0;
        const yearEntries = histogram.getSortedEntries("DESC", { minOccurences, maxOccurences })
            .map(([key, count]) => [String(key), count] as const);
        const yearMap: Record<string, number> = Object.fromEntries(yearEntries);
        yearEntries.forEach(([yearString, count]) => {
            const year = Number(yearString);
            if (minYear > year) {
                minYear = year;
            }
            if (maxYear < year) {
                maxYear = year;
            }

            if (maxCount < count) {
                maxCount = count;
            }
            if (maxKeyLength < yearString.length) {
                maxKeyLength = yearString.length;
            }
        });

        const createEntry = (year: number | string, count: number) => {
            const value = Math.floor((count / maxCount) * length);
            const key = String(year).padEnd(maxKeyLength);
            if (appendValue) {
                return [key, `${"#".repeat(value)} ${count}`.trim()];
            }
            return [key, "#".repeat(value)];
        };
        const createEntries = () => {
            if (fillEmpty) {
                // `+ 1`: the range is inclusive, so the maximal key is printed as well.
                return Array.from({ length: maxYear - minYear + 1 }, (_, i) => {
                    const year = minYear + i;
                    const count = yearMap[String(year)] ?? 0;

                    return createEntry(year, count);
                });
            }
            return yearEntries.map(([year, count]) => {
                return createEntry(year, count);
            });
        };
        const entries = createEntries();

        if (flat) {
            return entries.map(([year, value]) => `${year}: ${value}`);
        }
        return Object.fromEntries(entries);
    }
    /**
     * Returns `[key, count]` pairs sorted by count.
     *
     * Unlike {@link getSorted}, the order is always preserved (also for numeric keys).
     *
     * @param sort - Sort direction ("ASC" or "DESC")
     * @param params - Filters, see {@link HistogramQueryParams}
     * @returns Sorted entries.
     *
     * @example
     * ```ts
     * import { assertEquals } from "@std/assert";
     *
     * const histogram = new Histogram<number>();
     * histogram.addAll([10, 9, 9, 2, 2, 2]);
     * assertEquals(histogram.getSortedEntries(), [[2, 3], [9, 2], [10, 1]]);
     * assertEquals(histogram.getSortedEntries("ASC", { limit: 1 }), [[10, 1]]);
     * ```
     */
    public getSortedEntries(
        sort: "ASC" | "DESC" = "DESC",
        { minOccurences = 0, maxOccurences = Infinity, limit = Infinity }: HistogramQueryParams = {},
    ): [key: Key, count: number][] {
        const entries = new Array<[key: Key, value: number]>();

        for (const [key, count] of this._data) {
            if (count >= minOccurences && count <= maxOccurences) {
                entries.push([key, count]);
            }
        }
        entries.sort(
            sort === "ASC" ? (a, b) => a[1] - b[1] : (a, b) => b[1] - a[1],
        );

        if (entries.length > limit) {
            entries.length = limit;
        }

        return entries;
    }

    /**
     * Returns the histogram data as an object sorted by count.
     *
     * Note: JavaScript objects always enumerate integer-like keys in ascending numeric order,
     * so for numeric keys the sort order is lost. Use {@link getSortedEntries} in that case.
     *
     * @param sort - Sort direction ("ASC" or "DESC")
     * @param params - Filters, see {@link HistogramQueryParams}
     * @returns An object with keys and their counts, sorted by count
     */
    public getSorted(
        sort: "ASC" | "DESC" = "DESC",
        params: HistogramQueryParams = {},
    ): Record<Key, number> {
        return Object.fromEntries(this.getSortedEntries(sort, params)) as Record<Key, number>;
    }

    /**
     * Adds multiple keys to the histogram
     * @param keys - Array of keys to add
     */
    public addAll(keys: readonly Key[]): void {
        for (const key of keys) {
            this.add(key);
        }
    }

    /**
     * Adds a single key to the histogram
     * @param key - The key to add
     */
    public add(key: Key): void {
        if (!key && !this.options.includeFalsyValues) {
            return;
        }
        this._totalLength++;
        this._data.set(key, (this._data.get(key) ?? 0) + 1);
    }

    /**
     * Creates a JSON representation of the histogram (same as {@link getSorted}).
     *
     * @param order - Sort direction (default "DESC")
     * @param params - Filters, see {@link HistogramQueryParams}
     * @returns An object with keys and their counts
     */
    public toJSON(
        order?: "ASC" | "DESC",
        params?: HistogramQueryParams,
    ): Record<Key, number> {
        return this.getSorted(order, params);
    }
}
