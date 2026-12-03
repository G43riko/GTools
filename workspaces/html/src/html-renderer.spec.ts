import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { escapeHtml } from "./escape-html.ts";
import { renderPage } from "./html-renderer.ts";

describe("renderPage", () => {
    it("renders defaults", () => {
        const page = renderPage("<p>x</p>");
        expect(page).toContain('<html lang="en">');
        expect(page).toContain('<meta charset="UTF-8">');
        expect(page).toContain("<title>Document</title>");
        expect(page).toContain("<p>x</p>");
        expect(page).not.toContain("tailwind");
    });

    it("applies options and escapes them", () => {
        const page = renderPage("", {
            title: "<script>",
            language: 'sk" x="',
            encoding: "ISO-8859-2",
            includeTailwind: true,
        });
        expect(page).toContain("<title>&lt;script&gt;</title>");
        expect(page).toContain('<html lang="sk&quot; x=&quot;">');
        expect(page).toContain('<meta charset="ISO-8859-2">');
        expect(page).toContain("@tailwindcss/browser@4");
    });
});

describe("escapeHtml", () => {
    it("escapes special characters only", () => {
        expect(escapeHtml("plain")).toBe("plain");
        expect(escapeHtml("a<b>&\"'")).toBe("a&lt;b&gt;&amp;&quot;&#39;");
        expect(escapeHtml("")).toBe("");
    });
});
