import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import {
  createVertex,
  createFace,
  connectTwins,
} from './halfEdge.js'

describe('halfEdge', () => {
  it('connects twin half-edges, cycles face edges, and links faces and vertices', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })
    const d = createVertex('d', { x: 0, y: 0, z: 1 })

    const first = createFace('f1', [a, b, c])
    const second = createFace('f2', [b, a, d])

    const edges = [...first.edges, ...second.edges]

    connectTwins(edges)

    const ab = first.edges[0]
    const ba = second.edges[0]

    // The shared edge must have reciprocal twins.
    assert.equal(ab.twin, ba)
    assert.equal(ba.twin, ab)

    // Each triangular face must form a circular cycle.
    assert.equal(ab.next.next.next, ab)
    assert.equal(ab.next.prev, ab)
    assert.equal(ab.prev.next, ab)

    // Every half-edge must reference its owning face.
    assert.ok(edges.every((edge) => edge.face))
    assert.equal(first.face.edge, first.edges[0])

    // Vertices must reference an outgoing half-edge.
    assert.ok(a.outgoingHalfEdge)
    assert.ok(b.outgoingHalfEdge)
  })
})