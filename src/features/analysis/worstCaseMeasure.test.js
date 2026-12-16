import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { measureWorstCase } from './worstCaseMeasure.js'

describe('measureWorstCase', () => {
    it('never falls below the predicted bound and reports ratios', () => {
        const rows = measureWorstCase([[4, 6], [8, 12]])
        assert.equal(rows.length, 2)
        assert.equal(rows[0].predicted, 40)
        assert.equal(rows[1].predicted, 440)
        rows.forEach((r) => assert.ok(r.checks >= r.predicted))
        assert.equal(rows[0].ratio, null)
        assert.ok(rows[1].ratio > 1)
    })
})