# `@g43/enums` API index

> Snapshot of every public export, generated from `deno doc workspaces/enums/src/index.ts`. Run that command for the
> live truth (full JSDoc, parameters, examples). Rules and gotchas:
> [`workspaces/enums/AGENTS.md`](../../workspaces/enums/AGENTS.md).

## [`button.ts`](../../workspaces/enums/src/button.ts)

- `const Button: { LEFT: number; MIDDLE: number; RIGHT: number; BACK: number; FORWARD: number; UNKNOWN; NO_BUTTON; }`:
  Represents mouse button identifiers.
- `type Button = (typeof Button)[keyof typeof Button]`: Pointer button.

## [`days.ts`](../../workspaces/enums/src/days.ts)

- `const Days: { MON: string; TUE: string; WED: string; THU: string; FRI: string; SAT: string; SUN: string; }`: Enum
  representing the days of the week.
- `type Days = (typeof Days)[keyof typeof Days]`: Day of the week.

## [`directions.ts`](../../workspaces/enums/src/directions.ts)

- `const Direction7: { UP: string; LEFT: string; CENTER: string; DOWN: string; RIGHT: string; FRONT: string; BACK: string; }`:
  Enum representing seven directions in 3D space.
- `type Direction7 = (typeof Direction7)[keyof typeof Direction7]`: One of the 6 axis directions in space or `NONE`.
- `const Direction7Bit: Readonly<Record<Direction7, number>>`: A mapping of Direction7 values to bit flags.
- `const Direction6: { UP: string; LEFT: string; DOWN: string; RIGHT: string; FRONT: string; BACK: string; }`: Enum
  representing six directions in 3D space.
- `type Direction6 = (typeof Direction6)[keyof typeof Direction6]`: One of the 6 axis directions in space.
- `const Direction4: { UP: string; LEFT: string; DOWN: string; RIGHT: string; }`: Enum representing the four cardinal
  directions.
- `type Direction4 = (typeof Direction4)[keyof typeof Direction4]`: One of the 4 directions in a plane.
- `const Directions7: readonly Direction7[]`: Contains UP, LEFT, DOWN, RIGHT, FRONT, BACK, CENTER
- `const Directions6: readonly Direction6[]`: Contains UP, LEFT, DOWN, RIGHT, FRONT, BACK
- `const Directions4: readonly Direction4[]`: Contains UP, LEFT, DOWN, RIGHT

## [`distance-unit.ts`](../../workspaces/enums/src/distance-unit.ts)

- `const DistanceUnit: { MM: string; CM: string; M: string; KM: string; IN: string; FT: string; YD: string; MI: string; NM: string; FL: string; LY: string; AU: string; PC: string; }`:
  Unit of length.
- `type DistanceUnit = (typeof DistanceUnit)[keyof typeof DistanceUnit]`: Unit of length.
- `const DistanceUnitGroups: { metric: any[]; imperial: any[]; nautical: any[]; astronomical: any[]; }`: Distance units
  grouped by unit system.

## [`duration-unit.ts`](../../workspaces/enums/src/duration-unit.ts)

- `const DurationUnit: { MS: string; S: string; M: string; H: string; D: string; W: string; Y: string; }`: Unit of time.
- `type DurationUnit = (typeof DurationUnit)[keyof typeof DurationUnit]`: Unit of time.

## [`http-status-codes.ts`](../../workspaces/enums/src/http-status-codes.ts)

- `const HttpStatusCodes: { CONTINUE: number; SWITCHING_PROTOCOLS: number; OK: number; CREATED: number; ACCEPTED: number; NON_AUTHORITATIVE_INFORMATION: number; NO_CONTENT: number; RESET_CONTENT: number; PARTIAL_CONTENT: number; MULTIPLE_CHOICES: number; MOVED...`:
  Common HTTP status codes.
- `type HttpStatusCodes = (typeof HttpStatusCodes)[keyof typeof HttpStatusCodes]`: Common HTTP status codes.

## [`keys.ts`](../../workspaces/enums/src/keys.ts)

- `const Keys: { ARROW_UP: string; ARROW_DOWN: string; ARROW_LEFT: string; ARROW_RIGHT: string; DELETE: string; CONTROL: string; ALT: string; SHIFT: string; BACKSPACE: string; TAB: string; PAGE_UP: string; PAGE_DOWN: string; ESCAPE: string; SPACE: string; ENTE...`:
  Enum representing keyboard key codes.
- `type Keys = (typeof Keys)[keyof typeof Keys]`: Keyboard key (`KeyboardEvent.key` value).

### `class KeysOld`

**Deprecated.** A class containing constants for keyboard key codes using the older numeric values.

- **Static**
  - `ENTER: number`
  - `TAB: number`
  - `W: number`
  - `A: number`
  - `S: number`
  - `D: number`
  - `Q: number`
  - `E: number`
  - `F: number`
  - `LCONTROL: number`
  - `ESCAPE: number`
  - `LALT: number`
  - `LSHIFT: number`
  - `SPACE: number`
  - `ARROW_UP: number`
  - `ARROW_DOWN: number`
  - `ARROW_RIGHT: number`
  - `ARROW_LEFT: number`

## [`origin.ts`](../../workspaces/enums/src/origin.ts)

- `const Origin: { TR: string; CENTER: string; TL: string; BR: string; BL: string; T: string; L: string; R: string; B: string; }`:
  Represents the origin points commonly used for alignment or positioning.
- `type Origin = (typeof Origin)[keyof typeof Origin]`: Anchor point of a box (e.g. `TOP_LEFT`, `CENTER`).

## [`pointer-type.ts`](../../workspaces/enums/src/pointer-type.ts)

- `const PointerType: { TOUCH: string; MOUSE: string; PEN: string; UNKNOWN: string; }`: Kind of pointer device.
- `type PointerType = (typeof PointerType)[keyof typeof PointerType]`: Kind of pointer device.
