import type { Listener, Observer } from "./observable-types.ts";
import { Observable } from "./observable.ts";

/** Observable that ignores notifications sent while it is already notifying. */
export class ObservableNonReentrant<T> extends Observable<T> {
    #locked = false;

    #assertUnlocked(): void {
        if (this.#locked) {
            throw new Error(`[ObservableNonReentrant] Cannot modify during notify`);
        }
    }
    /** Registers an observer; returns a function unregistering it. */
    public override register(observer: Observer<T>): () => void {
        this.#assertUnlocked();
        return super.register(observer);
    }

    /** Registers a listener; returns a function removing it. */
    public override subscribe(func: Listener<T>): () => void {
        this.#assertUnlocked();
        return super.subscribe(func);
    }

    /** Unregisters an observer. */
    public override unregister(observer: Observer<T>): void {
        this.#assertUnlocked();
        return super.unregister(observer);
    }

    /** Removes a listener. */
    public override unsubscribe(func: Listener<T>): void {
        this.#assertUnlocked();
        return super.unsubscribe(func);
    }

    /** Removes all content. */
    public override clear(): void {
        this.#assertUnlocked();
        super.clear();
    }
    /** Notifies all observers. */
    public override notifyAll(message: T): void {
        if (this.#locked) {
            throw new Error(`[ObservableNonReentrant] Cannot call notifyAll in notifyAll`);
        }
        this.#locked = true;
        try {
            super.notifyAll(message);
        } finally {
            this.#locked = false;
        }
    }
}
