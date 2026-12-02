
import { describe, it, expect } from 'vitest'
import { runHullBatch } from './batchExperiment.js'

describe('runHullBatch', () => {
    it('runs the requested number of experiments', () => {
        const result = runHullBatch({
            pointCounts: [20, 40],
            repetitions: 3,
            baseSeed: 42,
        })

        expect(result.results).toHaveLength(6)
        expect(result.summaries).toHaveLength(2)

        expect(result.results.filter(run => run.pointCount === 20))
            .toHaveLength(3)

        expect(result.results.filter(run => run.pointCount === 40))
            .toHaveLength(3)
    })

    it('uses distinct reproducible seeds', () => {
        const config = {
            pointCounts: [20, 30],
            repetitions: 2,
            baseSeed: 42,
        }

        const first = runHullBatch(config)
        const second = runHullBatch(config)

        expect(first.results.map(run => run.seed))
            .toEqual(second.results.map(run => run.seed))

        expect(new Set(first.results.map(run => run.seed)).size)
            .toBe(4)

        expect(first.results.map(run => run.hullFaces))
            .toEqual(second.results.map(run => run.hullFaces))
    })

    it('calculates valid statistical summaries', () => {
        const result = runHullBatch({
            pointCounts: [20],
            repetitions: 3,
            baseSeed: 42,
        })

        const elapsed = result.summaries[0].metrics.elapsedMs

        expect(elapsed.mean).toBeGreaterThan(0)
        expect(elapsed.median).toBeGreaterThan(0)
        expect(elapsed.min).toBeGreaterThan(0)
        expect(elapsed.max).toBeGreaterThanOrEqual(elapsed.min)
    })

    it('rejects invalid configurations', () => {
        expect(() => runHullBatch({
            pointCounts: [],
        })).toThrow()

        expect(() => runHullBatch({
            pointCounts: [3, 20],
        })).toThrow()

        expect(() => runHullBatch({
            pointCounts: [20, 20],
        })).toThrow()

        expect(() => runHullBatch({
            pointCounts: [20],
            repetitions: 0,
        })).toThrow()

        expect(() => runHullBatch({
            pointCounts: [20],
            baseSeed: -1,
        })).toThrow()
    })
})
