
import assert from 'node:assert/strict'
import { describe, it, expect, vi } from 'vitest'

import { createTetrahedron } from './tetrahedron.js'
import {
    ConflictGraph,
    initializeConflictGraph,
} from './conflictGraph.js'
import { findVisibleFaces } from './visibility.js'
import { insertPoint } from './insertion.js'

function createTestHull() {
    const points = [
        { id: 'a', position: { x: 0, y: 0, z: 0 } },
        { id: 'b', position: { x: 1, y: 0, z: 0 } },
        { id: 'c', position: { x: 0, y: 1, z: 0 } },
        { id: 'd', position: { x: 0, y: 0, z: 1 } },
    ]

    return createTetrahedron(points)
}

function createPoint(id = 'p') {
    return {
        id,
        position: { x: 1, y: 1, z: 1 },
    }
}

describe('ConflictGraph', () => {
    describe('addPoint and addFace', () => {
        it('adds points and faces to their respective maps', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}

            graph.addPoint(point)
            graph.addFace(face)

            expect(graph.hasPoint(point)).toBe(true)
            expect(graph.hasFace(face)).toBe(true)
            expect(graph.getVisibleFaces(point)).toEqual([])
            expect(graph.getConflictingPoints(face)).toEqual([])
        })

        it('does not replace existing relations when adding an existing point or face', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}

            graph.addConflict(point, face)

            graph.addPoint(point)
            graph.addFace(face)

            expect(graph.getVisibleFaces(point)).toEqual([face])
            expect(graph.getConflictingPoints(face)).toEqual([point])
            expect(graph.edgeCount).toBe(1)
        })
    })

    describe('addConflict', () => {
        it('creates reciprocal conflict relations', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}

            graph.addConflict(point, face)

            expect(graph.getVisibleFaces(point)).toContain(face)
            expect(graph.getConflictingPoints(face)).toContain(point)
            expect(graph.edgeCount).toBe(1)
        })

        it('does not duplicate an existing conflict', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}

            graph.addConflict(point, face)
            graph.addConflict(point, face)

            expect(graph.getVisibleFaces(point)).toEqual([face])
            expect(graph.getConflictingPoints(face)).toEqual([point])
            expect(graph.edgeCount).toBe(1)
        })

        it('increments conflictsAdded only when a new conflict is created', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}
            const stats = { increment: vi.fn() }

            graph.addConflict(point, face, stats)
            graph.addConflict(point, face, stats)

            expect(stats.increment).toHaveBeenCalledExactlyOnceWith(
                'conflictsAdded',
            )
        })
    })

    describe('removeConflict', () => {
        it('removes a conflict from both directions', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}

            graph.addConflict(point, face)
            graph.removeConflict(point, face)

            expect(graph.getVisibleFaces(point)).toEqual([])
            expect(graph.getConflictingPoints(face)).toEqual([])
            expect(graph.edgeCount).toBe(0)
            expect(graph.hasPoint(point)).toBe(true)
            expect(graph.hasFace(face)).toBe(true)
        })

        it('does not fail when the conflict does not exist', () => {
            const graph = new ConflictGraph()

            expect(() => graph.removeConflict({}, {})).not.toThrow()
            expect(graph.edgeCount).toBe(0)
        })
    })

    describe('removePoint', () => {
        it('removes all conflicts associated with a point', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const faceA = {}
            const faceB = {}

            graph.addConflict(point, faceA)
            graph.addConflict(point, faceB)

            graph.removePoint(point)

            expect(graph.hasPoint(point)).toBe(false)
            expect(graph.getConflictingPoints(faceA)).toEqual([])
            expect(graph.getConflictingPoints(faceB)).toEqual([])
            expect(graph.edgeCount).toBe(0)
            expect(graph.hasFace(faceA)).toBe(true)
            expect(graph.hasFace(faceB)).toBe(true)
        })

        it('increments conflictsRemoved for every removed relation', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const faceA = {}
            const faceB = {}
            const stats = { increment: vi.fn() }

            graph.addConflict(point, faceA)
            graph.addConflict(point, faceB)

            graph.removePoint(point, stats)

            expect(stats.increment).toHaveBeenCalledTimes(2)
            expect(stats.increment).toHaveBeenCalledWith('conflictsRemoved')
        })

        it('does nothing when the point does not exist', () => {
            const graph = new ConflictGraph()
            const stats = { increment: vi.fn() }

            expect(() => graph.removePoint({}, stats)).not.toThrow()
            expect(stats.increment).not.toHaveBeenCalled()
        })
    })

    describe('removeFace', () => {
        it('removes all conflicts associated with a face', () => {
            const graph = new ConflictGraph()
            const pointA = createPoint('a')
            const pointB = createPoint('b')
            const face = {}

            graph.addConflict(pointA, face)
            graph.addConflict(pointB, face)

            graph.removeFace(face)

            expect(graph.hasFace(face)).toBe(false)
            expect(graph.getVisibleFaces(pointA)).toEqual([])
            expect(graph.getVisibleFaces(pointB)).toEqual([])
            expect(graph.edgeCount).toBe(0)
            expect(graph.hasPoint(pointA)).toBe(true)
            expect(graph.hasPoint(pointB)).toBe(true)
        })

        it('increments conflictsRemoved for every removed relation', () => {
            const graph = new ConflictGraph()
            const pointA = createPoint('a')
            const pointB = createPoint('b')
            const face = {}
            const stats = { increment: vi.fn() }

            graph.addConflict(pointA, face)
            graph.addConflict(pointB, face)

            graph.removeFace(face, stats)

            expect(stats.increment).toHaveBeenCalledTimes(2)
            expect(stats.increment).toHaveBeenCalledWith('conflictsRemoved')
        })

        it('does nothing when the face does not exist', () => {
            const graph = new ConflictGraph()
            const stats = { increment: vi.fn() }

            expect(() => graph.removeFace({}, stats)).not.toThrow()
            expect(stats.increment).not.toHaveBeenCalled()
        })
    })

    describe('queries and edgeCount', () => {
        it('returns empty arrays for unknown points and faces', () => {
            const graph = new ConflictGraph()

            expect(graph.getVisibleFaces({})).toEqual([])
            expect(graph.getConflictingPoints({})).toEqual([])
        })

        it('returns independent arrays without exposing internal sets', () => {
            const graph = new ConflictGraph()
            const point = createPoint()
            const face = {}

            graph.addConflict(point, face)

            graph.getVisibleFaces(point).pop()
            graph.getConflictingPoints(face).pop()

            expect(graph.getVisibleFaces(point)).toEqual([face])
            expect(graph.getConflictingPoints(face)).toEqual([point])
            expect(graph.edgeCount).toBe(1)
        })

        it('counts all conflict relations', () => {
            const graph = new ConflictGraph()
            const pointA = createPoint('a')
            const pointB = createPoint('b')
            const faceA = {}
            const faceB = {}

            graph.addConflict(pointA, faceA)
            graph.addConflict(pointA, faceB)
            graph.addConflict(pointB, faceA)

            expect(graph.edgeCount).toBe(3)

            graph.removeConflict(pointA, faceA)

            expect(graph.edgeCount).toBe(2)
        })
    })
})

