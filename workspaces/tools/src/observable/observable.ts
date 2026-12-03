import type { Listener, Observer } from "./observable-types.ts";

/**
 * Single event Observable
 */
export class Observable<T> {
    readonly #observers: Observer<T>[] = [];
    readonly #subscriptions: Listener<T>[] = [];

    /** Registers an observer; returns a function unregistering it. */
    public register(observer: Observer<T>): () => void {
        this.#observers.push(observer);

        return () => this.unregister(observer);
    }

    /** Registers a listener; returns a function removing it. */
    public subscribe(func: Listener<T>): () => void {
        this.#subscriptions.push(func);

        return () => this.unsubscribe(func);
    }

    /** Unregisters an observer. */
    public unregister(observer: Observer<T>): void {
        const i = this.#observers.indexOf(observer);
        if (i !== -1) {
            this.#observers.splice(i, 1);
        }
    }

    /** Removes a listener. */
    public unsubscribe(func: Listener<T>): void {
        const i = this.#subscriptions.indexOf(func);
        if (i !== -1) {
            this.#subscriptions.splice(i, 1);
        }
    }

    /** Notifies all observers. */
    public notifyAll(message: T): void {
        const observers = this.#observers;
        for (let i = 0; i < observers.length; i++) {
            observers[i].notify(message);
        }
        const subscriptions = this.#subscriptions;
        for (let i = 0; i < subscriptions.length; i++) {
            subscriptions[i](message);
        }
    }

    /** Removes all content. */
    public clear(): void {
        this.#observers.length = 0;
        this.#subscriptions.length = 0;
    }
}
