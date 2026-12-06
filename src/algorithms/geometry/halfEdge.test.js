import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import {
  createVertex,
  createFace,
  connectTwins,
} from './halfEdge.js'

describe('createVertex', () => {
  it('preserves the vertex identifier and position reference', () => {
    const position = { x: 1, y: 2, z: 3 }
    const vertex = createVertex('v1', position)

    assert.equal(vertex.id, 'v1')
    assert.equal(vertex.position, position)
  })

  it('initializes outgoingHalfEdge to null', () => {
    const vertex = createVertex('v1', { x: 0, y: 0, z: 0 })

    assert.equal(vertex.outgoingHalfEdge, null)
  })
})

describe('createFace', () => {
  it('rejects a vertex count different from three', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })

    assert.throws(
      () => createFace('f1', [a, b]),
      /exactly 3 vertices/,
    )

    assert.throws(
      () => createFace('f1', [a, b, a, b]),
      /exactly 3 vertices/,
    )
  })

  it('creates a circular cycle of three half-edges', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })

    const { face, edges } = createFace('f1', [a, b, c])

    assert.equal(edges.length, 3)
    assert.equal(face.edge, edges[0])

    for (const edge of edges) {
      assert.equal(edge.next.prev, edge)
      assert.equal(edge.prev.next, edge)
      assert.equal(edge.next.next.next, edge)
    }
  })

  it('assigns the owning face to every half-edge', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })

    const { face, edges } = createFace('f1', [a, b, c])

    assert.ok(edges.every((edge) => edge.face === face))
  })

  it('initializes outgoingHalfEdge for each vertex', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })

    const { edges } = createFace('f1', [a, b, c])

    assert.equal(a.outgoingHalfEdge, edges[0])
    assert.equal(b.outgoingHalfEdge, edges[1])
    assert.equal(c.outgoingHalfEdge, edges[2])
  })

  it('preserves an existing outgoingHalfEdge', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })
    const previousEdge = { id: 'previous-edge' }

    a.outgoingHalfEdge = previousEdge

    createFace('f1', [a, b, c])

    assert.equal(a.outgoingHalfEdge, previousEdge)
  })
})

describe('connectTwins', () => {
  it('connects reciprocal twin half-edges', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })
    const d = createVertex('d', { x: 0, y: 0, z: 1 })

    const first = createFace('f1', [a, b, c])
    const second = createFace('f2', [b, a, d])

    connectTwins([...first.edges, ...second.edges])

    const ab = first.edges[0]
    const ba = second.edges[0]

    assert.equal(ab.twin, ba)
    assert.equal(ba.twin, ab)
  })

  it('allows unpaired half-edges by default', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })

    const { edges } = createFace('f1', [a, b, c])

    assert.doesNotThrow(() => connectTwins(edges))
    assert.ok(edges.every((edge) => edge.twin === null))
  })

  it('rejects duplicate directed edges', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })
    const d = createVertex('d', { x: 0, y: 0, z: 1 })

    const first = createFace('f1', [a, b, c])
    const second = createFace('f2', [a, b, d])

    assert.throws(
      () => connectTwins([...first.edges, ...second.edges]),
      /Duplicate directed edge/,
    )
  })

  it('rejects an open mesh when requireClosed is true', () => {
    const a = createVertex('a', { x: 0, y: 0, z: 0 })
    const b = createVertex('b', { x: 1, y: 0, z: 0 })
    const c = createVertex('c', { x: 0, y: 1, z: 0 })

    const { edges } = createFace('f1', [a, b, c])

    assert.throws(
      () => connectTwins(edges, { requireClosed: true }),
      /Mesh is not closed: 3 boundary edges found/,
    )
  })
})

describe('halfEdge integration', () => {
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

    assert.equal(ab.twin, ba)
    assert.equal(ba.twin, ab)

    assert.equal(ab.next.next.next, ab)
    assert.equal(ab.next.prev, ab)
    assert.equal(ab.prev.next, ab)

    assert.ok(edges.every((edge) => edge.face))
    assert.equal(first.face.edge, first.edges[0])

    assert.ok(a.outgoingHalfEdge)
    assert.ok(b.outgoingHalfEdge)
  })
})
