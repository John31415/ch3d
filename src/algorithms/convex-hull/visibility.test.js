
import assert from 'node:assert/strict'
import { describe, it, expect, vi } from 'vitest'
import { createTetrahedron } from './tetrahedron.js'
import { findVisibleFaces } from './visibility.js'
import { findHorizonEdges } from './horizon.js'

function createTestHull() {
    const points = [
        { id: 'a', position: { x: 0, y: 0, z: 0 } },
        { id: 'b', position: { x: 1, y: 0, z: 0 } },
        { id: 'c', position: { x: 0, y: 1, z: 0 } },
        { id: 'd', position: { x: 0, y: 0, z: 1 } },
    ]

    return createTetrahedron(points)
}

function getFaceVertices(face) {
    const edge = face.edge

    return [
        edge.origin.position,
        edge.next.origin.position,
        edge.next.next.origin.position,
    ]
}

describe('findVisibleFaces', () => {
    it('returns no visible faces for an interior point', () => {
        const hull = createTestHull()
        const interior = { x: 0.1, y: 0.1, z: 0.1 }

        const visible = findVisibleFaces(hull, interior)

        assert.deepEqual(visible, [])
    })

    it('returns the visible face for an exterior point', () => {
        const hull = createTestHull()
        const exterior = { x: 1, y: 1, z: 1 }

        const visible = findVisibleFaces(hull, exterior)

        expect(visible.length).toBeGreaterThan(0)
        expect(visible.length).toBeLessThan(hull.faces.length)

        // This point lies beyond the face opposite vertex a.
        expect(visible).toHaveLength(1)
    })

    it('accepts a point represented by an object with a position property', () => {
        const hull = createTestHull()
        const point = { x: 1, y: 1, z: 1 }

        const directResult = findVisibleFaces(hull, point)
        const wrappedResult = findVisibleFaces(hull, {
            id: 'external',
            position: point,
        })

        assert.deepEqual(wrappedResult, directResult)
    })

    it('does not consider a coplanar face visible', () => {
        const hull = createTestHull()
        const point = { x: 0.2, y: 0.2, z: 0 }

        const visible = findVisibleFaces(hull, point)

        const baseFace = hull.faces.find((face) =>
            getFaceVertices(face).every(
                (vertex) => vertex.z === 0,
            ),
        )

        expect(baseFace).toBeDefined()
        expect(visible).not.toContain(baseFace)
    })

    it('increments orientation and visibility statistics for every face', () => {
        const hull = createTestHull()
        const stats = { increment: vi.fn() }

        findVisibleFaces(hull, { x: 1, y: 1, z: 1 }, stats)

        const calls = stats.increment.mock.calls

        expect(
            calls.filter(([name]) => name === 'orientationTests'),
        ).toHaveLength(hull.faces.length)

        expect(
            calls.filter(([name]) => name === 'visibilityTests'),
        ).toHaveLength(hull.faces.length)
    })

    it('increments visibleFaces only for faces that are visible', () => {
        const hull = createTestHull()
        const stats = { increment: vi.fn() }

        const visible = findVisibleFaces(
            hull,
            { x: 1, y: 1, z: 1 },
            stats,
        )

        expect(
            stats.increment.mock.calls.filter(
                ([name]) => name === 'visibleFaces',
            ),
        ).toHaveLength(visible.length)
    })

    it('returns an empty array when the hull has no faces', () => {
        const hull = { faces: [] }

        assert.deepEqual(
            findVisibleFaces(hull, { x: 1, y: 1, z: 1 }),
            [],
        )
    })

    it('does not modify the hull or its face references', () => {
        const hull = createTestHull()
        const originalFaces = [...hull.faces]
        const originalFaceReferences = hull.faces.map((face) => face.edge)

        findVisibleFaces(hull, { x: 1, y: 1, z: 1 })

        assert.deepEqual(hull.faces, originalFaces)

        hull.faces.forEach((face, index) => {
            expect(face.edge).toBe(originalFaceReferences[index])
        })
    })
})

describe('visibility and horizon', () => {
    it('detects visible faces for interior and exterior points and computes valid horizon edges', () => {
        const hull = createTestHull()

        // An interior point must not see any face.
        const interior = { x: 0.1, y: 0.1, z: 0.1 }

        assert.equal(findVisibleFaces(hull, interior).length, 0)

        // An exterior point must see at least one face.
        const exterior = { x: 1, y: 1, z: 1 }
        const visible = findVisibleFaces(hull, exterior)

        assert.ok(visible.length > 0)
        assert.ok(visible.length < 4)

        // The horizon must form a closed cycle.
        const horizon = findHorizonEdges(visible)

        assert.ok(horizon.length >= 3)
        assert.equal(new Set(horizon).size, horizon.length)

        // Every horizon edge separates a visible and invisible face.
        for (const edge of horizon) {
            assert.ok(visible.includes(edge.face))
            assert.ok(!visible.includes(edge.twin.face))
        }
    })
})
