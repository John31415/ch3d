
import { runHullExperiment } from './hullExperiment.js'

const METRICS = [
    'elapsedMs',
    'hullVertices',
    'hullEdges',
    'hullFaces',
    'processedPoints',
    'externalInsertions',
    'interiorPoints',
    'totalVisibleFaces',
    'totalHorizonEdges',
    'maxActiveFaces',
    'finalConflictCount',

    'orientationTests',
    'visibilityTests',
    'visibleFaces',
    'horizonEdges',
    'createdFaces',
    'removedFaces',
    'conflictChecks',
    'conflictsAdded',
    'conflictsRemoved',
    'totalCreatedFaces',
    'conflictSum',
]

function median(values) {
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)

    if (sorted.length % 2 === 0) {
        return (sorted[middle - 1] + sorted[middle]) / 2
    }

    return sorted[middle]
}

function summarizeRuns(runs) {
    const metrics = {}

    for (const metric of METRICS) {
        const values = runs.map(run => run[metric])

        const mean = values.reduce((sum, value) => sum + value, 0) / values.length
        // Sample variance; 0 when there is a single run.
        const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0)
            / Math.max(1, values.length - 1)

        metrics[metric] = {
            mean,
            sd: Math.sqrt(variance),
            median: median(values),
            min: Math.min(...values),
            max: Math.max(...values),
        }
    }

    return metrics
}

export function runHullBatch({
    pointCounts,
    repetitions = 5,
    baseSeed = 42,
    min = -1,
    max = 1,
    distribution = 'cube',
    onRun = null,
}) {
    if (!Array.isArray(pointCounts) || pointCounts.length === 0) {
        throw new TypeError('pointCounts must be a non-empty array')
    }

    if (
        pointCounts.some(count => !Number.isInteger(count) || count < 4)
    ) {
        throw new RangeError('Every point count must be an integer >= 4')
    }

    if (new Set(pointCounts).size !== pointCounts.length) {
        throw new RangeError('pointCounts must not contain duplicates')
    }

    if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > 1000) {
        throw new RangeError('repetitions must be an integer between 1 and 1000')
    }

    if (!Number.isSafeInteger(baseSeed) || baseSeed < 0) {
        throw new RangeError('baseSeed must be a non-negative safe integer')
    }

    const results = []
    const summaries = []

    for (const pointCount of pointCounts) {
        const runs = []

        for (let repetition = 0; repetition < repetitions; repetition++) {
            // Depends only on (baseSeed, n, repetition), not on the list of sizes.
            const seed = baseSeed + 1000 * pointCount + repetition

            if (!Number.isSafeInteger(seed)) {
                throw new RangeError('Experiment seed exceeded the safe integer range')
            }

            const result = runHullExperiment({
                pointCount,
                seed,
                min,
                max,
                distribution,
            })

            runs.push({
                ...result,
                repetition: repetition + 1,
            })

            onRun?.()
        }

        results.push(...runs)

        summaries.push({
            distribution,
            pointCount,
            repetitions,
            metrics: summarizeRuns(runs),
        })
    }

    return {
        configuration: {
            pointCounts: [...pointCounts],
            repetitions,
            baseSeed,
            min,
            max,
            distribution,
        },
        results,
        summaries,
    }
}
