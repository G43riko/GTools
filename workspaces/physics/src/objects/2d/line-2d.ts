import { SimpleVector, Vector2 } from "@g43/math";
import type { MinMax2D, ReadonlySimpleVector2 } from "@g43/types";
import type { Object2D } from "./object-2d.ts";

/**
 * Represents a 2D line segment defined by two points
 * @see https://github.com/schteppe/p2.js/blob/master/src/shapes/Line.js
 */
export class Line2D implements Object2D {
    /** First point. */
    public readonly pointA: ReadonlySimpleVector2;
    /** Second point. */
    public readonly pointB: ReadonlySimpleVector2;
    /** Array containing the two points that define the line segment */
    public readonly points: readonly [pointA: ReadonlySimpleVector2, pointB: ReadonlySimpleVector2];
    /** Vector representing the direction from pointA to pointB */
    public readonly direction: ReadonlySimpleVector2;

    /**
     * Creates a new Line2D instance
     * @param pointA The starting point of the line
     * @param pointB The ending point of the line
     */
    public constructor(
        pointA: ReadonlySimpleVector2,
        pointB: ReadonlySimpleVector2,
    ) {
        this.pointA = pointA;
        this.pointB = pointB;
        this.direction = SimpleVector.createReadonly2(
            this.pointB.x - this.pointA.x,
            this.pointB.y - this.pointA.y,
        );
        this.points = [
            this.pointA,
            this.pointB,
        ];
    }

    /** Gets the length of the line segment */
    public get length(): number {
        return Vector2.dist(this.pointA, this.pointB);
    }

    /**
     * Calculates the angle of the line segment relative to the positive x-axis
     * @returns The angle in radians
     */
    public angle(): number {
        return Math.atan2(
            this.pointB.y - this.pointA.y,
            this.pointB.x - this.pointA.x,
        );
    }

    /** Gets the radius of the smallest circle that contains the line segment */
    public get boundingRadius(): number {
        return this.length / 2;
    }

    /**
     * Creates a Line2D from an array of two points
     * @param array Array containing start and end points
     * @returns A new Line2D instance
     */
    public static fromArray(array: [start: ReadonlySimpleVector2, end: ReadonlySimpleVector2]): Line2D {
        return new Line2D(array[0], array[1]);
    }

    /**
     * Creates a Line2D from coordinates of two points
     * @param aX X-coordinate of the start point
     * @param aY Y-coordinate of the start point
     * @param bX X-coordinate of the end point
     * @param bY Y-coordinate of the end point
     * @returns A new Line2D instance
     */
    public static fromPoints(aX: number, aY: number, bX: number, bY: number): Line2D {
        return new Line2D(
            {
                x: aX,
                y: aY,
            },
            {
                x: bX,
                y: bY,
            },
        );
    }

    /**
     * Returns the clip point
     * @param sideVector Vector that traces the line
     * @param length Length to clip along side
     */
    public clip(sideVector: ReadonlySimpleVector2, length: number): Line2D | undefined {
        let dir = sideVector;
        dir = Vector2.normalize(dir);

        const near = Vector2.dot(dir, this.pointA) - length;
        const far = Vector2.dot(dir, this.pointB) - length;

        const results = [];
        if (near <= 0) {
            results.push(this.pointA);
        }
        if (far <= 0) {
            results.push(this.pointB);
        }

        if (near * far < 0) {
            const clipTime = near / (near - far);
            results.push(Vector2.sum(this.pointA, this.getDirection().mulNum(clipTime)));
        }
        if (results.length !== 2) {
            return;
        }

        return new Line2D(results[0], results[1]);
    }

    /**
     * Checks if a point is below the line
     * @param point The point to check
     * @returns True if the point is below the line, false otherwise
     */
    public below(point: ReadonlySimpleVector2): boolean {
        const above2 = (this.pointB.x - this.pointA.x) * (point.y - this.pointA.y) -
            (this.pointB.y - this.pointA.y) * (point.x - this.pointA.x);

        return above2 >= 0;
    }

    /**
     * Gets the direction vector of the line
     * @param result Optional vector to store the result
     * @returns The direction vector
     */
    public getDirection(result: Vector2 = new Vector2()): Vector2 {
        return Vector2.sub(this.pointB, this.pointA, result);
    }

    /**
     * Gets an array containing the line's points
     * @returns Array of the line's start and end points
     */
    public getPoints(): ReadonlySimpleVector2[] {
        return [this.pointA, this.pointB];
    }

    /**
     * Gets the normal vector of the line
     * @param result Optional vector to store the result
     * @returns The normalized normal vector
     */
    public getNormal(result: Vector2 = new Vector2()): Vector2 {
        return Vector2.normalize(this.getDirection(result).perpendicular(), result);
    }

    /** Gets the moment of inertia of the line segment */
    public get momentOfInertia(): number {
        return this.length ** 2 / 12;
    }

    /**
     * Converts the line to its axis-aligned bounding box
     * @returns The minimum and maximum coordinates of the bounding box
     */
    public toMinMax(): MinMax2D {
        return {
            min: Vector2.min(this.pointA, this.pointB),
            max: Vector2.max(this.pointA, this.pointB),
        };
    }
}
