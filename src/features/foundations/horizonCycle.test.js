import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import {
    buildHull, qFromSpherical, faceVisibility, horizonEdges, horizonCycle,
} from './visibility3d.js'
import { orient3d } from '../../algorithms/geometry/orientation.js'

const hull = buildHull()

describe('horizonCycle', () => {
    it('reproduces the reference case of Fig. 4.1 (n=30, seed 42, az=0, el=0, d=2)', () => {
        const q = qFromSpherical(hull.center, 0, 0, 2)
        const cycle = horizonCycle(hull, faceVisibility(hull, q))
        assert.ok(cycle !== null)
        assert.equal(cycle.length, 7)
        assert.deepEqual(
            cycle.map((e) => e.from),
            ['p4', 'p9', 'p19', 'p29', 'p25', 'p18', 'p8'],
        )
    })

    it('returns [] when q is inside the hull', () => {
        const vis = faceVisibility(hull, hull.center)
        assert.deepEqual(horizonCycle(hull, vis), [])
    })

    it('is one simple closed cycle, consistent with horizonEdges, for every q of a sweep', () => {
        let outside = 0
        for (const dist of [1.2, 2, 3]) {
            for (let az = 0; az < 360; az += 15) {
                for (let el = -75; el <= 75; el += 15) {
                    const q = qFromSpherical(hull.center, az, el, dist)
                    const vis = faceVisibility(hull, q)
                    const cycle = horizonCycle(hull, vis)
                    assert.ok(cycle !== null, `no simple cycle at az=${az} el=${el} d=${dist}`)
                    if (cycle.length === 0) continue
                    outside++

                    const n = cycle.length
                    assert.ok(n >= 3)
                    assert.equal(new Set(cycle.map((e) => e.from)).size, n)
                    for (let i = 0; i < n; i++) {
                        assert.ok(cycle[i].to === cycle[(i + 1) % n].from)
                    }

                    const key = (e) => `${e.from}>${e.to}`
                    assert.deepEqual(
                        cycle.map(key).sort(),
                        horizonEdges(hull, vis).map(key).sort(),
                    )

                    const visible = new Set(vis.filter((f) => f.visible).map((f) => f.id))
                    for (const e of cycle) {
                        assert.ok(visible.has(e.visibleFaceId))
                        assert.ok(!visible.has(e.hiddenFaceId))
                        // New face (a, b, q): the center must be on its negative side
                        // (outward orientation).
                        const a = hull.positions.get(e.from)
                        const b = hull.positions.get(e.to)
                        assert.ok(orient3d(a, b, q, hull.center) < 0)
                    }
                }
            }
        }
        assert.ok(outside > 100)
    })
})