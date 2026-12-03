/** Constructor of `T`. */
export type Type<T> = {
    new (...args: any[]): T;
};
