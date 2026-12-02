
function linearRegressionSlope(points) {
    if (points.length < 2) return null

    const xs = points.map(point => Math.log(point.x))
    const ys = points.map(point => Math.log(point.y))

    const meanX = xs.reduce((sum, value) => sum + value, 0) / xs.length
    const meanY = ys.reduce((sum, value) => sum + value, 0) / ys.length

    let numerator = 0
    let denominator = 0

    for (let i = 0; i < points.length; i++) {
        numerator += (xs[i] - meanX) * (ys[i] - meanY)
        denominator += (xs[i] - meanX) ** 2
    }

    if (denominator === 0) return null

    return numerator / denominator
}

export function analyzeScaling(summaries) {
    if (!Array.isArray(summaries) || summaries.length < 2) {
        throw new RangeError('At least two experiment summaries are required.')
    }

    const ordered = [...summaries].sort(
        (a, b) => a.pointCount - b.pointCount
    )

    for (const summary of ordered) {
        if (
            !Number.isInteger(summary.pointCount) ||
            summary.pointCount < 2 ||
            !Number.isFinite(summary.metrics?.elapsedMs?.median) ||
            summary.metrics.elapsedMs.median <= 0
        ) {
            throw new TypeError('Invalid experiment summary.')
        }
    }

    const points = ordered.map(summary => ({
        x: summary.pointCount,
        y: summary.metrics.elapsedMs.median,
    }))

    const exponent = linearRegressionSlope(points)

    const normalized = ordered.map(summary => {
        const n = summary.pointCount
        const time = summary.metrics.elapsedMs.median

        return {
            pointCount: n,
            medianTimeMs: time,
            timePerNLogN: time / (n * Math.log2(n)),
            timePerNSquared: time / (n * n),
        }
    })

    return {
        empiricalExponent: exponent,
        normalized,
    }
}
