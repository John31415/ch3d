import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { orient3d } from '../../algorithms/geometry/orientation.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'
import {
    exactOrientSign, probe, failureRate, FIXED_FACE,
    MISS_ZERO, MISS_COPLANAR, MISS_OPPOSITE, compare,
} from './exactOrient.js'

const P = (x, y, z) => ({ x, y, z })

describe('exactOrientSign (validated comparator)', () => {
    it('gives the known signs', () => {
        const a = P(0, 0, 0)
        const b = P(1, 0, 0)
        const c = P(0, 1, 0)
        assert.equal(exactOrientSign(a, b, c, P(0, 0, 1)), 1)
        assert.equal(exactOrientSign(a, b, c, P(0, 0, -1)), -1)
        assert.equal(exactOrientSign(a, b, c, P(0.3, 0.4, 0)), 0)
        assert.equal(exactOrientSign(a, b, c, P(0.3, 0.4, 2 ** -40)), 1)
        assert.equal(exactOrientSign(a, c, b, P(0, 0, 1)), -1) // swapping b, c flips it
    })

    it('agrees with the floating-point predicate when points are far from the plane', () => {
        const rnd = createSeededRandom(5)
        const pt = () => P(rnd(), rnd(), rnd())
        let checked = 0
        for (let i = 0; i < 500; i++) {
            const [a, b, c, p] = [pt(), pt(), pt(), pt()]
            const v = orient3d(a, b, c, p)
            if (Math.abs(v) < 1e-6) continue
            checked++
            assert.equal(Math.sign(v), exactOrientSign(a, b, c, p))
        }
        assert.ok(checked > 400)
    })
})

describe('probe on the fixed face', () => {
    it('the base point is exactly coplanar and 2^-20 away the predicates agree', () => {
        const { a, b, c, p } = FIXED_FACE
        assert.equal(exactOrientSign(a, b, c, p), 0)
        const r = probe(20)
        assert.ok(r.exact !== 0)
        assert.ok(r.agree)
    })
})

describe('failureRate', () => {
    it('has no mismatches far from the plane and some very close to it', () => {
        for (const k of [20, 30, 40]) {
            assert.equal(failureRate(k, 3000, 11).mismatches, 0, `k=${k}`)
        }
        const near = failureRate(52, 5000, 11)
        assert.ok(near.mismatches > 0)
        assert.equal(near.mismatches, near.floatZero + near.opposite)
    })

    it('is deterministic for a given seed', () => {
        assert.deepEqual(failureRate(50, 500, 3), failureRate(50, 500, 3))
    })
})

describe('measured examples', () => {
    it('MISS_ZERO: exact +1, float 0', () => {
        const r = compare(MISS_ZERO)
        assert.equal(r.exact, 1)
        assert.equal(r.float, 0)
    })

    it('MISS_COPLANAR: exact 0, float not 0', () => {
        const r = compare(MISS_COPLANAR)
        assert.equal(r.exact, 0)
        assert.ok(r.float !== 0)
    })

    it('MISS_OPPOSITE: exact and float have opposite signs, both non-zero', () => {
        const r = compare(MISS_OPPOSITE)
        assert.equal(r.exact, -1)
        assert.equal(r.float, 1)
    })
})