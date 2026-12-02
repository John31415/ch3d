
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

        metrics[metric] = {
            mean: values.reduce((sum, value) => sum + value, 0) / values.length,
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

    if (!Number.isInteger(repetitions) || repetitions < 1) {
        throw new RangeError('repetitions must be a positive integer')
    }

    if (!Number.isSafeInteger(baseSeed) || baseSeed < 0) {
        throw new RangeError('baseSeed must be a non-negative safe integer')
    }

    const results = []
    const summaries = []

    let seed = baseSeed

    for (const pointCount of pointCounts) {
        const runs = []

        for (let repetition = 0; repetition < repetitions; repetition++) {
            const result = runHullExperiment({
                pointCount,
                seed,
                min,
                max,
            })

            runs.push({
                ...result,
                repetition: repetition + 1,
            })

            seed++

            if (!Number.isSafeInteger(seed)) {
                throw new RangeError('Experiment seed exceeded the safe integer range')
            }
        }

        results.push(...runs)

        summaries.push({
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
        },
        results,
        summaries,
    }
}
