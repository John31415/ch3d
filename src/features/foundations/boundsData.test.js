import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { boundsRow, boundsSeries } from './boundsData.js'

const SEEDS = [42, 7, 1, 2025]
const SIZES = [4, 5, 10, 20, 30, 60, 100]

describe('boundsRow: Theorem 11.1 on real runs', () => {
    it('reproduces the reference measurements', () => {
        const a = boundsRow(30, 42)
        assert.deepEqual([a.h, a.faces, a.edges], [16, 28, 42])
        const b = boundsRow(200, 7)
        assert.deepEqual([b.h, b.faces, b.edges], [37, 70, 105])
    })

    it('satisfies Euler, both bounds in h, and both bounds in n for every run', () => {
        for (const seed of SEEDS) {
            for (const r of boundsSeries(SIZES, seed)) {
                const tag = `n=${r.n} seed=${seed}`
                assert.equal(r.euler, 2, `Euler, ${tag}`)
                assert.ok(r.h >= 4 && r.h <= r.n, `h in [4, n], ${tag}`)
                assert.ok(r.faces <= r.facesBound, `F <= 2h-4, ${tag}`)
                assert.ok(r.edges <= r.edgesBound, `E <= 3h-6, ${tag}`)
                assert.ok(r.faces <= r.facesBoundN, `F <= 2n-4, ${tag}`)
                assert.ok(r.edges <= r.edgesBoundN, `E <= 3n-6, ${tag}`)
            }
        }
    })

    it('is simplicial and tight on random (general position) inputs', () => {
        for (const seed of SEEDS) {
            for (const r of boundsSeries(SIZES, seed)) {
                assert.ok(r.simplicial, `3F = 2E, n=${r.n} seed=${seed}`)
                assert.ok(r.tight, `equality, n=${r.n} seed=${seed}`)
            }
        }
    })

    it('with n = 4 every point is a vertex: h = n and the bounds in n are exact', () => {
        const r = boundsRow(4, 42)
        assert.deepEqual([r.h, r.faces, r.edges], [4, 4, 6])
        assert.equal(r.facesBoundN, r.faces)
        assert.equal(r.edgesBoundN, r.edges)
    })
})