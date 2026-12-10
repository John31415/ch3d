import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { DEGENERACY_CASES, tally } from './degeneracyData.js'

describe('degeneracy table (panel C of Fig. 8.1)', () => {
    for (const c of DEGENERACY_CASES) {
        it(`${c.id}: the table reproduces 300 runs of the real algorithm`, () => {
            assert.deepEqual(tally(c.points), c.observed)
        })
    }

    it('only boundary points make the output depend on the insertion order', () => {
        const varying = DEGENERACY_CASES.filter((c) => c.observed.length > 1).map((c) => c.id)
        assert.deepEqual(varying, ['on-face', 'on-edge'])
    })
})