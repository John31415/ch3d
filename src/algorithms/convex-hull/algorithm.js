
import { cross, subtract } from '../geometry/vector3.js'
import { orient3d } from '../geometry/orientation.js'
import { createTetrahedron } from './tetrahedron.js'
import { initializeConflictGraph } from './conflictGraph.js'
import { findVisibleFaces } from './visibility.js'
import { findHorizonEdges } from './horizon.js'
import { insertPoint } from './insertion.js'
import {
    createHullSnapshot,
    serializeConflictGraph,
} from './snapshot.js'

function shuffle(items, random) {
    const result = [...items]

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
            ;[result[i], result[j]] = [result[j], result[i]]
    }

    return result
}

function findInitialTetrahedron(points, stats = null) {
    if (points.length < 4) {
        throw new Error('At least four points are required')
    }

    const a = points[0]

    const b = points.find(
        point =>
            point.position.x !== a.position.x ||
            point.position.y !== a.position.y ||
            point.position.z !== a.position.z
    )

    if (!b) {
        throw new Error('All points have identical coordinates')
    }

    const ab = subtract(b.position, a.position)

    const c = points.find(point => {
        const ap = subtract(point.position, a.position)
        const normal = cross(ab, ap)

        return normal.x !== 0 || normal.y !== 0 || normal.z !== 0
    })

    if (!c) {
        throw new Error('All points are collinear')
    }

    const d = points.find(
        point =>
            point !== a &&
            point !== b &&
            point !== c &&
            orient3d(
                a.position,
                b.position,
                c.position,
                point.position,
                stats,
            ) !== 0
    )

    if (!d) {
        throw new Error('All points are coplanar')
    }

    return [a, b, c, d]
}

export function computeConvexHull3D(
    points,
    { random = Math.random, stats = null } = {}
) {
    if (!Array.isArray(points)) {
        throw new TypeError('Points must be an array')
    }

    const ids = new Set()

    for (const point of points) {
        if (
            point.id === undefined ||
            !point.position ||
            !Number.isFinite(point.position.x) ||
            !Number.isFinite(point.position.y) ||
            !Number.isFinite(point.position.z)
        ) {
            throw new Error(
                'Every point must have an ID and finite coordinates'
            )
        }

        if (ids.has(point.id)) {
            throw new Error(`Duplicate point ID: ${point.id}`)
        }

        ids.add(point.id)
    }

    const permutation = shuffle(points, random)
    const initialPoints = findInitialTetrahedron(permutation, stats)
    const initialSet = new Set(initialPoints)

    const remainingPoints = permutation.filter(
        point => !initialSet.has(point)
    )

    let hull = createTetrahedron(initialPoints)

    const graph = initializeConflictGraph(
        hull,
        remainingPoints,
        stats,
    )

    const processedPoints = [...initialPoints]
    const steps = []
    const snapshots = []

    snapshots.push(
        createHullSnapshot({
            hull,
            graph,
            remainingPoints,
            processedPoints,
            step: 0,
        })
    )

    for (let i = 0; i < remainingPoints.length; i++) {
        const point = remainingPoints[i]

        const visibleFaces = findVisibleFaces(
            hull,
            point,
            stats,
        )

        const horizon = visibleFaces.length > 0
            ? findHorizonEdges(visibleFaces, stats)
            : []

        const previousFaceIds = new Set(
            hull.faces.map(face => face.id)
        )

        // Capture independent graph states during the update.
        const conflictGraphStages = {}

        const onGraphStage = stage => {
            conflictGraphStages[stage] =
                serializeConflictGraph(graph)
        }

        hull = insertPoint(
            hull,
            point,
            graph,
            stats,
            visibleFaces,
            horizon,
            onGraphStage,
        )

        processedPoints.push(point)

        const createdFaces = hull.faces.filter(
            face => !previousFaceIds.has(face.id)
        )

        const step = {
            index: i,
            pointId: point.id,
            inserted: visibleFaces.length > 0,
            remainingPoints: remainingPoints.slice(i + 1),
            visibleFaceIds: visibleFaces.map(face => face.id),
            horizon: horizon.map(edge => ({
                from: edge.origin.id,
                to: edge.next.origin.id,
            })),
            createdFaceIds: createdFaces.map(face => face.id),
            activeFaceIds: hull.faces.map(face => face.id),
            conflictGraphStages,
        }

        steps.push(step)

        const snapshot = createHullSnapshot({
            hull,
            graph,
            remainingPoints: remainingPoints.slice(i + 1),
            processedPoints,
            step: i + 1,
            insertedPoint: point,
            inserted: step.inserted,
            visibleFaceIds: step.visibleFaceIds,
            visibleFaces,
            horizon: step.horizon,
            createdFaceIds: step.createdFaceIds,
        })

        snapshot.conflictGraphStages = conflictGraphStages

        snapshots.push(snapshot)
    }

    return {
        hull,
        graph,
        initialTetrahedronIds: initialPoints.map(point => point.id),
        insertionOrder: remainingPoints.map(point => point.id),
        steps,
        snapshots,
    }
}
