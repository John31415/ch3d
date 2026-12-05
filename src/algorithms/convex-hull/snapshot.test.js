
import assert from 'node:assert/strict'
import { describe, it } from 'vitest'

import { createTetrahedron } from './tetrahedron.js'
import { ConflictGraph } from './conflictGraph.js'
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

        assert.equal(snapshot.conflictGraph, null)
        assert.doesNotThrow(() => JSON.stringify(snapshot))
    })

    it('serializes conflict graph nodes and relationships using IDs', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)
        const externalPoint = {
            id: 'e',
            position: { x: 1, y: 1, z: 1 },
        }

        const graph = new ConflictGraph()
        const [connectedFace, isolatedFace] = hull.faces

        graph.addPoint(externalPoint)
        graph.addPoint(points[0])
        graph.addFace(isolatedFace)
        graph.addConflict(externalPoint, connectedFace)

        const snapshot = createHullSnapshot({
            hull,
            graph,
            step: 0,
        })

        assert.equal(snapshot.conflictGraph.edgeCount, 1)

        assert.deepEqual(
            snapshot.conflictGraph.points.find(
                point => point.id === 'e',
            ),
            {
                id: 'e',
                faceIds: [connectedFace.id],
            },
        )

        assert.deepEqual(
            snapshot.conflictGraph.faces.find(
                face => face.id === connectedFace.id,
            ),
            {
                id: connectedFace.id,
                pointIds: ['e'],
            },
        )

        assert.deepEqual(
            snapshot.conflictGraph.points.find(
                point => point.id === 'a',
            ),
            {
                id: 'a',
                faceIds: [],
            },
        )

        assert.deepEqual(
            snapshot.conflictGraph.faces.find(
                face => face.id === isolatedFace.id,
            ),
            {
                id: isolatedFace.id,
                pointIds: [],
            },
        )

        assert.doesNotThrow(() => JSON.stringify(snapshot))
    })

    it('keeps previous conflict graph snapshots independent from subsequent graph mutations', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)
        const externalPoint = {
            id: 'e',
            position: { x: 1, y: 1, z: 1 },
        }

        const graph = new ConflictGraph()
        const [firstFace, secondFace] = hull.faces

        graph.addConflict(externalPoint, firstFace)

        const snapshot = createHullSnapshot({
            hull,
            graph,
            step: 0,
        })

        const originalGraphSnapshot = structuredClone(
            snapshot.conflictGraph,
        )

        graph.removeConflict(externalPoint, firstFace)
        graph.addConflict(externalPoint, secondFace)

        assert.deepEqual(
            snapshot.conflictGraph,
            originalGraphSnapshot,
        )

        assert.notDeepEqual(
            graph.getVisibleFaces(externalPoint).map(face => face.id),
            snapshot.conflictGraph.points.find(
                point => point.id === 'e',
            ).faceIds,
        )
    })
})