describe('initializeConflictGraph', () => {
    it('creates exactly the geometrically valid conflict relations', () => {
        const hull = createTestHull()
        const points = [
            createPoint('p'),
            createPoint('q'),
            {
                id: 'inside',
                position: { x: 0.1, y: 0.1, z: 0.1 },
            },
        ]

        const graph = initializeConflictGraph(hull, points)

        for (const point of points) {
            const expected = new Set(findVisibleFaces(hull, point))
            const actual = new Set(graph.getVisibleFaces(point))

            assert.deepEqual(actual, expected)
        }

        for (const face of hull.faces) {
            for (const point of graph.getConflictingPoints(face)) {
                expect(graph.getVisibleFaces(point)).toContain(face)
            }
        }

        expect(graph.edgeCount).toBe(
            points.reduce(
                (total, point) =>
                    total + findVisibleFaces(hull, point).length,
                0,
            ),
        )
    })

    it('registers conflict checks, visibility tests and orientation tests', () => {
        const hull = createTestHull()
        const points = [
            createPoint('p'),
            createPoint('q'),
        ]
        const stats = { increment: vi.fn() }

        const graph = initializeConflictGraph(hull, points, stats)

        const totalChecks = points.length * hull.faces.length

        expect(stats.increment.mock.calls.filter(
            ([name]) => name === 'conflictChecks',
        )).toHaveLength(totalChecks)

        expect(stats.increment.mock.calls.filter(
            ([name]) => name === 'visibilityTests',
        )).toHaveLength(totalChecks)

        expect(stats.increment.mock.calls.filter(
            ([name]) => name === 'orientationTests',
        )).toHaveLength(totalChecks)

        expect(
            stats.increment.mock.calls.filter(
                ([name]) => name === 'conflictsAdded',
            ),
        ).toHaveLength(graph.edgeCount)
    })

    it('registers all hull faces even when there are no remaining points', () => {
        const hull = createTestHull()
        const graph = initializeConflictGraph(hull, [])

        expect(graph.edgeCount).toBe(0)
        expect(graph.pointToFaces.size).toBe(0)
        expect(graph.faceToPoints.size).toBe(hull.faces.length)

        for (const face of hull.faces) {
            expect(graph.hasFace(face)).toBe(true)
            expect(graph.getConflictingPoints(face)).toEqual([])
        }
    })
})

