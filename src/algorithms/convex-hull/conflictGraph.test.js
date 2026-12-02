import assert from 'node:assert/strict'
import { describe, it } from 'vitest'

import { createTetrahedron } from './tetrahedron.js'
import {
    ConflictGraph,
    initializeConflictGraph,
} from './conflictGraph.js'
import { findVisibleFaces } from './visibility.js'
import { insertPoint } from './insertion.js'

describe('conflictGraph', () => {
    it('initializes reciprocal conflict relations, supports graph mutations, and updates consistently on point insertion', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const exterior = [
            { id: 'p', position: { x: 1, y: 1, z: 1 } },
            { id: 'q', position: { x: -1, y: -1, z: -1 } },
            { id: 'r', position: { x: 2, y: 2, z: 0 } },
        ]

        const hull = createTetrahedron(points)
        const graph = initializeConflictGraph(hull, exterior)

        // Every graph relation must be reciprocal.
        for (const point of exterior) {
            const expected = new Set(findVisibleFaces(hull, point))
            const actual = new Set(graph.getVisibleFaces(point))

            assert.deepEqual(actual, expected)
        }

        for (const face of hull.faces) {
            for (const point of graph.getConflictingPoints(face)) {
                assert.ok(graph.getVisibleFaces(point).includes(face))
            }
        }

        for (const point of exterior) {
            for (const face of graph.getVisibleFaces(point)) {
                assert.ok(graph.getConflictingPoints(face).includes(point))
            }
        }

        // Test insertion and deletion of graph relations.
        const testGraph = new ConflictGraph()
        const point = exterior[0]
        const face = hull.faces[0]

        testGraph.addConflict(point, face)

        assert.equal(testGraph.edgeCount, 1)
        assert.deepEqual(testGraph.getVisibleFaces(point), [face])
        assert.deepEqual(testGraph.getConflictingPoints(face), [point])

        testGraph.removeFace(face)

        assert.equal(testGraph.edgeCount, 0)
        assert.deepEqual(testGraph.getVisibleFaces(point), [])

        testGraph.addConflict(point, face)
        testGraph.removePoint(point)

        assert.equal(testGraph.edgeCount, 0)
        assert.deepEqual(testGraph.getConflictingPoints(face), [])


        // Integration test: update the hull and conflict graph together.
        const integrationHull = createTetrahedron(points)
        const integrationGraph = initializeConflictGraph(
            integrationHull,
            exterior,
        )

        const insertedPoint = exterior[0]
        const updatedHull = insertPoint(
            integrationHull,
            insertedPoint,
            integrationGraph,
        )

        assert.equal(integrationGraph.hasPoint(insertedPoint), false)

        // Every remaining point must have exactly its currently visible faces.
        for (const point of exterior.slice(1)) {
            const expected = new Set(findVisibleFaces(updatedHull, point))
            const actual = new Set(integrationGraph.getVisibleFaces(point))

            assert.deepEqual(actual, expected)
        }

        // Verify that every conflict is represented in both directions.
        for (const [point, faces] of integrationGraph.pointToFaces) {
            for (const face of faces) {
                assert.ok(integrationGraph.getConflictingPoints(face).includes(point))
            }
        }

        for (const [face, conflictingPoints] of integrationGraph.faceToPoints) {
            for (const point of conflictingPoints) {
                assert.ok(integrationGraph.getVisibleFaces(point).includes(face))
            }
        }

        // Interior points are removed from the graph without modifying the hull.
        const interiorPoint = {
            id: 'inside',
            position: { x: 0.1, y: 0.1, z: 0.1 },
        }

        const interiorHull = createTetrahedron(points)
        const interiorGraph = initializeConflictGraph(interiorHull, [interiorPoint])

        const unchangedHull = insertPoint(
            interiorHull,
            interiorPoint,
            interiorGraph,
        )

        assert.equal(unchangedHull, interiorHull)
        assert.equal(interiorGraph.hasPoint(interiorPoint), false)
    })
})