import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import {
    determinant3, orientationMatrix, orientValue, planeNormal, projectPoint, sideOf,
} from './orientation3d.js'

const A = { x: 0, y: 0, z: 0 }
const B = { x: 6, y: 0, z: 0 }
const C = { x: 0, y: 6, z: 0 }

function lcg(seed) {
    let s = seed
    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296
        return s / 4294967296
    }
}

describe('orientValue / determinant3', () => {
    it('worked example: q = (2, 2, 3) gives +108', () => {
        const q = { x: 2, y: 2, z: 3 }
        assert.equal(orientValue(A, B, C, q), 108)
        assert.equal(determinant3(orientationMatrix(A, B, C, q)), 108)
        assert.equal(planeNormal(A, B, C).z, 36)
    })

    it('swapping b and c reverses the sign; the zero set is the plane', () => {
        const q = { x: 2, y: 2, z: 3 }
        assert.equal(orientValue(A, C, B, q), -108)
        assert.equal(orientValue(A, B, C, { x: 5, y: -3, z: 0 }), 0)
        assert.equal(sideOf(108), 'positive')
        assert.equal(sideOf(-1), 'negative')
        assert.equal(sideOf(0), 'zero')
    })

    it('|orient| / 6 is the volume of a unit corner tetrahedron (1/6)', () => {
        const v = orientValue(
            { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 },
        )
        assert.equal(v, 1)
    })

    it('random integer points: the determinant equals the real predicate exactly', () => {
        const rnd = lcg(5)
        const pt = () => ({
            x: Math.floor(rnd() * 21) - 10,
            y: Math.floor(rnd() * 21) - 10,
            z: Math.floor(rnd() * 21) - 10,
        })
        for (let i = 0; i < 500; i++) {
            const [a, b, c, q] = [pt(), pt(), pt(), pt()]
            assert.equal(determinant3(orientationMatrix(a, b, c, q)), orientValue(a, b, c, q))
            assert.equal(orientValue(a, c, b, q), 0 - orientValue(a, b, c, q))
        }
    })
})

describe('projectPoint', () => {
    const near = (x, y) => Math.abs(x - y) < 1e-9

    it('looking straight down shows the xy-plane with y up on screen', () => {
        const r = projectPoint({ x: 3, y: 4, z: 0 }, 0, Math.PI / 2)
        assert.ok(near(r.x, 0) && near(r.y, -1))
    })

    it('edge-on (elevation 0): height maps to screen y, the plane z = 0 is a line', () => {
        const up = projectPoint({ x: 4, y: 3, z: 5 }, 0, 0)
        assert.ok(near(up.x, 1) && near(up.y, -5))
        for (const p of [{ x: 0, y: 0, z: 0 }, { x: 8, y: 7, z: 0 }]) {
            assert.ok(near(projectPoint(p, 0.7, 0).y, 0))
        }
    })

    it('azimuth rotates about the vertical axis', () => {
        const r = projectPoint({ x: 3, y: 4, z: 0 }, Math.PI / 2, Math.PI / 2)
        assert.ok(near(r.x, -1))
    })
})