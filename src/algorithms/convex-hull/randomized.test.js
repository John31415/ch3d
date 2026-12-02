import assert from 'node:assert/strict'
import { describe, it } from 'vitest'

import { computeConvexHull3D } from './algorithm.js'
import { orient3d } from '../geometry/orientation.js'
import { createTetrahedron } from './tetrahedron.js'
import { initializeConflictGraph } from './conflictGraph.js'
import { insertPoint } from './insertion.js'

function seededRandom(seed) {
    let state = seed >>> 0

    return () => {
        state = (1664525 * state + 1013904223) >>> 0
        return state / 2 ** 32
    }
}

function generatePoints(seed, count) {
    const random = seededRandom(seed)

    return Array.from({ length: count }, (_, i) => ({
        id: `p${i}`,
        position: {
            x: random(),
            y: random(),
            z: random(),
        },
    }))
}

function assertValidHull(hull, points) {
    assert.ok(hull.faces.length > 0)
    assert.ok(hull.halfEdges.every(edge => edge.twin !== null))

    const V = hull.vertices.length
    const E = hull.halfEdges.length / 2
    const F = hull.faces.length

    assert.equal(V - E + F, 2)

    for (const face of hull.faces) {
        const edge = face.edge

        for (const point of points) {
            const orientation = orient3d(
                edge.origin.position,
                edge.next.origin.position,
                edge.next.next.origin.position,
                point.position,
            )

            assert.ok(
                orientation <= 1e-10,
                `Point ${point.id} lies outside face ${face.id}`,
            )
        }
    }
}

function assertConflictGraphMatches(hull, graph, remainingPoints) {
    const expected = initializeConflictGraph(hull, remainingPoints)

    assert.equal(graph.edgeCount, expected.edgeCount)

    for (const point of remainingPoints) {
        const actualFaces = graph.getVisibleFaces(point)
            .map(face => face.id)
            .sort()

        const expectedFaces = expected.getVisibleFaces(point)
            .map(face => face.id)
            .sort()

        assert.deepEqual(actualFaces, expectedFaces)
    }

    for (const face of hull.faces) {
        const actualPoints = graph.getConflictingPoints(face)
            .map(point => point.id)
            .sort()

        const expectedPoints = expected.getConflictingPoints(face)
            .map(point => point.id)
            .sort()

        assert.deepEqual(actualPoints, expectedPoints)
    }
}

describe('randomized convex hull', () => {
    it('validates hulls and conflict graphs across multiple seeded random point sets', () => {
        for (let seed = 1; seed <= 20; seed++) {
            const points = generatePoints(seed, 40)

            const result = computeConvexHull3D(points, {
                random: seededRandom(seed + 1000),
            })

            assertValidHull(result.hull, points)

            const pointsById = new Map(points.map(point => [point.id, point]))

            const initialPoints = result.initialTetrahedronIds.map(
                id => pointsById.get(id),
            )

            let hull = createTetrahedron(initialPoints)

            const remaining = result.insertionOrder.map(
                id => pointsById.get(id),
            )

            const graph = initializeConflictGraph(hull, remaining)

            assertConflictGraphMatches(hull, graph, remaining)

            while (remaining.length > 0) {
                const point = remaining.shift()

                hull = insertPoint(hull, point, graph)

                assertConflictGraphMatches(hull, graph, remaining)
            }
        }
    })
})