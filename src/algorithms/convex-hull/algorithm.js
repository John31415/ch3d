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
import { exactCollinear } from '../geometry/exactOrientation.js'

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

    const c = points.find(
        point => !exactCollinear(a.position, b.position, point.position)
    )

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
    { random = Math.random, stats = null, onStep = null, recordSnapshots = true } = {}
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

    const steps = []
    const snapshots = []
    const processedPoints = []
    // Snapshots only feed the players; experiments turn them off.
    const takeSnapshot = state => recordSnapshots ? createHullSnapshot(state) : {}

    // Initial state: all points are available, no hull exists yet.
    snapshots.push(
        takeSnapshot({
            remainingPoints: permutation,
            step: 0,
        })
    )

    // Select the four points that define the initial tetrahedron.
    const selectionPhases = [
        {
            id: 'select-first-point',
            label: 'Select first point',
            description: 'Choose an initial point.',
        },
        {
            id: 'select-second-point',
            label: 'Select second point',
            description: 'Choose a point distinct from the first.',
        },
        {
            id: 'select-third-point',
            label: 'Select third point',
            description: 'Choose a point that does not lie on the line defined by the first two.',
        },
        {
            id: 'select-fourth-point',
            label: 'Select fourth point',
            description: 'Choose a point that does not lie on the plane defined by the first three.',
        },
    ]

    for (let i = 0; i < initialPoints.length; i++) {
        const point = initialPoints[i]
        processedPoints.push(point)

        snapshots.push(
            takeSnapshot({
                remainingPoints: permutation.filter(
                    candidate => !processedPoints.includes(candidate),
                ),
                processedPoints,
                step: 0,
                initializationPhase: {
                    ...selectionPhases[i],
                    selectedPointId: point.id,
                    selectedPointIds: initialPoints
                        .slice(0, i + 1)
                        .map(selected => selected.id),
                },
            })
        )
    }

    // Construct the initial tetrahedron.
    let hull = createTetrahedron(initialPoints)

    snapshots.push(
        takeSnapshot({
            hull,
            remainingPoints,
            processedPoints,
            step: 0,
            initializationPhase: {
                id: 'construct-tetrahedron',
                label: 'Construct initial tetrahedron',
                description: 'Create the four triangular faces and establish the closed half-edge structure.',
                selectedPointIds: initialPoints.map(point => point.id),
            },
        })
    )

    // Initialize the conflict graph for the remaining points.
    const graph = initializeConflictGraph(
        hull,
        remainingPoints,
        stats,
    )

    snapshots.push(
        takeSnapshot({
            hull,
            graph,
            remainingPoints,
            processedPoints,
            step: 0,
            initializationPhase: {
                id: 'initialize-conflict-graph',
                label: 'Initialize conflict graph',
                description: 'Classify the remaining points against the four faces of the initial tetrahedron.',
                selectedPointIds: initialPoints.map(point => point.id),
            },
        })
    )

    onStep?.({
        index: -1,
        hull,
        graph,
        remainingPoints,
        processedPoints: [...processedPoints],
    })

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
            if (!recordSnapshots) return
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

        const snapshot = takeSnapshot({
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

        onStep?.({
            index: i,
            pointId: point.id,
            hull,
            graph,
            remainingPoints: remainingPoints.slice(i + 1),
            processedPoints: [...processedPoints],
        })
    }

    return {
        hull,
        graph,
        initialTetrahedronIds: initialPoints.map(point => point.id),
        insertionOrder: remainingPoints.map(point => point.id),
        steps,
        snapshots: recordSnapshots ? snapshots : [],
    }
}
