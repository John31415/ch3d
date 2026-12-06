import { describe, it, expect, vi } from 'vitest'
import { ConflictGraph } from './conflictGraph.js'
import { updateConflictGraph } from './updateConflictGraph.js'

// Creates a triangular face with the geometry required by the algorithm.
function createFace(name, positions) {
    const face = { name }

    const vertices = positions.map((position) => ({ position }))

    const edges = vertices.map((origin, i) => ({
        origin,
        face,
        next: null,
        twin: null,
    }))

    edges.forEach((edge, i) => {
        edge.next = edges[(i + 1) % edges.length]
    })

    face.edge = edges[0]

    return { face, edges }
}

function connectBoundary(edge, adjacentFace) {
    edge.twin = { face: adjacentFace }
}

function createStats() {
    return { increment: vi.fn() }
}

describe('updateConflictGraph', () => {
    it('removes the inserted point and visible faces', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])
        const insertedPoint = { position: { x: 0.2, y: 0.2, z: 0.5 } }

        connectBoundary(visible.edges[0], adjacent.face)

        const graph = new ConflictGraph()
        graph.addConflict(insertedPoint, visible.face)
        graph.addConflict(insertedPoint, adjacent.face)

        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        updateConflictGraph({
            graph,
            insertedPoint,
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
        })

        expect(graph.hasPoint(insertedPoint)).toBe(false)
        expect(graph.hasFace(visible.face)).toBe(false)
        expect(graph.hasFace(adjacent.face)).toBe(true)
        expect(graph.hasFace(newFace.face)).toBe(true)
    })

    it('preserves candidates collected from both adjacent faces', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const fromVisible = {
            position: { x: 0.2, y: 0.2, z: 1 },
        }
        const fromAdjacent = {
            position: { x: 0.3, y: 0.2, z: 1 },
        }

        const graph = new ConflictGraph()
        graph.addConflict(fromVisible, visible.face)
        graph.addConflict(fromAdjacent, adjacent.face)

        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        updateConflictGraph({
            graph,
            insertedPoint: { position: { x: 0, y: 0, z: 2 } },
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
        })

        expect(graph.getConflictingPoints(newFace.face)).toContain(fromVisible)
        expect(graph.getConflictingPoints(newFace.face)).toContain(fromAdjacent)
    })

    it('does not add conflicts for candidates that are not visible', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const point = { position: { x: 0.2, y: 0.2, z: -1 } }
        const graph = new ConflictGraph()
        graph.addConflict(point, adjacent.face)

        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        updateConflictGraph({
            graph,
            insertedPoint: { position: { x: 0, y: 0, z: 2 } },
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
        })

        expect(graph.getConflictingPoints(newFace.face)).not.toContain(point)
        expect(graph.getVisibleFaces(point)).not.toContain(newFace.face)
    })

    it('does not add conflicts for the inserted point', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const insertedPoint = {
            position: { x: 0.2, y: 0.2, z: 1 },
        }

        const graph = new ConflictGraph()
        graph.addConflict(insertedPoint, adjacent.face)

        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        updateConflictGraph({
            graph,
            insertedPoint,
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
        })

        expect(graph.hasPoint(insertedPoint)).toBe(false)
        expect(graph.getConflictingPoints(newFace.face)).not.toContain(insertedPoint)
    })

    it('notifies the three update stages in order', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        const onStage = vi.fn()

        updateConflictGraph({
            graph: new ConflictGraph(),
            insertedPoint: { position: { x: 0, y: 0, z: 2 } },
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
            onStage,
        })

        expect(onStage.mock.calls).toEqual([
            ['conflicts-removed'],
            ['faces-added'],
            ['conflicts-updated'],
        ])
    })

    it('increments conflictChecks only for existing candidates', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const existing = { position: { x: 0.2, y: 0.2, z: 1 } }
        const inserted = { position: { x: 0.3, y: 0.2, z: 1 } }

        const graph = new ConflictGraph()
        graph.addConflict(existing, adjacent.face)
        graph.addConflict(inserted, adjacent.face)

        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        const stats = createStats()

        updateConflictGraph({
            graph,
            insertedPoint: inserted,
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
            stats,
        })

        expect(stats.increment).toHaveBeenCalledWith('conflictChecks')
        expect(stats.increment).toHaveBeenCalledWith('orientationTests')
        expect(stats.increment).toHaveBeenCalledWith('visibilityTests')
        expect(stats.increment).toHaveBeenCalledWith('conflictsAdded')
    })

    it('throws without modifying the graph when the number of new faces differs from the horizon size', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const insertedPoint = {
            position: { x: 0, y: 0, z: 2 },
        }

        const remainingPoint = {
            position: { x: 0.2, y: 0.2, z: 1 },
        }

        const graph = new ConflictGraph()

        graph.addConflict(insertedPoint, visible.face)
        graph.addConflict(remainingPoint, adjacent.face)

        const originalEdgeCount = graph.edgeCount

        expect(() =>
            updateConflictGraph({
                graph,
                insertedPoint,
                oldHull: {
                    faces: [visible.face, adjacent.face],
                },
                newHull: {
                    faces: [adjacent.face],
                },
                visibleFaces: [visible.face],
                horizon: [visible.edges[0]],
            }),
        ).toThrow('New faces do not match horizon edges')

        expect(graph.hasPoint(insertedPoint)).toBe(true)
        expect(graph.hasPoint(remainingPoint)).toBe(true)
        expect(graph.hasFace(visible.face)).toBe(true)
        expect(graph.hasFace(adjacent.face)).toBe(true)
        expect(graph.getVisibleFaces(insertedPoint)).toContain(visible.face)
        expect(graph.getVisibleFaces(remainingPoint)).toContain(adjacent.face)
        expect(graph.edgeCount).toBe(originalEdgeCount)
    })

    it('returns the same graph instance', () => {
        const visible = createFace('visible', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])
        const adjacent = createFace('adjacent', [
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: -1 },
        ])

        connectBoundary(visible.edges[0], adjacent.face)

        const graph = new ConflictGraph()
        const newFace = createFace('new', [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ])

        const result = updateConflictGraph({
            graph,
            insertedPoint: { position: { x: 0, y: 0, z: 2 } },
            oldHull: { faces: [visible.face, adjacent.face] },
            newHull: { faces: [adjacent.face, newFace.face] },
            visibleFaces: [visible.face],
            horizon: [visible.edges[0]],
        })

        expect(result).toBe(graph)
    })
})