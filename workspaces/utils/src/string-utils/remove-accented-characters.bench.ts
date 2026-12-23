import {
    accentedCharacters,
    normalCharacters,
    removeAccentedCharacters,
    removeAccentedCharactersAlt,
} from "./remove-accented-characters.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

const characterMap: { [key: string]: string } = {};
for (let i = 0; i < accentedCharacters.length; i++) {
    characterMap[accentedCharacters[i]] = normalCharacters[i];
}

/** Previous implementation: split + map + join. */
function removeAccentedCharactersOld(word: string): string {
    if (!word) {
        return word;
    }

    return word.split("").map((char) => characterMap[char] || char).join("");
}

/** Original implementation: regex replace with `indexOf` lookup. */
function removeAccentedCharactersOlder(word: string): string {
    if (!word?.replace) {
        return word;
    }

    return word.replace(/./g, (e: string) => {
        const index = accentedCharacters.indexOf(e);

        return index >= 0 ? normalCharacters[index] : e;
    });
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const samples: [label: string, text: string][] = [
    ["accented only", accentedCharacters],
    ["mixed sentence", "Príliš žluťoučký kůň úpěl ďábelské ódy. Ça c'est très élégant!"],
    ["ascii only", "The quick brown fox jumps over the lazy dog. ".repeat(4)],
];

for (const [label, text] of samples) {
    const group = `removeAccentedCharacters (${label})`;
    Deno.bench(`removeAccentedCharacters old (${label})`, { group, baseline: true }, () => {
        removeAccentedCharactersOld(text);
    });
    Deno.bench(`removeAccentedCharacters older (${label})`, { group }, () => {
        removeAccentedCharactersOlder(text);
    });
    Deno.bench(`removeAccentedCharacters new (${label})`, { group }, () => {
        removeAccentedCharacters(text);
    });
}

Deno.bench("removeAccentedCharacters alt", { group: "removeAccentedCharacters" }, () => {
    removeAccentedCharactersAlt(accentedCharacters);
});
