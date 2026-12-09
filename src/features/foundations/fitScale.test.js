import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { buildHull, hullRadius, fitScale, orbitView, qFromSpherical } from './visibility3d.js'

const hull = buildHull()
const R = hullRadius(hull)

describe('fitScale', () => {
    it('keeps the old scale at distance 3 and grows closer in', () => {
        assert.ok(Math.abs(R - 1.541) < 0.001)
        assert.ok(Math.abs(fitScale(3) - 50) < 1e-9)
        assert.ok(Math.abs(fitScale(Math.max(R, 2)) - 75) < 1e-9)
        assert.ok(Math.abs(fitScale(R) - 97.3) < 0.1)
    })

    it('hull and q stay inside the viewBox for every orientation and distance', () => {
        for (const dist of [1, 1.5, 2, 2.5, 3]) {
            const scale = fitScale(Math.max(R, dist))
            for (let az = 0; az < 360; az += 30) {
                for (let el = -80; el <= 80; el += 20) {
                    const { point } = orbitView(hull, [], az, el)
                    const pts = [...hull.positions.values(), qFromSpherical(hull.center, 0, 0, dist)]
                    for (const p of pts) {
                        const s = point(p)
                        assert.ok(Math.abs(s.x) * scale <= 150 + 1e-6, `x at az=${az} el=${el} d=${dist}`)
                        assert.ok(Math.abs(s.y) * scale <= 150 + 1e-6, `y at az=${az} el=${el} d=${dist}`)
                    }
                }
            }
        }
    })
})