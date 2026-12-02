import assert from 'node:assert/strict'
import { describe, it } from 'vitest'

import { createTetrahedron } from './tetrahedron.js'
import { createHullSnapshot } from './snapshot.js'

describe('snapshot', () => {
    it('creates a serializable convex hull snapshot with expected vertices, edges, and triangular faces', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)

        const snapshot = createHullSnapshot({
            hull,
            step: 0,
        })

        assert.equal(snapshot.vertices.length, 4)
        assert.equal(snapshot.edges.length, 6)
        assert.equal(snapshot.faces.length, 4)

        assert.deepEqual(
            snapshot.vertices.map(vertex => vertex.id).sort(),
            ['a', 'b', 'c', 'd'],
        )

        assert.ok(
            snapshot.faces.every(face => face.vertexIds.length === 3),
        )

        assert.doesNotThrow(() => JSON.stringify(snapshot))
    })
})