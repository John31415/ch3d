
import { describe, expect, it } from 'vitest'
import { analyzeScaling } from './analyzeScaling.js'

function createSummary(pointCount, medianTime) {
    return {
        pointCount,
        metrics: {
            elapsedMs: { median: medianTime },
        },
    }
}

describe('analyzeScaling', () => {
    it('estimates the exponent of a quadratic function', () => {
        const summaries = [
            createSummary(100, 10000),
            createSummary(200, 40000),
            createSummary(400, 160000),
        ]

        const result = analyzeScaling(summaries)

        expect(result.empiricalExponent).toBeCloseTo(2, 10)
    })

    it('orders results by point count', () => {
        const result = analyzeScaling([
            createSummary(400, 160000),
            createSummary(100, 10000),
            createSummary(200, 40000),
        ])

        expect(result.normalized.map(item => item.pointCount))
            .toEqual([100, 200, 400])
    })

    it('calculates normalized measurements', () => {
        const result = analyzeScaling([
            createSummary(100, 1000),
            createSummary(200, 2000),
        ])

        expect(result.normalized[0].timePerNLogN)
            .toBeCloseTo(1000 / (100 * Math.log2(100)))

        expect(result.normalized[0].timePerNSquared)
            .toBeCloseTo(1000 / 10000)
    })

    it('rejects invalid input', () => {
        expect(() => analyzeScaling([])).toThrow()
        expect(() => analyzeScaling([
            createSummary(100, 0),
            createSummary(200, 100),
        ])).toThrow()
    })
})
