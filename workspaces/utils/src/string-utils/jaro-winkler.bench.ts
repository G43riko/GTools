import { jaroWinkler } from "./jaro-winkler.ts";

// ---------------------------------------------------------------------------
// Previous implementation kept as baseline.
//
// NOTE: it computed transpositions incorrectly (always 0), so it is faster to be
// wrong in some cases; it is kept only to compare speed with the original code.
// ---------------------------------------------------------------------------

function jaroWinklerOld(s1: string, s2: string): number {
    const matchDistance = Math.floor(Math.max(s1.length, s2.length) / 2) - 1;

    // getMatchingCharacters
    const matchedS2 = Array(s2.length).fill(false);
    const m: string[] = [];
    for (let i = 0; i < s1.length; i++) {
        const start = Math.max(0, i - matchDistance);
        const end = Math.min(i + matchDistance + 1, s2.length);
        for (let j = start; j < end; j++) {
            if (!matchedS2[j] && s1[i] === s2[j]) {
                m.push(s1[i]);
                matchedS2[j] = true;
                break;
            }
        }
    }

    // getTranspositions
    const s1Matches = [];
    const s2Matches = [];
    const matchedS2b = Array(s2.length).fill(false);
    for (let i = 0; i < s1.length; i++) {
        const start = Math.max(0, i - matchDistance);
        const end = Math.min(i + matchDistance + 1, s2.length);
        for (let j = start; j < end; j++) {
            if (!matchedS2b[j] && s1[i] === s2[j]) {
                s1Matches.push(s1[i]);
                s2Matches.push(s2[j]);
                matchedS2b[j] = true;
                break;
            }
        }
    }
    let t = 0;
    for (let i = 0; i < s1Matches.length; i++) {
        if (s1Matches[i] !== s2Matches[i]) t++;
    }

    const mLen = m.length;
    if (mLen === 0) return 0;
    const jaro = (mLen / s1.length + mLen / s2.length + (mLen - t / 2) / mLen) / 3;

    let prefix = 0;
    for (; prefix < 4; prefix++) {
        if (s1[prefix] !== s2[prefix]) break;
    }

    return jaro + prefix * 0.1 * (1 - jaro);
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const pairs: [string, string][] = [
    ["martha", "marhta"], // classic example, short, many matches
    ["dixon", "dicksonx"], // moderate mismatch
    ["CRATE", "TRACE"], // anagram-like, lots of transpositions
    [
        "The quick brown fox jumps over the lazy dog",
        "The slow green turtle crawls under the lazy cat",
    ], // long strings
    ["", "nonempty"], // edge: one empty
    ["identical", "identical"], // edge: same string
];

Deno.bench("jaroWinkler old", { group: "jaroWinkler", baseline: true }, () => {
    for (const [s1, s2] of pairs) jaroWinklerOld(s1, s2);
});
Deno.bench("jaroWinkler new", { group: "jaroWinkler" }, () => {
    for (const [s1, s2] of pairs) jaroWinkler(s1, s2);
});

const [longA, longB] = pairs[3];
Deno.bench("jaroWinkler old (long)", { group: "jaroWinkler (long)", baseline: true }, () => {
    jaroWinklerOld(longA, longB);
});
Deno.bench("jaroWinkler new (long)", { group: "jaroWinkler (long)" }, () => {
    jaroWinkler(longA, longB);
});
