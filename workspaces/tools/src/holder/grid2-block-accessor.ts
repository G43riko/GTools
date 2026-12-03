import type { SimpleVector2 } from "@g43/types";
import type { Grid2Holder } from "./2d/grid2-holder.ts";
import type { GridBlockItemFilter } from "./grid-filters.ts";

/** Access to a grid cell and its neighbours. */
export class Grid2BlockAccessor<T> {
    private readonly holder: Grid2Holder<T>;
    private readonly position: SimpleVector2;
    /** Creates a new `Grid2BlockAccessor`. */
    public constructor(
        holder: Grid2Holder<T>,
        position: SimpleVector2,
    ) {
        this.holder = holder;
        this.position = position;
    }

    /** Whether the value of the cell matches the filter. */
    public check(filter: GridBlockItemFilter<T>): boolean {
        return filter(this.holder.get(this.position.x, this.position.y) as T);
    }

    /** Returns the by offset. */
    public getByOffset(x = 0, y = 0): Grid2BlockAccessor<T> {
        return new Grid2BlockAccessor(this.holder, { x: this.position.x + x, y: this.position.y - y });
    }

    /** Top. */
    public get top(): Grid2BlockAccessor<T> {
        return this.getByOffset(0, -1);
    }

    /** Bottom. */
    public get bottom(): Grid2BlockAccessor<T> {
        return this.getByOffset(0, 1);
    }

    /** Left. */
    public get left(): Grid2BlockAccessor<T> {
        return this.getByOffset(-1, 0);
    }

    /** Right. */
    public get right(): Grid2BlockAccessor<T> {
        return this.getByOffset(1, 0);
    }
}
