import assert from 'node:assert/strict'
import { describe, it } from 'vitest'

import { createTetrahedron } from './tetrahedron.js'
import { findVisibleFaces } from './visibility.js'
import { findHorizonEdges } from './horizon.js'
import { insertPoint } from './insertion.js'

import { initializeConflictGraph } from './conflictGraph.js'
import { isVisibleFrom } from '../geometry/orientation.js'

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


    it('preserves the exact conflict relationships after inserting an exterior point', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const initialHull = createTetrahedron(points)

        const insertedPoint = {
            id: 'p',
            position: { x: 1, y: 1, z: 1 },
        }

        const remainingPoints = [
            {
                id: 'q',
                position: { x: 0.5, y: 0.5, z: 1.5 },
            },
            {
                id: 'r',
                position: { x: -1, y: -1, z: -1 },
            },
            {
                id: 's',
                position: { x: 0.2, y: 0.2, z: 0.2 },
            },
        ]

        const graph = initializeConflictGraph(
            initialHull,
            [insertedPoint, ...remainingPoints],
        )

        const updatedHull = insertPoint(
            initialHull,
            insertedPoint,
            graph,
        )

        // The inserted point must no longer exist in the graph.
        assert.equal(graph.hasPoint(insertedPoint), false)

        // Every remaining point must have exactly the conflicts
        // determined by the geometry of the updated hull.
        for (const point of remainingPoints) {
            const expectedFaces = updatedHull.faces.filter((face) => {
                const edge = face.edge

                return isVisibleFrom(
                    edge.origin.position,
                    edge.next.origin.position,
                    edge.next.next.origin.position,
                    point.position,
                )
            })

            const actualFaces = graph.getVisibleFaces(point)

            assert.equal(graph.hasPoint(point), true)
            assert.equal(actualFaces.length, expectedFaces.length)

            for (const face of expectedFaces) {
                assert.ok(
                    actualFaces.includes(face),
                    `Missing conflict for point ${point.id} and face ${face.id}`,
                )
            }

            for (const face of actualFaces) {
                assert.ok(
                    expectedFaces.includes(face),
                    `Unexpected conflict for point ${point.id} and face ${face.id}`,
                )
            }
        }

        // Every active hull face must remain registered in the graph.
        for (const face of updatedHull.faces) {
            assert.equal(graph.hasFace(face), true)
        }
    })

    it('preserves exact conflict relationships across successive insertions', () => {
        const initialPoints = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const pointsToInsert = [
            { id: 'p', position: { x: 1, y: 1, z: 1 } },
            { id: 'q', position: { x: -1.3, y: -0.8, z: -0.7 } },
            { id: 'r', position: { x: 1.7, y: 0.4, z: 0.9 } },
            { id: 's', position: { x: 0.1, y: 0.1, z: 0.1 } },
        ]

        let hull = createTetrahedron(initialPoints)

        const graph = initializeConflictGraph(
            hull,
            pointsToInsert,
        )

        for (let i = 0; i < pointsToInsert.length; i++) {
            const insertedPoint = pointsToInsert[i]

            hull = insertPoint(hull, insertedPoint, graph)

            // The inserted point must be removed from the graph.
            assert.equal(graph.hasPoint(insertedPoint), false)

            const remainingPoints = pointsToInsert.slice(i + 1)

            // All pending points must remain registered.
            for (const point of remainingPoints) {
                assert.equal(graph.hasPoint(point), true)

                const expectedFaces = hull.faces.filter((face) => {
                    const edge = face.edge

                    return isVisibleFrom(
                        edge.origin.position,
                        edge.next.origin.position,
                        edge.next.next.origin.position,
                        point.position,
                    )
                })

                const actualFaces = graph.getVisibleFaces(point)

                assert.equal(
                    actualFaces.length,
                    expectedFaces.length,
                    `Incorrect conflict count for point ${point.id} after inserting ${insertedPoint.id}`,
                )

                for (const face of expectedFaces) {
                    assert.ok(
                        actualFaces.includes(face),
                        `Missing conflict for point ${point.id} and face ${face.id}`,
                    )
                }

                for (const face of actualFaces) {
                    assert.ok(
                        expectedFaces.includes(face),
                        `Unexpected conflict for point ${point.id} and face ${face.id}`,
                    )
                }
            }

            // Every active face must be registered.
            for (const face of hull.faces) {
                assert.equal(graph.hasFace(face), true)
            }
        }

        // All points have been processed.
        assert.equal(graph.pointToFaces.size, 0)
    })

    it('removes an interior point from the conflict graph without changing the hull', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)

        const interiorPoint = {
            id: 'inside',
            position: { x: 0.1, y: 0.1, z: 0.1 },
        }

        const remainingPoint = {
            id: 'outside',
            position: { x: 1, y: 1, z: 1 },
        }

        const graph = initializeConflictGraph(
            hull,
            [interiorPoint, remainingPoint],
        )

        const originalFaces = [...hull.faces]
        const originalVertices = [...hull.vertices]
        const originalHalfEdges = [...hull.halfEdges]
        const originalEdgeCount = graph.edgeCount
        const originalConflicts = graph.getVisibleFaces(remainingPoint)

        const stages = []

        const updatedHull = insertPoint(
            hull,
            interiorPoint,
            graph,
            null,
            null,
            null,
            (stage) => stages.push(stage),
        )

        assert.equal(updatedHull, hull)
        assert.equal(graph.hasPoint(interiorPoint), false)
        assert.equal(graph.hasPoint(remainingPoint), true)

        assert.deepEqual(updatedHull.faces, originalFaces)
        assert.deepEqual(updatedHull.vertices, originalVertices)
        assert.deepEqual(updatedHull.halfEdges, originalHalfEdges)

        assert.equal(graph.edgeCount, originalEdgeCount)
        assert.deepEqual(
            graph.getVisibleFaces(remainingPoint),
            originalConflicts,
        )

        assert.equal(graph.faceToPoints.size, hull.faces.length)

        assert.deepEqual(stages, ['conflicts-removed'])
    })

    it('removes a boundary point from the conflict graph without changing the hull', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)

        // Lies strictly inside the triangular face abc.
        const boundaryPoint = {
            id: 'boundary',
            position: { x: 0.2, y: 0.2, z: 0 },
        }

        const exteriorPoint = {
            id: 'outside',
            position: { x: 1, y: 1, z: 1 },
        }

        const graph = initializeConflictGraph(
            hull,
            [boundaryPoint, exteriorPoint],
        )

        const originalEdgeCount = graph.edgeCount
        const originalConflicts = graph.getVisibleFaces(exteriorPoint)

        const updatedHull = insertPoint(
            hull,
            boundaryPoint,
            graph,
        )

        assert.equal(updatedHull, hull)
        assert.equal(graph.hasPoint(boundaryPoint), false)
        assert.equal(graph.hasPoint(exteriorPoint), true)

        assert.equal(graph.edgeCount, originalEdgeCount)

        assert.deepEqual(
            graph.getVisibleFaces(exteriorPoint),
            originalConflicts,
        )

        for (const face of hull.faces) {
            assert.equal(graph.hasFace(face), true)
        }
    })

    it('removes a point on a hull edge without changing the hull', () => {
        const points = [
            { id: 'a', position: { x: 0, y: 0, z: 0 } },
            { id: 'b', position: { x: 1, y: 0, z: 0 } },
            { id: 'c', position: { x: 0, y: 1, z: 0 } },
            { id: 'd', position: { x: 0, y: 0, z: 1 } },
        ]

        const hull = createTetrahedron(points)

        const edgePoint = {
            id: 'edge',
            position: { x: 0.5, y: 0, z: 0 },
        }

        const remainingPoint = {
            id: 'outside',
            position: { x: 1, y: 1, z: 1 },
        }

        const graph = initializeConflictGraph(
            hull,
            [edgePoint, remainingPoint],
        )

        const originalEdgeCount = graph.edgeCount
        const originalConflicts = graph.getVisibleFaces(remainingPoint)

        const updatedHull = insertPoint(hull, edgePoint, graph)

        assert.equal(updatedHull, hull)
        assert.equal(graph.hasPoint(edgePoint), false)
        assert.equal(graph.hasPoint(remainingPoint), true)
        assert.equal(graph.edgeCount, originalEdgeCount)

        assert.deepEqual(
            graph.getVisibleFaces(remainingPoint),
            originalConflicts,
        )

        for (const face of hull.faces) {
            assert.equal(graph.hasFace(face), true)
        }
    })

})