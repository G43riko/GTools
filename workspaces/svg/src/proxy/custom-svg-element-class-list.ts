export class CustomSvgElementClassList implements DOMTokenList {
    [index: number]: string;

    private readonly classNames = new Array<string>();

    public get length(): number {
        return this.classNames.length;
    }

    public entries(): ArrayIterator<[number, string]> {
        return this.classNames.entries();
    }

    public values(): ArrayIterator<string> {
        return this.classNames.values();
    }

    public [Symbol.iterator](): any {
        return this.classNames[Symbol.iterator]();
    }
    public keys(): ArrayIterator<number> {
        return this.classNames.keys();
    }
    public contains(className: string): boolean {
        return this.classNames.includes(className);
    }

    public set value(value: string) {
        this.classNames.splice(0, this.classNames.length, ...value.split(" "));
    }

    public get value(): string {
        return this.classNames.join(" ");
    }

    public add(...tokens: string[]): void {
        this.classNames.push(...tokens);
    }

    public forEach(
        callbackfn: (value: string, key: number, parent: CustomSvgElementClassList & DOMTokenList) => void,
        thisArg?: unknown,
    ): void {
        this.classNames.forEach((item, index) => callbackfn(item, index, this), thisArg);
    }

    public item(index: number): string | null {
        return this.classNames[index] ?? null;
    }

    public remove(...tokens: string[]): void {
        this.classNames.splice(
            0,
            this.classNames.length,
            ...this.classNames.filter((className) => !tokens.includes(className)),
        );
    }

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
