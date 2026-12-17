export const LIMITS = { minPoints: 4, maxPoints: 1600, maxSizes: 8, maxRepetitions: 30 }

export const INITIAL_CONFIG = {
    pointCounts: '50, 100, 200, 400',
    repetitions: '3',
    baseSeed: '42',
    distribution: 'cube',
}

const parseSizes = text => text.split(',').map(s => s.trim()).filter(Boolean).map(Number)

export function parseConfig(form) {
    const pointCounts = parseSizes(form.pointCounts)
    const repetitions = Number(form.repetitions)
    const baseSeed = Number(form.baseSeed)
    const { minPoints, maxPoints, maxSizes, maxRepetitions } = LIMITS
    const inRange = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi

    if (!inRange(pointCounts.length, 1, maxSizes)) {
        return { error: `Enter between 1 and ${maxSizes} point counts.` }
    }
    if (!pointCounts.every(n => inRange(n, minPoints, maxPoints))) {
        return { error: `Each point count must be an integer from ${minPoints} to ${maxPoints}.` }
    }
    if (new Set(pointCounts).size !== pointCounts.length) {
        return { error: 'Point counts must not repeat.' }
    }
    if (!inRange(repetitions, 1, maxRepetitions)) {
        return { error: `Repetitions must be an integer from 1 to ${maxRepetitions}.` }
    }
    if (!inRange(baseSeed, 0, 2 ** 31)) {
        return { error: 'Base seed must be an integer from 0 to 2147483648.' }
    }

    return { config: { pointCounts, repetitions, baseSeed, distribution: form.distribution } }
}

// Quadratic fit to the sphere benchmark: about 5e-6 * n^2 seconds per run.
export function estimateSeconds(form) {
    const { config } = parseConfig(form)
    if (!config) return null
    const squares = config.pointCounts.reduce((sum, n) => sum + n * n, 0)
    return Math.max(1, Math.ceil(5e-6 * squares * config.repetitions))
}
