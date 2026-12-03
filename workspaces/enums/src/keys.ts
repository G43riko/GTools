/**
 * Enum representing keyboard key codes.
 *
 * This enum provides a set of constants for common keyboard keys,
 * using the standard key codes as defined by the Web API's KeyboardEvent.code property.
 *
 * @example
 * ```ts
 * // Check if a key press is the Enter key
 * function handleKeyDown(event: KeyboardEvent) {
 *   if (event.code === Keys.ENTER) {
 *     // Handle Enter key press
 *   }
 * }
 * ```
 */
export const Keys = {
    ARROW_UP: "ArrowUp",
    ARROW_DOWN: "ArrowDown",
    ARROW_LEFT: "ArrowLeft",
    ARROW_RIGHT: "ArrowRight",
    DELETE: "Delete",
    CONTROL: "ControlLeft",
    ALT: "AltLeft",
    SHIFT: "ShiftLeft",
    BACKSPACE: "Backspace",
    TAB: "Tab",
    PAGE_UP: "PageUp",
    PAGE_DOWN: "PageDown",
    ESCAPE: "Escape",
    SPACE: "Space",
    ENTER: "Enter",
    NUMPAD_ENTER: "NumpadEnter",
    NUMPAD_ADD: "NumpadAdd",
    NUMPAD_SUBSTRACT: "NumpadSubtract",
    NUMPAD_MULTIPLY: "NumpadMultiply",
    NUMPAD_DIVIDE: "NumpadDivide",
    A: "KeyA",
    B: "KeyB",
    C: "KeyC",
    D: "KeyD",
    E: "KeyE",
    F: "KeyF",
    G: "KeyG",
    H: "KeyH",
    I: "KeyI",
    J: "KeyJ",
    L: "KeyL",
    M: "KeyM",
    N: "KeyN",
    O: "KeyO",
    P: "KeyP",
    Q: "KeyQ",
    R: "KeyR",
    S: "KeyS",
    T: "KeyT",
    U: "KeyU",
    V: "KeyV",
    W: "KeyW",
    X: "KeyX",
    Y: "KeyY",
    Z: "KeyZ",

    DIGIT_1: "Digit1",
    DIGIT_2: "Digit2",
    DIGIT_3: "Digit3",
    DIGIT_4: "Digit4",
    DIGIT_5: "Digit5",
    DIGIT_6: "Digit6",
    DIGIT_7: "Digit7",
    DIGIT_8: "Digit8",
    DIGIT_9: "Digit9",
    DIGIT_0: "Digit0",
};

/** Keyboard key (`KeyboardEvent.key` value). */
export type Keys = (typeof Keys)[keyof typeof Keys];
/**
 * A class containing constants for keyboard key codes using the older numeric values.
 *
 * @deprecated Use the {@link Keys} enum instead, which uses the standard string codes
 * from KeyboardEvent.code that are more reliable across different keyboard layouts.
 */
export class KeysOld {
    /** Enter. */
    public static readonly ENTER = 13;
    /** Tab. */
    public static readonly TAB = 9;
    /** Key code of `W`. */
    public static readonly W = 87;
    /** Key code of `A`. */
    public static readonly A = 65;
    /** Key code of `S`. */
    public static readonly S = 83;
    /** Key code of `D`. */
    public static readonly D = 68;
    /** Key code of `Q`. */
    public static readonly Q = 81;
    /** Key code of `E`. */
    public static readonly E = 69;
    /** Key code of `F`. */
    public static readonly F = 70;
    /** Key code of the left Control key. */
    public static readonly LCONTROL = 17;
    /** Escape. */
    public static readonly ESCAPE = 27;
    /** Key code of the left Alt key. */
    public static readonly LALT = 18;
    /** Key code of the left Shift key. */
    public static readonly LSHIFT = 16;
    /** Space. */
    public static readonly SPACE = 32;
    /** Arrow up. */
    public static readonly ARROW_UP = 38;
    /** Arrow down. */
    public static readonly ARROW_DOWN = 40;
    /** Arrow right. */
    public static readonly ARROW_RIGHT = 39;
    /** Arrow left. */
    public static readonly ARROW_LEFT = 37;
}
