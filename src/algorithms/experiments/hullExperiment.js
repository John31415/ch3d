import { createSeededRandom } from '../geometry/pointCloud.js'
import { generateDistribution } from '../geometry/distributions.js'
import { computeConvexHull3D } from '../convex-hull/algorithm.js'
import { createOperationStats } from './operationStats.js'

export function runHullExperiment({
    pointCount,
    seed,
    min = -1,
    max = 1,
    distribution = 'cube',
}) {
    if (!Number.isInteger(seed) || seed < 0) {
        throw new Error('Seed must be a non-negative integer')
    }

    const points = generateDistribution(distribution, pointCount, {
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

    const counts = stats.snapshot()

    return {
        distribution,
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

        ...counts,

        // 4 initial faces plus the faces created by insertions (Lemma 11.3).
        totalCreatedFaces: 4 + counts.createdFaces,
        // Sum of |P(e)|: drop the 4(n - 4) initial tests and add back p_r,
        // skipped once per horizon edge (= once per created face).
        conflictSum: counts.conflictChecks - 4 * (pointCount - 4) + counts.createdFaces,
    }
}