# AGENTS.md: @g43/enums

Constants shared by the packages. General rules: [root AGENTS.md](../../AGENTS.md).
[API index](../../documentation/api/enums.md).

## Contents

`Keys`, `Button`, `PointerType` (input), `Direction4/6/7`, `Directions4/6/7`, `Direction7Bit`, `Origin` (space),
`DurationUnit`, `DistanceUnit`, `DistanceUnitGroups` (units), `Days`, `HttpStatusCodes`.

Functions working with them are in `utils`: `input-utils`, `direction-utils`, `origin-utils`, `duration-utils`,
`distance-utils`, `parser-utils`.

## Pattern

TypeScript `enum` is forbidden (`erasableSyntaxOnly`). Use:

```ts
/** Description. */
export const Season = { SUMMER: "SUMMER", WINTER: "WINTER" } as const;
/** Type of {@link Season} values. */
export type Season = (typeof Season)[keyof typeof Season];
```

Most existing constants lack `as const`, so their types are only `string` or `number` and do not check anything (see
[TODO.md](../../TODO.md#enums)).

## Traps

- `Keys` contains `KeyboardEvent.code` values (`"KeyA"`), not `key`. `KeysOld` is deprecated.
- `Button.UNKNOWN` is −1, `NO_BUTTON` −2.
- `Direction6.FRONT` points to −z, while `SimpleVector.FORWARD_3` in `math` is +z.
