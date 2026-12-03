import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { createFilter, filterItemsString } from "./filter-utils.ts";

describe("createFilter", () => {
    const items = [
        { id: 1, name: "Alice", age: 20, nested: { score: 5 } },
        { id: 2, name: "Bob", age: 30, nested: { score: 10 } },
        { id: 3, name: "alice", age: 40, nested: { score: 15 } },
    ];

    it("returns always-true filter when search is empty", () => {
        const filter = createFilter();
        expect(filter({})).toBe(true);
    });

    it("EQ operator (case-insensitive, string compare)", () => {
        const filter = createFilter("name:alice");
        expect(filter(items[0])).toBe(true);
        expect(filter(items[2])).toBe(true);
        expect(filter(items[1])).toBe(false);
    });

    it("EQ numeric string still compared as string", () => {
        const filter = createFilter("age:20");
        expect(filter(items[0])).toBe(true);
        expect(filter(items[1])).toBe(false);
    });

    it("GT operator", () => {
        const filter = createFilter("age:GT:25");
        expect(filter(items[0])).toBe(false);
        expect(filter(items[1])).toBe(true);
        expect(filter(items[2])).toBe(true);
    });

    it("LT operator", () => {
        const filter = createFilter("age:LT:30");
        expect(filter(items[0])).toBe(true);
        expect(filter(items[1])).toBe(false);
        expect(filter(items[2])).toBe(false);
    });

    it("numeric comparison throws when non-number provided to GT/LT", () => {
        expect(() => createFilter("age:GT:xxx")).toThrow("Invalid value for 'age'");
    });

    it("nested property resolution works", () => {
        const filter = createFilter("nested.score:GT:7");
        expect(filter(items[0])).toBe(false);
        expect(filter(items[1])).toBe(true);
        expect(filter(items[2])).toBe(true);
    });

    it("ENUM operator triggers custom filter", () => {
        const customFilters = {
            premium: (item: any) => item.age > 25,
        };

        const filter = createFilter("premium", customFilters);

        expect(filter(items[0])).toBe(false);
        expect(filter(items[1])).toBe(true);
        expect(filter(items[2])).toBe(true);
    });

    it("ENUM operator fails when custom filter missing", () => {
        expect(() => createFilter("unknownFilter")).toThrow(
            "'unknownFilter' is not a custom filter",
        );
    });

    it("customFilterValueMappers modify the parsed value", () => {
        const mapper = {
            age: (v: string) => Number(v) + 5,
        };

        const filter = createFilter("age:GT:20", {}, mapper);

        // becomes GT 25
        expect(filter({ age: 24 })).toBe(false);
        expect(filter({ age: 26 })).toBe(true);
    });

    it("invalid operator throws error", () => {
        expect(() => createFilter("age:WTF:20")).toThrow("Invalid operator 'WTF'");
    });

    it("invalid filter format throws", () => {
        expect(() => createFilter("a:b:c:d")).toThrow("Invalid filter");
    });
});

