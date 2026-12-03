/**
 * Helpers for reading and writing (nested) object properties.
 *
 * @module
 */

/**
 * Returns `obj[index]` when it is defined, otherwise stores `value` under `index` and returns it.
 *
 * Only `undefined` counts as missing, so falsy values such as `0`, `""` or `false` are preserved.
 *
 * @param obj - Object to read from / write into.
 * @param index - Property key.
 * @param value - Value stored when the property is missing.
 * @returns The existing or newly stored value.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const cache: Record<string, number[]> = {};
 * getOrSetProperty(cache, "a", []).push(1);
 * getOrSetProperty(cache, "a", []).push(2);
 * assertEquals(cache, { a: [1, 2] });
 * ```
 */
export function getOrSetProperty<S, T extends keyof S>(obj: S, index: T, value: S[T]): S[T] {
    const result = obj[index];
    if (result !== undefined) {
        return result;
    }
    obj[index] = value;

    return value;
}

function getNestedPropertyArrayFrom(object: any, path: readonly string[], index: number): any {
    if (index >= path.length) {
        return object;
    }

    const head = path[index];
    if (head === "*") {
        if (!Array.isArray(object)) {
            return undefined;
        }

        // Flatten results from all items under this wildcard
        const results: unknown[] = [];
        for (const item of object) {
            const value = getNestedPropertyArrayFrom(item, path, index + 1);
            if (Array.isArray(value)) {
                for (const nested of value) {
                    results.push(nested);
                }
            } else {
                results.push(value);
            }
        }

        return results;
    }

    if (object == null) {
        return undefined;
    }

    return getNestedPropertyArrayFrom(object[head], path, index + 1);
}

/**
 * Reads a nested property, supporting `*` wildcards that map over arrays.
 *
 * Results of every wildcard level are flattened by one level.
 *
 * @param object - Root object.
 * @param propertyPath - Path such as `"persons.*.age"` or `["persons", "*", "age"]`.
 * @param separator - Separator used when `propertyPath` is a string (default `"."`).
 * @returns The resolved value, an array of values for wildcard paths, or `undefined`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const group = { persons: [{ age: 12 }, { age: 25 }] };
 * assertEquals(getNestedPropertyArray(group, "persons.*.age"), [12, 25]);
 * ```
 */
export function getNestedPropertyArray(object: any, propertyPath: string | string[], separator = "."): any {
    const path = typeof propertyPath === "string" ? propertyPath.split(separator) : propertyPath;

    // Index-based recursion avoids allocating `[head, ...rest]` arrays on every level.
    return getNestedPropertyArrayFrom(object, path, 0);
}

/**
 * Reads a nested property. Returns `undefined` as soon as an intermediate value is falsy.
 *
 * @param object - Root object.
 * @param propertyPath - Path such as `"a.b.c"` or `["a", "b", "c"]`.
 * @param separator - Separator used when `propertyPath` is a string (default `"."`).
 * @returns The resolved value or `undefined`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(getNestedProperty({ a: { b: 1 } }, "a.b"), 1);
 * assertEquals(getNestedProperty({ a: { b: 1 } }, "a/b", "/"), 1);
 * assertEquals(getNestedProperty({ a: null }, "a.b"), undefined);
 * ```
 */
export function getNestedProperty(object: any, propertyPath: string | string[], separator = "."): any {
    // A path without separator needs no split at all.
    if (typeof propertyPath === "string") {
        if (!propertyPath.includes(separator)) {
            return object ? object[propertyPath] : undefined;
        }
        propertyPath = propertyPath.split(separator);
    }

    let current = object;
    for (let i = 0; i < propertyPath.length; i++) {
        if (!current) {
            return undefined;
        }
        current = current[propertyPath[i]];
    }

    return current;
}

/**
 * Sets a nested property, creating missing intermediate objects.
 *
 * @param item - Root object (mutated).
 * @param key - Path as a `"a.b"` string or `["a", "b"]` tuple.
 * @param value - Value to set.
 * @returns Always `true`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const obj: { a?: { b?: number } } = {};
 * setNestedProperty(obj as { a: { b: number } }, "a.b", 5);
 * assertEquals(obj, { a: { b: 5 } });
 * ```
 */
export function setNestedProperty<T, A extends keyof T, B extends keyof T[A]>(
    item: T,
    key: [A, B],
    value: T[A][B],
): boolean;
/**
 * Sets a nested property, creating missing intermediate objects.
 *
 * @param item - Root object (mutated).
 * @param key - Path as a `"a.b"` string or `["a", "b"]` tuple.
 * @param value - Value to set.
 * @returns Always `true`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const obj: { a?: { b?: number } } = {};
 * setNestedProperty(obj as { a: { b: number } }, "a.b", 5);
 * assertEquals(obj, { a: { b: 5 } });
 * ```
 */
export function setNestedProperty<T, A extends keyof T, B extends keyof T[A]>(
    item: T,
    key: `${string & A}.${string & B}`,
    value: T[A][B],
): boolean;
export function setNestedProperty<T>(item: any, key: string | string[], value: T): boolean {
    const path = typeof key === "string" ? key.split(".") : key;
    let obj = item as { [k in string]: unknown };
    for (let i = 0; i < path.length - 1; i++) {
        if (typeof obj[path[i]] === "undefined") {
            obj[path[i]] = {};
        }
        obj = obj[path[i]] as { [k in string]: unknown };
    }
    obj[path[path.length - 1]] = value;

    return true;
}

/**
 * Checks whether an object is "plain", i.e. none of its own properties is an object (or `null`).
 *
 * @param object - Object to inspect.
 * @returns `true` when all own property values are primitives or functions.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(isPlain({ a: 1, b: "x" }), true);
 * assertEquals(isPlain({ a: { b: 1 } }), false);
 * ```
 */
export function isPlain<T extends Record<string, unknown>>(object: T): boolean {
    for (const index in object) {
        if (Object.hasOwn(object, index) && typeof object[index] === "object") {
            return false;
        }
    }

    return true;
}

/**
 * Maps a list of objects to the values of one (nested) property.
 *
 * @param list - Objects to read from.
 * @param propertyPath - Path to the property, e.g. `"person.name"`.
 * @param separator - Separator used in `propertyPath` (default `"."`).
 * @param skipUndefined - When `true`, `undefined` values are left out of the result.
 * @returns The property values in the order of `list`.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const items = [
 *     { person: { name: "Gabriel" } },
 *     { person: { name: "Ella" } },
 *     { person: {} },
 * ];
 *
 * assertEquals(makeFlat(items, "person.name"), ["Gabriel", "Ella", undefined]);
 * assertEquals(makeFlat(items, "person_name", "_", true), ["Gabriel", "Ella"]);
 * ```
 */
export function makeFlat<T, R = any>(
    list: readonly T[],
    propertyPath: string,
    separator = ".",
    skipUndefined = false,
): R[] {
    const propertyList = propertyPath.split(separator);
    const result: R[] = [];

    for (const item of list) {
        const value = getNestedProperty(item, propertyList);
        if (value === undefined && skipUndefined) {
            continue;
        }
        result.push(value);
    }

    return result;
}
