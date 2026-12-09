import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { ringLayout, clampWalk } from './horizonRing.js'

const cycle = ['p4', 'p9', 'p19', 'p29', 'p25', 'p18', 'p8'].map((from, i, a) => ({
    from, to: a[(i + 1) % a.length],
}))

describe('ringLayout', () => {
    const pts = ringLayout(cycle, 80, 100, 100)

    it('keeps the cycle order and puts every vertex on the circle', () => {
        assert.deepEqual(pts.map((p) => p.from), cycle.map((e) => e.from))
        for (const p of pts) {
            assert.ok(Math.abs(Math.hypot(p.x - 100, p.y - 100) - 80) < 1e-9)
        }
    })

    it('starts at the top and turns counter-clockwise on screen', () => {
        assert.ok(Math.abs(pts[0].x - 100) < 1e-9)
        assert.ok(Math.abs(pts[0].y - 20) < 1e-9)
        assert.ok(pts[1].x < pts[0].x) // next one is to the left of the top
        // Counter-clockwise on screen <=> negative shoelace sum with y pointing down.
        let s = 0
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i]
            const b = pts[(i + 1) % pts.length]
            s += a.x * b.y - b.x * a.y
        }
        assert.ok(s < 0)
    })

    it('handles the empty cycle', () => {
        assert.equal(ringLayout([], 80).length, 0)
    })
})

describe('clampWalk', () => {
    it('stays inside the cycle', () => {
        assert.equal(clampWalk(9, 7), 6)
        assert.equal(clampWalk(-2, 7), 0)
        assert.equal(clampWalk(3, 0), 0)
    })
})