describe("filterItemsString", () => {
    const items = [
        { id: 1, age: 10 },
        { id: 2, age: 20 },
        { id: 3, age: 30 },
    ];
    describe("filter nested properties", () => {
        const GROUP_A = {
            persons: [{ age: 12 }, { age: 25 }],
        };
        const GROUP_B = {
            persons: [{ age: 33 }, { age: 45 }],
        };
        const groups = [GROUP_A, GROUP_B];
        it("should test default operator", () => {
            expect(filterItemsString(groups, "persons.*.age:<:10")).toEqual([]);
            expect(filterItemsString(groups, "persons.*.age:<:15")).toEqual([]);
            expect(filterItemsString(groups, "persons.*.age:<:34")).toEqual([
                GROUP_A,
            ]);
            expect(filterItemsString(groups, "persons.*.age:<:50")).toEqual([
                GROUP_A,
                GROUP_B,
            ]);
        });

        it("should test EVERY operator", () => {
            expect(filterItemsString(groups, "persons.*.age:&<:10")).toEqual([]);
            expect(filterItemsString(groups, "persons.*.age:&<:15")).toEqual([]);
            expect(filterItemsString(groups, "persons.*.age:&<:34")).toEqual([
                GROUP_A,
            ]);
            expect(filterItemsString(groups, "persons.*.age:&<:50")).toEqual([
                GROUP_A,
                GROUP_B,
            ]);
        });

        it("should test SOME operator", () => {
            expect(filterItemsString(groups, "persons.*.age:*<:10")).toEqual([]);
            expect(filterItemsString(groups, "persons.*.age:*<:15")).toEqual([
                GROUP_A,
            ]);
            expect(filterItemsString(groups, "persons.*.age:*<:34")).toEqual([
                GROUP_A,
                GROUP_B,
            ]);
            expect(filterItemsString(groups, "persons.*.age:*<:50")).toEqual([
                GROUP_A,
                GROUP_B,
            ]);
        });

        it("should test NONE operator", () => {
            expect(filterItemsString(groups, "persons.*.age:!<:10")).toEqual([
                GROUP_A,
                GROUP_B,
            ]);
            expect(filterItemsString(groups, "persons.*.age:!<:15")).toEqual([
                GROUP_B,
            ]);
            expect(filterItemsString(groups, "persons.*.age:!<:34")).toEqual([]);
            expect(filterItemsString(groups, "persons.*.age:!<:50")).toEqual([]);
        });
    });

    it("returns all items when search is empty", () => {
        expect(filterItemsString(items)).toEqual(items);
    });

    it("filters using createFilter logic", () => {
        const result = filterItemsString(items, "age:GT:15");
        expect(result).toEqual([
            { id: 2, age: 20 },
            { id: 3, age: 30 },
        ]);
    });

    it("works with custom filters", () => {
        const custom = {
            // all ages are even, so filter by "tens digit is even"
            evenTens: (item: { age: number }) => (item.age / 10) % 2 === 0,
        };

        const result = filterItemsString(items, "evenTens", custom);
        expect(result).toEqual([{ id: 2, age: 20 }]);
        // custom filters combine with other conditions
        expect(filterItemsString(items, "evenTens,age:>:25", custom)).toEqual([]);
    });
});

describe("createFilter typeof", () => {
    const items = [
        { value: "text" },
        { value: 42 },
        { value: true },
        { value: undefined },
        { value: { nested: 1 } },
        { value: () => 1 },
        { value: 10n },
    ];

    it("TYPEOF matches the value type", () => {
        expect(filterItemsString(items, "value:TYPEOF:string")).toEqual([items[0]]);
        expect(filterItemsString(items, "value:TYPEOF:number")).toEqual([items[1]]);
        expect(filterItemsString(items, "value:TO:boolean")).toEqual([items[2]]);
        expect(filterItemsString(items, "value:TO:undefined")).toEqual([items[3]]);
        expect(filterItemsString(items, "value:typeof:object")).toEqual([items[4]]);
        expect(filterItemsString(items, "value:TYPEOF:function")).toEqual([items[5]]);
        expect(filterItemsString(items, "value:TYPEOF:bigint")).toEqual([items[6]]);
    });

    it("TYPEOF works on array keys with match characters", () => {
        const groups = [{ list: [{ v: 1 }, { v: "a" }] }, { list: [{ v: 2 }] }];
        expect(filterItemsString(groups, "list.*.v:TYPEOF:number")).toEqual([groups[1]]);
        expect(filterItemsString(groups, "list.*.v:*TYPEOF:string")).toEqual([groups[0]]);
        expect(filterItemsString(groups, "list.*.v:!TYPEOF:string")).toEqual([groups[1]]);
    });

    it("throws for unknown typeof values", () => {
        expect(() => createFilter("value:TYPEOF:array")).toThrow("Invalid value");
    });

    it("throws for unknown operators and malformed filters", () => {
        expect(() => createFilter("value:XX:1")).toThrow("Invalid operator");
        expect(() => createFilter("a:b:c:d")).toThrow("Invalid filter");
        expect(() => createFilter("unknown")).toThrow("is not a custom filter");
        expect(() => createFilter("value:>:abc")).toThrow("Invalid value");
    });
});