describe('conflictGraph integration', () => {
    it('maintains reciprocal conflict relations after point insertion', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const exterior = [
            { id: 'p', position: { x: 1, y: 1, z: 1 } },
            { id: 'q', position: { x: -1, y: -1, z: -1 } },
            { id: 'r', position: { x: 2, y: 2, z: 0 } },
        ]

        const hull = createTetrahedron(points)
        const graph = initializeConflictGraph(hull, exterior)

        for (const point of exterior) {
            const expected = new Set(findVisibleFaces(hull, point))
            const actual = new Set(graph.getVisibleFaces(point))

            assert.deepEqual(actual, expected)
        }

        for (const point of exterior) {
            for (const face of graph.getVisibleFaces(point)) {
                expect(graph.getConflictingPoints(face)).toContain(point)
            }
        }

        const insertedPoint = exterior[0]
        const updatedHull = insertPoint(hull, insertedPoint, graph)

        expect(graph.hasPoint(insertedPoint)).toBe(false)

        for (const point of exterior.slice(1)) {
            const expected = new Set(findVisibleFaces(updatedHull, point))
            const actual = new Set(graph.getVisibleFaces(point))

            assert.deepEqual(actual, expected)
        }

        for (const [point, faces] of graph.pointToFaces) {
            for (const face of faces) {
                expect(graph.getConflictingPoints(face)).toContain(point)
            }
        }

        for (const [face, conflictingPoints] of graph.faceToPoints) {
            for (const point of conflictingPoints) {
                expect(graph.getVisibleFaces(point)).toContain(face)
            }
        }
    })

    it('removes an interior point without modifying the hull', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const interiorPoint = {
            id: 'inside',
            position: { x: 0.1, y: 0.1, z: 0.1 },
        }

        const hull = createTetrahedron(points)
        const originalFaces = [...hull.faces]
        const graph = initializeConflictGraph(hull, [interiorPoint])

        const updatedHull = insertPoint(hull, interiorPoint, graph)

        expect(updatedHull).toBe(hull)
        expect(graph.hasPoint(interiorPoint)).toBe(false)
        expect(hull.faces).toEqual(originalFaces)
    })
})
