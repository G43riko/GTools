import { Button, Keys, PointerType } from "@g43/enums";

/** Events carrying pressed buttons. */
export type PointerInputEvent = TouchEvent | PointerEvent | MouseEvent;

/** Returns the key of a keyboard event. */
export function extractKeyFromEvent(event: any): Keys {
    return event.code as Keys;
}

/** Whether the event key is one of `keys`. */
export function compareEventKey(event: KeyboardEvent, ...keys: Keys[]): boolean {
    return keys.includes(extractKeyFromEvent(event));
}

/** Type guard for touch events (safe where `TouchEvent` is not defined). */
export function isTouchEvent(event: Event): event is TouchEvent {
    return "TouchEvent" in globalThis && event instanceof TouchEvent;
}

/** Type guard for pointer events (safe where `PointerEvent` is not defined). */
export function isPointerEvent(event: Event): event is PointerEvent {
    return "PointerEvent" in globalThis && event instanceof PointerEvent;
}

/** Whether the event button is one of `buttons`. */
export function compareEventButton(event: PointerInputEvent, ...buttons: Button[]): boolean {
    return buttons.includes(extractButtonFromEvent(event));
}

/** `MouseEvent.button` values. */
const NativePointerButton = {
    NoButton: -1,
    Left: 0,
    Middle: 1,
    Right: 2,
    Unknown: 3,
};
/** `MouseEvent.button` values. */
export type NativePointerButton = (typeof NativePointerButton)[keyof typeof NativePointerButton];

/**
 * Short, human readable name of a key (`KeyA` → `A`, `Digit1` → `1`, `ControlLeft` → `CTRL`).
 *
 * @param key
 * @returns
 * ```ts
 * import {assertEquals} from "@std/assert";
 * import { Keys } from "@g43/enums";
 *
 * assertEquals(simplifyKey(Keys.A), "A"); // KeyA => A
 * assertEquals(simplifyKey(Keys.DIGIT_1), "1"); // Digit1 => 1
 * assertEquals(simplifyKey(Keys.CONTROL), "CTRL"); // ControlLeft => CTRL
 * assertEquals(simplifyKey(Keys.ALT), "ALT"); // AltLeft => ALT
 * assertEquals(simplifyKey(Keys.SHIFT), "SHIFT"); // ShiftLeft => SHIFT
 * ```
 */
export function simplifyKey(key: Keys): string {
    if (/Key[A-Z]/.test(key)) {
        return key.slice(3);
    }
    if (/Digit[0-9]/.test(key)) {
        return key.slice(5);
    }

    switch (key) {
        case Keys.CONTROL:
            return "CTRL";
        case Keys.ALT:
            return "ALT";
        case Keys.SHIFT:
            return "SHIFT";
        default:
            return key;
    }
}

/** Returns the pressed button of a pointer, mouse or touch event. */
export function extractButtonFromEvent(event: PointerInputEvent): Button;
/** Returns the pressed button of a pointer, mouse or touch event. */
export function extractButtonFromEvent(
    event: PointerInputEvent,
    allowUndefined: true,
): Button | unknown;
export function extractButtonFromEvent(
    event: PointerInputEvent,
    allowUndefined?: true,
): Button | unknown {
    if (isTouchEvent(event)) {
        return allowUndefined ? undefined : Button.UNKNOWN;
    }

    switch (event.button) {
        case NativePointerButton.NoButton:
            return Button.NO_BUTTON;
        case NativePointerButton.Left:
            return Button.LEFT;
        case NativePointerButton.Middle:
            return Button.MIDDLE;
        case NativePointerButton.Right:
            return Button.RIGHT;
        case NativePointerButton.Unknown:
            return allowUndefined ? undefined : Button.UNKNOWN;
        default:
            if (allowUndefined) {
                return undefined;
            }
            throw new Error(`Unknown button ${event.button}`);
    }
}

/** Maps `PointerEvent.pointerType` to {@link PointerType}. */
export function extractPointerTypeFromPointerEvent(event: PointerEvent): PointerType {
    switch (event.pointerType) {
        case "touch":
            return PointerType.TOUCH;
        case "mouse":
            return PointerType.MOUSE;
        case "pen":
            return PointerType.PEN;
        default:
            return PointerType.UNKNOWN;
    }
}
