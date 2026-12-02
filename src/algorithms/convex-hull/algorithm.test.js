import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import { computeConvexHull3D } from './algorithm.js'
import { orient3d } from '../geometry/orientation.js'
import { createTetrahedron } from './tetrahedron.js'
import { initializeConflictGraph } from './conflictGraph.js'
import { insertPoint } from './insertion.js'

describe('computeConvexHull3D', () => {
  it('computes a valid 3D convex hull, maintains conflict graph invariants across insertions, and records consistent snapshots', () => {
    const points = [
      { id: 'a', position: { x: 0, y: 0, z: 0 } },
      { id: 'b', position: { x: 1, y: 0, z: 0 } },
      { id: 'c', position: { x: 0, y: 1, z: 0 } },
      { id: 'd', position: { x: 0, y: 0, z: 1 } },
      { id: 'e', position: { x: 1, y: 1, z: 1 } },
      { id: 'f', position: { x: 0.1, y: 0.1, z: 0.1 } },
      { id: 'g', position: { x: 2, y: 0, z: 0 } },
    ]

    const result = computeConvexHull3D(points, {
      random: () => 0.5,
    })

    assert.equal(result.initialTetrahedronIds.length, 4)
    assert.equal(result.insertionOrder.length, 3)
    assert.equal(result.steps.length, 3)

    // Every input point must belong to the initial tetrahedron
    // or have been processed during the incremental phase.
    const processedIds = new Set([
      ...result.initialTetrahedronIds,
      ...result.insertionOrder,
    ])

    assert.equal(processedIds.size, points.length)

    for (const point of points) {
      assert.ok(processedIds.has(point.id))
    }

    // Final hull vertices must be a subset of the input points.
    const inputIds = new Set(points.map((point) => point.id))

    for (const vertex of result.hull.vertices) {
      assert.ok(inputIds.has(vertex.id))
    }

    // Every input point must lie inside or on every hull face.
    const EPSILON = 1e-10

    for (const face of result.hull.faces) {
      const edge = face.edge

      const a = edge.origin.position
      const b = edge.next.origin.position
      const c = edge.next.next.origin.position

      for (const point of points) {
        const orientation = orient3d(
          a,
          b,
          c,
          point.position,
        )

        assert.ok(
          orientation <= EPSILON,
          `Point ${point.id} lies outside face ${face.id}: ${orientation}`,
        )
      }
    }

    // Euler's formula for a closed convex polyhedron: V - E + F = 2.
    const vertexCount = result.hull.vertices.length
    const edgeCount = result.hull.halfEdges.length / 2
    const faceCount = result.hull.faces.length

    assert.equal(
      vertexCount - edgeCount + faceCount,
      2,
      'The final hull violates Euler characteristic',
    )

    // The conflict graph must contain no processed points.
    for (const pointId of result.insertionOrder) {
      const point = points.find((p) => p.id === pointId)
      assert.equal(result.graph.hasPoint(point), false)
    }

    // The final hull must be a closed triangular mesh.
    assert.ok(result.hull.faces.length > 0)
    assert.ok(result.hull.halfEdges.every((edge) => edge.twin !== null))

    function assertConflictGraphMatches(hull, graph, remainingPoints) {
      const expectedGraph = initializeConflictGraph(hull, remainingPoints)

      assert.equal(
        graph.edgeCount,
        expectedGraph.edgeCount,
        'Conflict graph has an incorrect number of edges',
      )

      for (const point of remainingPoints) {
        const actualFaces = graph
          .getVisibleFaces(point)
          .map(face => face.id)
          .sort()

        const expectedFaces = expectedGraph
          .getVisibleFaces(point)
          .map(face => face.id)
          .sort()

        assert.deepEqual(
          actualFaces,
          expectedFaces,
          `Incorrect visible faces for point ${point.id}`,
        )
      }

      for (const face of hull.faces) {
        const actualPoints = graph
          .getConflictingPoints(face)
          .map(point => point.id)
          .sort()

        const expectedPoints = expectedGraph
          .getConflictingPoints(face)
          .map(point => point.id)
          .sort()

        assert.deepEqual(
          actualPoints,
          expectedPoints,
          `Incorrect conflicting points for face ${face.id}`,
        )
      }
    }

    const pointsById = new Map(points.map(point => [point.id, point]))

    const initialPoints = result.initialTetrahedronIds.map(
      id => pointsById.get(id),
    )

    let hull = createTetrahedron(initialPoints)

    const remainingPoints = result.insertionOrder.map(
      id => pointsById.get(id),
    )

    const graph = initializeConflictGraph(hull, remainingPoints)

    assertConflictGraphMatches(hull, graph, remainingPoints)

    while (remainingPoints.length > 0) {
      const point = remainingPoints.shift()

      hull = insertPoint(hull, point, graph)

      assertConflictGraphMatches(hull, graph, remainingPoints)
    }

    // There must be one initial snapshot and one per processed point.
    assert.equal(result.snapshots.length, result.steps.length + 1)

    // The first snapshot represents the initial tetrahedron.
    assert.equal(result.snapshots[0].step, 0)
    assert.equal(result.snapshots[0].vertices.length, 4)
    assert.equal(result.snapshots[0].faces.length, 4)

    // Every subsequent snapshot corresponds to one algorithm step.
    for (let i = 0; i < result.steps.length; i++) {
      const step = result.steps[i]
      const snapshot = result.snapshots[i + 1]

      assert.equal(snapshot.step, i + 1)
      assert.equal(snapshot.insertedPoint.id, step.pointId)
      assert.equal(snapshot.inserted, step.inserted)

      assert.deepEqual(snapshot.visibleFaceIds, step.visibleFaceIds)
      assert.deepEqual(snapshot.horizon, step.horizon)
      assert.deepEqual(snapshot.createdFaceIds, step.createdFaceIds)
    }

    // The final snapshot must represent the final hull.
    assert.deepEqual(
      result.snapshots.at(-1).faces.map(face => face.id).sort(),
      result.hull.faces.map(face => face.id).sort(),
    )

    // All snapshots must be serializable.
    assert.doesNotThrow(() => JSON.stringify(result.snapshots))
  })
})