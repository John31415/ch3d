import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import { createTetrahedron } from './tetrahedron.js'
import { findVisibleFaces } from './visibility.js'
import { findHorizonEdges } from './horizon.js'

describe('visibility and horizon', () => {
    it('detects visible faces for interior and exterior points and computes valid horizon edges', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)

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