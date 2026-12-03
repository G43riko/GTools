/**
 * Counts rendered frames and reports frames per second.
 *
 * Call {@link FpsCounter.tick} once per frame and {@link FpsCounter.cleanUp} when done,
 * otherwise the internal interval keeps the process alive.
 *
 * @example
 * ```ts
 * import { assert } from "@std/assert";
 *
 * const counter = new FpsCounter();
 * counter.tick();
 * assert(counter.getFps() > 0); // estimated until the first full second is measured
 * counter.cleanUp();
 * ```
 */
export class FpsCounter {
    private readonly interval = setInterval(() => this.onSecond(), 1000);
    private tickCounter = 0;
    private lastFps = 0;
    private measured = false;
    private readonly startTime = performance.now();

    /**
     * Increments the internal tick counter used for FPS calculation.
     * Should be called once per frame.
     */
    public tick(): void {
        this.tickCounter++;
    }

    /**
     * Returns the current frames per second (FPS) value.
     *
     * During the first second (before any full second was measured) an estimate is returned,
     * computed from the ticks counted so far and the elapsed time.
     *
     * @returns The number of frames processed in the last second
     */
    public getFps(): number {
        if (!this.measured && this.tickCounter > 0) {
            const elapsedSeconds = (performance.now() - this.startTime) / 1000;

            return elapsedSeconds > 0 ? Math.round(this.tickCounter / elapsedSeconds) : this.tickCounter;
        }

        return this.lastFps;
    }

    /** Called on second. */
    private onSecond(): void {
        this.lastFps = this.tickCounter;
        this.tickCounter = 0;
        this.measured = true;
    }

    /**
     * Cleans up resources by clearing the internal timer interval.
     * Should be called when the FPS counter is no longer needed.
     */
    public cleanUp(): void {
        clearInterval(this.interval);
    }
}
