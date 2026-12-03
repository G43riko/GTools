const accentedLowerCharacters = "ąàáäâãåæăćčĉďęèéëêĝĥìíïîĵłľńňòóöőôõðøśșşšŝťțţŭùúüűûñÿýçżźž";
const normalLowerCharacters = "aaaaaaaaacccdeeeeeghiiiijllnnoooooooossssstttuuuuuunyyczzz";

/**
 * String of unaccented characters (lowercase + uppercase) that correspond
 * to each character in {@link accentedCharacters} at the same position.
 */
export const normalCharacters = normalLowerCharacters + normalLowerCharacters.toUpperCase();

/**
 * String of accented characters (lowercase + uppercase) that are mapped
 * to their plain equivalents in {@link normalCharacters}.
 */
export const accentedCharacters = accentedLowerCharacters + accentedLowerCharacters.toUpperCase();

const characterMap: Record<string, string | undefined> = {};

for (let i = 0; i < accentedCharacters.length; i++) {
    characterMap[accentedCharacters[i]] = normalCharacters[i];
}

/**
 * Replaces accented characters in a string with their plain ASCII equivalents.
 *
 * @param word - The input string that may contain accented characters.
 * @returns The string with all recognised accented characters replaced.
 *          Returns the original value unchanged when it is falsy (e.g. empty string).
 *
 * @example
 * ```ts
 * import { assertEquals } from "@std/assert";
 * import { removeAccentedCharacters } from "./remove-accented-characters.ts";
 *
 * assertEquals(removeAccentedCharacters("café"), "cafe");
 * assertEquals(removeAccentedCharacters("naïve"), "naive");
 * ```
 */
export function removeAccentedCharacters(word: string): string {
    if (!word) {
        return word;
    }

    // Scan char codes and only slice/concatenate around replaced characters.
    // ASCII-only input is returned as-is without any allocation (see remove-accented-characters.bench.ts).
    let result = "";
    let last = 0;
    for (let i = 0; i < word.length; i++) {
        if (word.charCodeAt(i) < 128) {
            continue;
        }
        const replacement = characterMap[word[i]];
        if (replacement !== undefined) {
            result += word.slice(last, i) + replacement;
            last = i + 1;
        }
    }

    return last === 0 ? word : result + word.slice(last);
}

export const removeAccentedCharactersAlt = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "");