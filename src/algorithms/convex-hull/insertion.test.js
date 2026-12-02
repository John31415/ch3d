import assert from 'node:assert/strict'
import { describe, it } from 'vitest'

import { createTetrahedron } from './tetrahedron.js'
import { findVisibleFaces } from './visibility.js'
import { findHorizonEdges } from './horizon.js'
import { insertPoint } from './insertion.js'

describe('insertion', () => {
    it('inserts an exterior point while preserving DCEL invariants and leaves the hull unchanged for an interior point', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        function validateHull(hull) {
            assert.equal(hull.halfEdges.length, hull.faces.length * 3)

            for (const face of hull.faces) {
                const e1 = face.edge
                const e2 = e1.next
                const e3 = e2.next

                assert.equal(e3.next, e1)
                assert.equal(e1.prev, e3)
                assert.equal(e2.prev, e1)
                assert.equal(e3.prev, e2)

                assert.equal(e1.face, face)
                assert.equal(e2.face, face)
                assert.equal(e3.face, face)
            }

            for (const edge of hull.halfEdges) {
                assert.ok(edge.twin)
                assert.equal(edge.twin.twin, edge)
                assert.equal(edge.twin.origin, edge.next.origin)
                assert.equal(edge.twin.next.origin, edge.origin)
            }

            for (const vertex of hull.vertices) {
                assert.ok(vertex.outgoingHalfEdge)
                assert.equal(vertex.outgoingHalfEdge.origin, vertex)
                assert.ok(hull.halfEdges.includes(vertex.outgoingHalfEdge))
            }
        }

        const initialHull = createTetrahedron(points)

        const exteriorPoint = {
            id: 'p',
            position: { x: 1, y: 1, z: 1 },
        }

        const visibleFaces = findVisibleFaces(initialHull, exteriorPoint)
        const horizon = findHorizonEdges(visibleFaces)

        assert.ok(visibleFaces.length > 0)
        assert.ok(horizon.length >= 3)

        const updatedHull = insertPoint(initialHull, exteriorPoint)

        assert.equal(
            updatedHull.faces.length,
            initialHull.faces.length - visibleFaces.length + horizon.length,
        )

        assert.ok(updatedHull.vertices.some((vertex) => vertex.id === 'p'))
        validateHull(updatedHull)

        // An interior point must not change the hull.
        const interiorHull = createTetrahedron(points)
        const unchangedHull = insertPoint(interiorHull, {
            id: 'inside',
            position: { x: 0.1, y: 0.1, z: 0.1 },
        })

        assert.equal(unchangedHull, interiorHull)
    })
})