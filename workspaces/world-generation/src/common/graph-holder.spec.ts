import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";
import { type GraphCellId, type GraphEdgeId, GraphHolder, type GraphVertexId } from "./graph-holder.ts";

describe("GraphHolder", () => {
    it("should test graph with single triangle", () => {
        const graph = GraphHolder.from(
            [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 2 }],
            [[0, 1], [1, 2], [2, 0]],
            [[0, 1, 2]],
        );

        expect(graph.edgeCells[0]).toEqual([0, -1]);
        expect(graph.edgeCells[1]).toEqual([0, -1]);
        expect(graph.edgeCells[2]).toEqual([0, -1]);

        expect(graph.vertexCells[0]).toEqual([0]);
        expect(graph.vertexCells[1]).toEqual([0]);
        expect(graph.vertexCells[2]).toEqual([0]);

        expect(graph.vertexEdges[0]).toEqual([0, 2]);
        expect(graph.vertexEdges[1]).toEqual([0, 1]);
        expect(graph.vertexEdges[2]).toEqual([1, 2]);

        expect(graph.vertexNeighbors[0]).toEqual([1, 2]);
        expect(graph.vertexNeighbors[1]).toEqual([0, 2]);
        expect(graph.vertexNeighbors[2]).toEqual([1, 0]);
    });

    it("should not duplicate adjacency of shared edges", () => {
        // 2x1 grid of squares: vertices 0-1-2 on top, 3-4-5 at the bottom
        const graph = GraphHolder.from(
            [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
            [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]],
            [[0, 5, 2, 4], [1, 6, 3, 5]],
        );

        expect(graph.vertexNeighbors[1]).toEqual([0, 2, 4]);
        expect(graph.vertexEdges[1]).toEqual([0, 1, 5]);
        expect(graph.vertexCells[1]).toEqual([0, 1]);
        expect(graph.cellVertices[0].toSorted()).toEqual([0, 1, 3, 4]);
        expect(graph.cellNeighbors).toEqual([[1], [0]]);
        expect(graph.edgeCells[5]).toEqual([0, 1]);

        expect(graph.getVertex(2 as GraphVertexId)).toEqual({ x: 2, y: 0 });
        expect(graph.getVertexNeighbors(0 as GraphVertexId)).toEqual([{ x: 1, y: 0 }, { x: 0, y: 1 }]);
        expect(graph.getVertexEdgesIndices(0 as GraphVertexId)).toEqual([0, 4]);
        expect(graph.getVertexCellsIndices(0 as GraphVertexId)).toEqual([0]);
        expect(graph.getEdgeVerticesIndices(5 as GraphEdgeId)).toEqual([1, 4]);
        expect(graph.getEdgeVertices(5 as GraphEdgeId)).toEqual([{ x: 1, y: 0 }, { x: 1, y: 1 }]);
        expect(graph.getEdgeCellsIndices(4 as GraphEdgeId)).toEqual([0, -1]);
        expect(graph.getEdgeNeighbors(5 as GraphEdgeId).toSorted()).toEqual([0, 1, 2, 3]);
        expect(graph.getEdgeCenter(5 as GraphEdgeId)).toEqual({ x: 1, y: 0.5 });
        expect(graph.getCellVerticesIndices(1 as GraphCellId).length).toBe(4);
        expect(graph.getCellVertices(1 as GraphCellId).length).toBe(4);
        expect(graph.getCellNeighbors(1 as GraphCellId)).toEqual([0]);
    });

    it("should reject edges shared by more than two cells", () => {
        expect(() =>
            GraphHolder.from(
                [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }],
                [[0, 1], [1, 2], [2, 0]],
                [[0, 1, 2], [0], [0]],
            )
        ).toThrow("Edge is in more than two cells");
    });
});
