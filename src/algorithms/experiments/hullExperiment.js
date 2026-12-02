import { generateRandomPointCloud, createSeededRandom } from '../geometry/pointCloud.js'
import { computeConvexHull3D } from '../convex-hull/algorithm.js'
import { createOperationStats } from './operationStats.js'

export function runHullExperiment({
    pointCount,
    seed,
    min = -1,
    max = 1,
}) {
    if (!Number.isInteger(seed) || seed < 0) {
        throw new Error('Seed must be a non-negative integer')
    }

    const points = generateRandomPointCloud(pointCount, {
        min,
        max,
        random: createSeededRandom(seed),
    })

    // Independent random stream for the insertion order.
    const shuffleSeed = (seed + 2654435769) >>> 0

    const stats = createOperationStats()

    const start = performance.now()

    const result = computeConvexHull3D(points, {
        random: createSeededRandom(shuffleSeed),
        stats,
    })

    const elapsedMs = performance.now() - start

    const finalSnapshot = result.snapshots.at(-1)

    const externalInsertions = result.steps.filter(
        step => step.inserted
    ).length

    const totalVisibleFaces = result.steps.reduce(
        (sum, step) => sum + step.visibleFaceIds.length,
        0
    )

    const totalHorizonEdges = result.steps.reduce(
        (sum, step) => sum + step.horizon.length,
        0
    )

    const maxActiveFaces = result.snapshots.reduce(
        (maximum, snapshot) => Math.max(maximum, snapshot.faces.length),
        0
    )

    return {
        pointCount,
        seed,
        elapsedMs,

        hullVertices: finalSnapshot.vertices.length,
        hullEdges: finalSnapshot.edges.length,
        hullFaces: finalSnapshot.faces.length,

        processedPoints: result.steps.length,
        externalInsertions,
        interiorPoints: result.steps.length - externalInsertions,

        totalVisibleFaces,
        totalHorizonEdges,
        maxActiveFaces,

        finalConflictCount: result.graph.edgeCount,

        ...stats.snapshot(),
    }
}