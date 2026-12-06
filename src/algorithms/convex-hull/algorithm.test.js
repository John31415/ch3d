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


    // Seven initialization snapshots:
    // 0: initial state
    // 1-4: selection of the initial tetrahedron vertices
    // 5: tetrahedron construction
    // 6: conflict graph initialization
    assert.equal(result.snapshots.length, result.steps.length + 7)

    // Initial state: all points are available, no hull exists.
    const initialSnapshot = result.snapshots[0]

    assert.equal(initialSnapshot.step, 0)
    assert.equal(initialSnapshot.vertices.length, 0)
    assert.equal(initialSnapshot.faces.length, 0)
    assert.equal(initialSnapshot.edges.length, 0)
    assert.equal(
      initialSnapshot.remainingPoints.length,
      points.length,
    )

    // Four snapshots select the vertices of the initial tetrahedron.
    const selectionPhaseIds = [
      'select-first-point',
      'select-second-point',
      'select-third-point',
      'select-fourth-point',
    ]

    for (let i = 0; i < 4; i++) {
      const snapshot = result.snapshots[i + 1]

      assert.equal(snapshot.step, 0)
      assert.equal(
        snapshot.initializationPhase.id,
        selectionPhaseIds[i],
      )
      assert.equal(
        snapshot.initializationPhase.selectedPointIds.length,
        i + 1,
      )
      assert.equal(snapshot.vertices.length, 0)
      assert.equal(snapshot.faces.length, 0)
    }

    // The initial tetrahedron is constructed after selecting four points.
    const tetrahedronSnapshot = result.snapshots[5]

    assert.equal(tetrahedronSnapshot.step, 0)
    assert.equal(
      tetrahedronSnapshot.initializationPhase.id,
      'construct-tetrahedron',
    )
    assert.equal(tetrahedronSnapshot.vertices.length, 4)
    assert.equal(tetrahedronSnapshot.faces.length, 4)

    // The conflict graph is initialized in the following snapshot.
    const graphSnapshot = result.snapshots[6]

    assert.equal(graphSnapshot.step, 0)
    assert.equal(
      graphSnapshot.initializationPhase.id,
      'initialize-conflict-graph',
    )
    assert.ok(graphSnapshot.conflictGraph)

    // Every subsequent snapshot corresponds to one incremental step.
    for (let i = 0; i < result.steps.length; i++) {
      const step = result.steps[i]
      const snapshot = result.snapshots[i + 7]

      assert.equal(snapshot.step, i + 1)
      assert.equal(snapshot.insertedPoint.id, step.pointId)
      assert.equal(snapshot.inserted, step.inserted)

      assert.deepEqual(snapshot.visibleFaceIds, step.visibleFaceIds)
      assert.deepEqual(snapshot.horizon, step.horizon)
      assert.deepEqual(snapshot.createdFaceIds, step.createdFaceIds)

      const stages = snapshot.conflictGraphStages

      assertSerializedGraphIntegrity(
        stages['conflicts-removed'],
        `Step ${i + 1}: conflicts-removed`,
      )

      if (stages['faces-added']) {
        assertSerializedGraphIntegrity(
          stages['faces-added'],
          `Step ${i + 1}: faces-added`,
        )
      }

      if (stages['conflicts-updated']) {
        assertSerializedGraphIntegrity(
          stages['conflicts-updated'],
          `Step ${i + 1}: conflicts-updated`,
        )
      }

      // Every insertion must capture the graph after removing
      // the inserted point and its disappearing faces.
      assert.ok(stages['conflicts-removed'])

      if (step.inserted) {
        // Exterior insertion: all three graph stages must exist.
        assert.ok(stages['faces-added'])
        assert.ok(stages['conflicts-updated'])

        // Newly created faces exist before their conflicts are computed.
        const addedGraph = stages['faces-added']
        const updatedGraph = stages['conflicts-updated']

        const addedFaceIds = new Set(
          addedGraph.faces.map(face => face.id),
        )

        const updatedFaceIds = new Set(
          updatedGraph.faces.map(face => face.id),
        )

        for (const faceId of step.createdFaceIds) {
          assert.ok(addedFaceIds.has(faceId))
          assert.ok(updatedFaceIds.has(faceId))

          const face = addedGraph.faces.find(
            face => face.id === faceId,
          )

          assert.equal(
            face.pointIds.length,
            0,
            `Face ${faceId} already has conflicts in faces-added`,
          )
        }

        // The last stage must match the final graph snapshot.
        assert.deepEqual(
          updatedGraph,
          snapshot.conflictGraph,
        )
      } else {
        // Interior insertion: no new faces are created.
        assert.equal(stages['faces-added'], undefined)
        assert.equal(stages['conflicts-updated'], undefined)

        assert.deepEqual(
          stages['conflicts-removed'],
          snapshot.conflictGraph,
        )
      }
    }

    // The final snapshot must represent the final hull.
    assert.deepEqual(
      result.snapshots.at(-1).faces.map(face => face.id).sort(),
      result.hull.faces.map(face => face.id).sort(),
    )

    // All snapshots must be serializable.
    assert.doesNotThrow(() => JSON.stringify(result.snapshots))

    // Snapshots must not share mutable data structures.
    for (let i = 0; i < result.snapshots.length - 1; i++) {
      const current = result.snapshots[i]
      const next = result.snapshots[i + 1]

      assert.notStrictEqual(current.vertices, next.vertices)
      assert.notStrictEqual(current.faces, next.faces)
      assert.notStrictEqual(current.edges, next.edges)
      assert.notStrictEqual(current.remainingPoints, next.remainingPoints)

      // The conflict graph is absent before its initialization.
      if (current.conflictGraph !== null || next.conflictGraph !== null) {
        assert.notStrictEqual(
          current.conflictGraph,
          next.conflictGraph,
        )
      }

      if (current.conflictGraph && next.conflictGraph) {
        assert.notStrictEqual(
          current.conflictGraph.points,
          next.conflictGraph.points,
        )

        assert.notStrictEqual(
          current.conflictGraph.faces,
          next.conflictGraph.faces,
        )

        if (current.conflictGraph.points.length > 0 &&
          next.conflictGraph.points.length > 0) {
          assert.notStrictEqual(
            current.conflictGraph.points[0].faceIds,
            next.conflictGraph.points[0].faceIds,
          )
        }
      }
    }
  })
})

function assertSerializedGraphIntegrity(graph, label) {
  assert.ok(graph, `${label}: graph is missing`)

  const pointIds = new Set(graph.points.map(point => point.id))
  const faceIds = new Set(graph.faces.map(face => face.id))

  let edgeCount = 0

  for (const point of graph.points) {
    for (const faceId of point.faceIds) {
      assert.ok(
        faceIds.has(faceId),
        `${label}: point ${point.id} references missing face ${faceId}`,
      )

      const face = graph.faces.find(face => face.id === faceId)

      assert.ok(
        face.pointIds.includes(point.id),
        `${label}: conflict (${point.id}, ${faceId}) is not symmetric`,
      )

      edgeCount++
    }
  }

  for (const face of graph.faces) {
    for (const pointId of face.pointIds) {
      assert.ok(
        pointIds.has(pointId),
        `${label}: face ${face.id} references missing point ${pointId}`,
      )

      const point = graph.points.find(point => point.id === pointId)

      assert.ok(
        point.faceIds.includes(face.id),
        `${label}: conflict (${pointId}, ${face.id}) is not symmetric`,
      )
    }
  }

  assert.equal(
    graph.edgeCount,
    edgeCount,
    `${label}: incorrect edge count`,
  )
}