/**
 * A tiny query language for filtering arrays of objects.
 *
 * A search string consists of comma separated conditions; **all** of them must match:
 *
 * | Syntax                 | Meaning                                                     |
 * | ---------------------- | ----------------------------------------------------------- |
 * | `key`                  | custom filter `customFilters[key](item)`                    |
 * | `key:value`            | case-insensitive equality (same as `key:EQ:value`)          |
 * | `key:EQ:value`, `==`   | case-insensitive equality                                   |
 * | `key:GT:n`, `>`        | numeric greater than                                        |
 * | `key:LT:n`, `<`        | numeric less than                                           |
 * | `key:GET:n`, `>=`      | numeric greater than or equal                               |
 * | `key:LET:n`, `<=`      | numeric less than or equal                                  |
 * | `key:TYPEOF:t`, `TO`   | `typeof value === t`                                        |
 *
 * Keys are property paths (`"person.age"`). Paths containing `.*.` iterate arrays; the operator may then be
 * prefixed with a match character: `&` every element (default), `*` some element, `!` no element.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const people = [{ name: "Alice", age: 20 }, { name: "Bob", age: 30 }];
 * assertEquals(filterItemsString(people, "age:>=:25"), [{ name: "Bob", age: 30 }]);
 * assertEquals(filterItemsString(people, "name:alice,age:<:25"), [{ name: "Alice", age: 20 }]);
 * ```
 *
 * @module
 */
import { getNestedProperty, getNestedPropertyArray } from "./object-utils.ts";

const EQUAL_OPERATORS = new Set(["EQ", "=="]);
const LESS_OPERATORS = new Set(["LT", "<"]);
const GREATER_OPERATORS = new Set(["GT", ">"]);
const LESS_OR_EQUAL_OPERATORS = new Set(["LET", "<="]);
const GREATER_OR_EQUAL_OPERATORS = new Set(["GET", ">="]);
const TYPEOF_OPERATORS = new Set(["TO", "TYPEOF"]);
const NUMERIC_OPERATORS = new Set([
    ...LESS_OPERATORS,
    ...GREATER_OPERATORS,
    ...LESS_OR_EQUAL_OPERATORS,
    ...GREATER_OR_EQUAL_OPERATORS,
]);
const VALID_OPERATORS = new Set([...EQUAL_OPERATORS, ...NUMERIC_OPERATORS, ...TYPEOF_OPERATORS]);

/** Prefix characters of array matching modes. */
const MatchCharacter = {
    /** Every array element must match. */
    EVERY: "&",
    /** No array element may match. */
    NONE: "!",
    /** At least one array element must match. */
    SOME: "*",
} as const;
const DEFAULT_MATCH_CHARACTER = MatchCharacter.EVERY;

/** Prefix of an operator describing how array (`.*.`) values are matched. */
export type MatchCharacter = (typeof MatchCharacter)[keyof typeof MatchCharacter];
const MatchCharacters = Object.values(MatchCharacter);

const STARTING_MATCH_CHARACTER = new RegExp(`^[${MatchCharacters.join("")}]`);
type TypeofValue =
    | "string"
    | "number"
    | "bigint"
    | "boolean"
    | "symbol"
    | "undefined"
    | "object"
    | "function";
const TYPEOF_VALUES: readonly string[] = [
    "string",
    "number",
    "bigint",
    "boolean",
    "symbol",
    "undefined",
    "object",
    "function",
] satisfies TypeofValue[];

interface Condition {
    readonly operator: string;
    readonly key: string;
    readonly value?: unknown;
    /**
     * @default "&" (DEFAULT_MATCH_CHARACTER)
     */
    readonly match: MatchCharacter;
    /** Whether {@link key} contains a `*` wildcard; precomputed to avoid checking it for every item. */
    readonly isArrayKey: boolean;
}

function testCondition(condition: Condition, rawValue: unknown): boolean {
    const operator = condition.operator;
    if (EQUAL_OPERATORS.has(operator)) {
        // `condition.value` is lower-cased once while parsing.
        return String(rawValue ?? "").toLowerCase() === condition.value;
    }

    if (NUMERIC_OPERATORS.has(operator)) {
        const value = Number(rawValue);
        if (rawValue === null || rawValue === undefined || rawValue === "" || isNaN(value)) {
            return false;
        }
        const conditionValue = condition.value as number;
        if (LESS_OPERATORS.has(operator)) {
            return value < conditionValue;
        }
        if (GREATER_OPERATORS.has(operator)) {
            return value > conditionValue;
        }
        if (LESS_OR_EQUAL_OPERATORS.has(operator)) {
            return value <= conditionValue;
        }

        return value >= conditionValue;
    }

    if (TYPEOF_OPERATORS.has(operator)) {
        // deno-lint-ignore valid-typeof
        return typeof rawValue === (condition.value as TypeofValue);
    }

    throw new Error(`Unhandled operator '${operator}'`);
}

function mapValue(
    customFilterValueMappers: Record<string, (key: string) => unknown>,
    key: string,
    operator: string,
    value: string,
): unknown {
    const customMapper = customFilterValueMappers[key];
    if (customMapper) {
        const mapped = customMapper(value);
        return EQUAL_OPERATORS.has(operator) ? String(mapped ?? "").toLowerCase() : mapped;
    }
    if (NUMERIC_OPERATORS.has(operator)) {
        const numberValue = +value;
        if (isNaN(numberValue)) {
            throw new Error(`Invalid value for '${key}': ${value}`);
        }
        return numberValue;
    }
    if (EQUAL_OPERATORS.has(operator)) {
        return value.toLowerCase();
    }
    return value;
}

