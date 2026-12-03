/** Receiver of observable messages. */
export interface Observer<T> {
    /** Called with every message. */
    notify(message: T): void;
}
/** Function receiving observable messages. */
export type Listener<T> = (message: T) => void;
