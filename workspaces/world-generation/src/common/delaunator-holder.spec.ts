import { expect } from "@std/expect";
import { describe, it } from "@std/testing/bdd";
import Delaunator from "delaunator";
import { DelaunatorHolder } from "./delaunator-holder.ts";
import type { GraphCellId, GraphVertexId } from "./graph-holder.ts";
import { JitterGrid } from "./jitter-grid.ts";
import { Voronoi } from "./voronoi/voronoi.ts";

// a square with a point in the middle: 4 triangles around vertex 4
const square = () => new DelaunatorHolder(new Delaunator([0, 0, 10, 0, 10, 10, 0, 10, 5, 5]));

describe("DelaunatorHolder", () => {
    it("can be constructed (vertices used to be initialized before the triangulation)", () => {
        const holder = square();
        expect(holder.vertices).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, {
            x: 5,
            y: 5,
        }]);
        expect(holder.triangleIndices.length).toBe(12);
        expect(holder.getHullVertices().length).toBe(4);
        expect(holder.isHull(0 as GraphVertexId)).toBe(true);
        expect(holder.isHull(4 as GraphVertexId)).toBe(false);
        expect(holder.getVertex(4 as GraphVertexId)).toEqual({ x: 5, y: 5 });
    });

    it("adjacency of the center vertex", () => {
        const holder = square();
        const center = 4 as GraphVertexId;
        expect(holder.getAdjacentTrianglesIndices(center).length).toBe(4);
        expect(holder.getAdjacentVerticesOf(center).length).toBe(4);
        expect(holder.getAdjacentTriangleCenters(center).length).toBe(4);
        const halfEdges = holder.getVertexHalfEdges(center);
        expect(halfEdges.length).toBe(4);
        // midpoints of edges to the corners, sorted by angle
        const angles = halfEdges.map((point) => Math.atan2(point.y - 5, point.x - 5));
        expect([...angles].sort((a, b) => a - b)).toEqual(angles);
    });

    it("triangle helpers", () => {
        const holder = square();
        const centers = holder.getTriangleCenters();
        expect(centers.length).toBe(4);
        expect(holder.getTriangleCenter(0 as GraphCellId)).toEqual(centers[0]);
        const vertices = holder.getTriangleVertices(0 as GraphCellId);
        expect(holder.getTriangleCenter(0 as GraphCellId)).toEqual({
            x: (vertices[0].x + vertices[1].x + vertices[2].x) / 3,
            y: (vertices[0].y + vertices[1].y + vertices[2].y) / 3,
        });
        let triangles = 0;
        holder.iterateTriangles(([a]) => {
            expect(a).toBeDefined();
            triangles++;
        });
        expect(triangles).toBe(4);
    });

    it("iterateHalfEdges visits every half-edge with defined points (also on the hull)", () => {
        const holder = square();
        const edges = new Set<string>();
        let count = 0;
        holder.iterateHalfEdges((pointA, pointB, a, b) => {
            expect(pointA).toBeDefined();
            expect(pointB).toBeDefined();
            expect(a).not.toBe(b);
            edges.add([a, b].sort().join("-"));
            count++;
        });
        expect(count).toBe(12);
        // 4 hull edges + 4 edges to the center
        expect(edges.size).toBe(8);
    });

    it("fromJitter adds boundary points", () => {
        const jitter = JitterGrid.createJitterGrid({ x: 5, y: 5 }, 10, 2);
        const holder = DelaunatorHolder.fromJitter(jitter);
        expect(holder.vertices.length).toBeGreaterThan(25);
        expect(holder.vertices.slice(0, 25)).toEqual((() => {
            const points: { x: number; y: number }[] = [];
            jitter.grid.forEach((point) => {
                points.push({ x: point.x, y: point.y });
            });

            return points;
        })());
    });
});

describe("Voronoi", () => {
    const jitter = JitterGrid.createJitterGrid({ x: 6, y: 6 }, 10, 2);
    const voronoi = Voronoi.fromDelaunator(DelaunatorHolder.fromJitter(jitter).delaunator);

    it("creates a cell for every point", () => {
        expect(voronoi.numberOfCells).toBe(DelaunatorHolder.fromJitter(jitter).vertices.length);
        let visited = 0;
        voronoi.forEachCell((vertices, adjacent, index) => {
            expect(index).toBe(visited++);
            expect(Array.isArray(adjacent)).toBe(true);
            expect(vertices.length).toBe(voronoi.cells.v[index].length);
        });
        expect(visited).toBe(voronoi.numberOfCells);
    });

    it("inner cells contain their seed point", () => {
        jitter.grid.forEach((point, x, y) => {
            if (x === 0 || y === 0 || x === 5 || y === 5) {
                return;
            }
            const index = y * 6 + x;
            const center = voronoi.calculateCenterOfCell(index);
            // the seed point is close to the center of its cell
            expect(Math.hypot(center.x - point.x, center.y - point.y)).toBeLessThan(10);
        });
    });

    it("getCellsVertices keeps x and y (they used to be swapped)", () => {
        const polygons = voronoi.getCellsVertices();
        const index = voronoi.cells.v.findIndex((cell) => cell.length >= 3);
        expect(polygons[0]).toEqual(voronoi.getCellVertices(index));
    });
});
