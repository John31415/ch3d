import { describe, expect, it } from 'vitest'
import { buildSeries, FIGURES } from './figures.js'

describe('buildSeries', () => {
    it('normalizes mean and sd and sorts by n', () => {
        const summary = n => ({ pointCount: n, metrics: { totalCreatedFaces: { mean: 4 * n, sd: n } } })
        const series = buildSeries(FIGURES[0], { ball: { summaries: [summary(20), summary(10)] } })

        expect(series).toEqual([{ name: 'ball', points: [{ n: 10, y: 4, sd: 1 }, { n: 20, y: 4, sd: 1 }] }])
    })
})
