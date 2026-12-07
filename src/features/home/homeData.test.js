import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { HERO_SIZE, TABLE_SIZES, measureRow, measureTable } from './homeData.js'

describe('homeData', () => {
    it('reproduces the hero hull of the Laboratory default (n=30, seed 42)', () => {
        const row = measureRow(HERO_SIZE)
        assert.equal(row.h, 16)
        assert.equal(row.faces, 28)
        assert.equal(row.edges, 42)
    })

    it('meets the Theorem 11.1 bounds with equality (simplicial hulls)', () => {
        for (const row of measureTable()) {
            assert.equal(row.faces, row.facesBound)
            assert.equal(row.edges, row.edgesBound)
        }
    })

    it('stays below the Lemma 11.3 expectation for the fixed seed', () => {
        // Deterministic check for one seed; the lemma bounds an expectation.
        for (const row of measureTable()) {
            assert.ok(row.created <= row.createdBound)
            assert.ok(row.created >= 4)
        }
    })

    it('is deterministic for a given seed', () => {
        assert.deepEqual(measureRow(30, 7), measureRow(30, 7))
    })

    it('returns one row per requested size', () => {
        assert.equal(measureTable().length, TABLE_SIZES.length)
    })
})