function extractOperator(rawOperator: string): Pick<Condition, "operator" | "match"> {
    if (STARTING_MATCH_CHARACTER.test(rawOperator)) {
        return {
            match: rawOperator[0] as MatchCharacter,
            operator: rawOperator.slice(1),
        };
    }

    return { operator: rawOperator, match: DEFAULT_MATCH_CHARACTER };
}

function parseCondition<ITEM>(
    filter: string,
    customFilters: Record<string, (item: ITEM) => boolean>,
    customFilterValueMappers: Record<string, (key: string) => unknown>,
): Condition {
    const splitFilter = filter.split(":");
    const key = splitFilter[0];
    const isArrayKey = key.includes("*");
    if (splitFilter.length === 1) {
        if (!customFilters[key]) {
            throw new Error(`'${key}' is not a custom filter`);
        }
        return {
            key,
            operator: "ENUM",
            match: DEFAULT_MATCH_CHARACTER,
            isArrayKey: false,
        };
    }
    if (splitFilter.length === 2) {
        return {
            key,
            operator: "EQ",
            match: DEFAULT_MATCH_CHARACTER,
            value: mapValue(customFilterValueMappers, key, "EQ", splitFilter[1]),
            isArrayKey,
        };
    }
    if (splitFilter.length === 3) {
        const { operator, match } = extractOperator(splitFilter[1].toUpperCase());
        if (!VALID_OPERATORS.has(operator)) {
            throw new Error(`Invalid operator '${operator}'`);
        }
        const value = splitFilter[2];
        if (TYPEOF_OPERATORS.has(operator) && !TYPEOF_VALUES.includes(value)) {
            throw new Error(`Invalid value, available values: ${TYPEOF_VALUES.join(", ")}`);
        }

        return {
            operator,
            key,
            match,
            value: mapValue(customFilterValueMappers, key, operator, value),
            isArrayKey,
        };
    }

    throw new Error(`Invalid filter: '${filter}'`);
}

function testArrayCondition(condition: Condition, rawValues: readonly unknown[]): boolean {
    // Count matches without allocating intermediate `map`/`filter` arrays.
    let matches = 0;
    for (const rawValue of rawValues) {
        if (testCondition(condition, rawValue)) {
            matches++;
        }
    }

    switch (condition.match) {
        case MatchCharacter.NONE:
            return matches === 0;
        case MatchCharacter.SOME:
            return matches > 0;
        case MatchCharacter.EVERY:
            return matches === rawValues.length;
        default:
            throw new Error(`Invalid match character '${condition.match}'`);
    }
}

/**
 * Compiles a search string into a predicate. See the module documentation for the syntax.
 *
 * All conditions (separated by `,`) must match.
 *
 * @param search - Search string, e.g. `"persons.*.age:>:23"`. An empty search matches everything.
 * @param customFilters - Named predicates usable as bare keys in the search string.
 * @param customFilterValueMappers - Per-key mappers converting the raw string value before comparing.
 * @returns Predicate testing a single item.
 * @throws Error when the search string is invalid.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const isAdult = createFilter<{ age: number }, {}, {}>("age:>=:18");
 * assertEquals(isAdult({ age: 18 }), true);
 * assertEquals(isAdult({ age: 17 }), false);
 * ```
 */
export function createFilter<
    ITEM,
    CUSTOM_FILTERS extends Record<string, (item: ITEM) => boolean>,
    CUSTOM_FILTER_VALUE_MAPPERS extends Record<string, (key: string) => unknown>,
>(
    search?: string,
    customFilters = {} as CUSTOM_FILTERS,
    customFilterValueMappers = {} as CUSTOM_FILTER_VALUE_MAPPERS,
): (item: ITEM) => boolean {
    if (!search) {
        return () => true;
    }
    const conditions = search
        .split(",")
        .map((rawCondition) => parseCondition(rawCondition, customFilters, customFilterValueMappers));

    return (item) => {
        for (const condition of conditions) {
            if (condition.operator === "ENUM") {
                if (!customFilters[condition.key](item)) {
                    return false;
                }
                continue;
            }

            if (condition.isArrayKey) {
                const rawValues = getNestedPropertyArray(item, condition.key);
                if (Array.isArray(rawValues)) {
                    if (!testArrayCondition(condition, rawValues)) {
                        return false;
                    }
                    continue;
                }
            }

            if (!testCondition(condition, getNestedProperty(item, condition.key))) {
                return false;
            }
        }

        return true;
    };
}

/**
 * Filters items by a search string. See the module documentation for the syntax.
 *
 * @param items - Items to filter.
 * @param search - Search string. An empty search returns a copy of all items.
 * @param customFilters - Named predicates usable as bare keys in the search string.
 * @param customFilterValueMappers - Per-key mappers converting the raw string value before comparing.
 * @returns A new array with the matching items.
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 *
 * const groups = [{ persons: [{ age: 12 }, { age: 25 }] }, { persons: [{ age: 33 }] }];
 * assertEquals(filterItemsString(groups, "persons.*.age:*<:15"), [groups[0]]);
 * ```
 */
export function filterItemsString<
    ITEM,
    CUSTOM_FILTERS extends Record<string, (item: ITEM) => boolean>,
    CUSTOM_FILTER_VALUE_MAPPERS extends Record<string, (key: string) => unknown>,
>(
    items: readonly ITEM[],
    search?: string,
    customFilters = {} as CUSTOM_FILTERS,
    customFilterValueMappers = {} as CUSTOM_FILTER_VALUE_MAPPERS,
): ITEM[] {
    if (!search) {
        return [...items];
    }
    const filter = createFilter<
        ITEM,
        CUSTOM_FILTERS,
        CUSTOM_FILTER_VALUE_MAPPERS
    >(search, customFilters, customFilterValueMappers);

    return items.filter(filter);
}
