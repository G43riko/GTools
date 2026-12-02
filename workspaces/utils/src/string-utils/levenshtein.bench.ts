import { levenshtein } from "./levenshtein.ts";

// ---------------------------------------------------------------------------
// Previous implementations kept as baselines
// ---------------------------------------------------------------------------

/** Previous implementation: full (m+1)×(n+1) matrix of JS arrays. */
function levenshteinOld(a: string, b: string): number {
    const c = a.length + 1;
    const d = b.length + 1;
    const r = Array(c);
    for (let i = 0; i < c; ++i) r[i] = Array(d);
    for (let i = 0; i < c; ++i) r[i][0] = i;
    for (let j = 0; j < d; ++j) r[0][j] = j;
    for (let i = 1; i < c; ++i) {
        for (let j = 1; j < d; ++j) {
            const s = a[i - 1] === b[j - 1] ? 0 : 1;
            r[i][j] = Math.min(
                r[i - 1][j] + 1,
                r[i][j - 1] + 1,
                r[i - 1][j - 1] + s,
            );
        }
    }
    return r[a.length][b.length];
}

/** Earlier candidate: two rows, but freshly allocated `Int32Array`s on every call. */
function levenshteinAllocatingRows(a: string, b: string): number {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const [s1, s2, len1, len2] = m <= n ? [a, b, m, n] : [b, a, n, m];
    let prev = new Int32Array(len2 + 1);
    let curr = new Int32Array(len2 + 1);
    for (let j = 0; j <= len2; j++) prev[j] = j;
    for (let i = 1; i <= len1; i++) {
        curr[0] = i;
        const code = s1.charCodeAt(i - 1);
        for (let j = 1; j <= len2; j++) {
            if (code === s2.charCodeAt(j - 1)) {
                curr[j] = prev[j - 1];
            } else {
                const del = prev[j];
                const ins = curr[j - 1];
                const sub = prev[j - 1];
                curr[j] = 1 + (del < ins ? (del < sub ? del : sub) : (ins < sub ? ins : sub));
            }
        }
        const tmp = prev;
        prev = curr;
        curr = tmp;
    }
    return prev[len2];
}

// ---------------------------------------------------------------------------
// Benchmarks
// ---------------------------------------------------------------------------

const samples: [label: string, a: string, b: string][] = [
    ["words", "kitten", "sitting"],
    ["short", "I am the most expensive and the best IDE on the world", "the"],
    ["similar", "The quick brown fox jumps over the lazy dog", "The quick brown cat jumps over the lazy dog"],
    ["long", "The quick brown fox jumps over the lazy dog".repeat(100), "jumped over the lazy"],
];

for (const [label, a, b] of samples) {
    const group = `levenshtein (${label})`;
    Deno.bench(`levenshtein old (${label})`, { group, baseline: true }, () => {
        levenshteinOld(a, b);
    });
    Deno.bench(`levenshtein allocating rows (${label})`, { group }, () => {
        levenshteinAllocatingRows(a, b);
    });
    Deno.bench(`levenshtein new (${label})`, { group }, () => {
        levenshtein(a, b);
    });
}
