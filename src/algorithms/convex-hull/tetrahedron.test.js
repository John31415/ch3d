import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import { orient3d } from '../geometry/orientation.js'
import { createTetrahedron } from './tetrahedron.js'

describe('tetrahedron', () => {
    it('builds a tetrahedron with valid counts, reciprocal twins, and outward face orientation', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)

        assert.equal(hull.vertices.length, 4)
        assert.equal(hull.faces.length, 4)
        assert.equal(hull.halfEdges.length, 12)

        // Every half-edge must have a reciprocal twin.
        for (const edge of hull.halfEdges) {
            assert.ok(edge.twin)
            assert.equal(edge.twin.twin, edge)
        }

        // Every face must be consistently oriented outward.
        for (const face of hull.faces) {
            const edge = face.edge
            const a = edge.origin.position
            const b = edge.next.origin.position
            const c = edge.next.next.origin.position

            const opposite = points
                .map((point) => point.position)
                .find((point) => point !== a && point !== b && point !== c)

            assert.ok(orient3d(a, b, c, opposite) < 0)
        }
    })
})