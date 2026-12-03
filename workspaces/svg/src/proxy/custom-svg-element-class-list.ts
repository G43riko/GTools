/** DOM-free `DOMTokenList` implementation used by `CustomSvgElement`. */
export class CustomSvgElementClassList implements DOMTokenList {
    /** Index. */
    [index: number]: string;

    private readonly classNames = new Array<string>();

    /** Number of items. */
    public get length(): number {
        return this.classNames.length;
    }

    /** Iterates entries. */
    public entries(): ArrayIterator<[number, string]> {
        return this.classNames.entries();
    }

    /** Iterates values. */
    public values(): ArrayIterator<string> {
        return this.classNames.values();
    }

    /** Iterates the class names. */
    public [Symbol.iterator](): any {
        return this.classNames[Symbol.iterator]();
    }
    /** Iterates keys. */
    public keys(): ArrayIterator<number> {
        return this.classNames.keys();
    }
    /** Whether the class name is present. */
    public contains(className: string): boolean {
        return this.classNames.includes(className);
    }

    /** Sets the value. */
    public set value(value: string) {
        this.classNames.splice(0, this.classNames.length, ...value.split(" "));
    }

    public get value(): string {
        return this.classNames.join(" ");
    }

    /** Adds a vector component-wise. */
    public add(...tokens: string[]): void {
        this.classNames.push(...tokens);
    }

    /** Calls `callback` for every item. */
    public forEach(
        callbackfn: (value: string, key: number, parent: CustomSvgElementClassList & DOMTokenList) => void,
        thisArg?: unknown,
    ): void {
        this.classNames.forEach((item, index) => callbackfn(item, index, this), thisArg);
    }

    /** Returns the item at the index. */
    public item(index: number): string | null {
        return this.classNames[index] ?? null;
    }

    /** Removes the class names. */
    public remove(...tokens: string[]): void {
        this.classNames.splice(
            0,
            this.classNames.length,
            ...this.classNames.filter((className) => !tokens.includes(className)),
        );
    }

    /** Replaces a class name; returns whether it was present. */
    public replace(token: string, newToken: string): boolean {
        const index = this.classNames.indexOf(token);
        if (index < 0) {
            return false;
        }
        this.classNames[index] = newToken;
        return true;
    }

    /**
     * Like `DOMTokenList.supports` of `classList`, which has no supported tokens list.
     *
     * @throws TypeError always.
     */
    public supports(_token: string): boolean {
        throw new TypeError("classList has no supported tokens");
    }

    /**
     * Adds the token when missing, removes it when present; `force` adds (`true`) or removes (`false`) it.
     * (Used to do nothing and always return `false`.)
     *
     * @returns Whether the token is present afterwards.
     */
    public toggle(token: string, force?: boolean): boolean {
        const present = this.classNames.includes(token);
        const shouldBePresent = force ?? !present;
        if (shouldBePresent && !present) {
            this.add(token);
        } else if (!shouldBePresent && present) {
            this.remove(token);
        }

        return shouldBePresent;
    }
}
