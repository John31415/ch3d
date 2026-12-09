import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { convexHull2D, locateInHull, fanWeights, formatFraction, cross2 } from './hull2d.js'

const P = [
    { id: 'p1', x: 1, y: 1 }, { id: 'p2', x: 8, y: 0 }, { id: 'p3', x: 10, y: 5 },
    { id: 'p4', x: 7, y: 10 }, { id: 'p5', x: 2, y: 8 }, { id: 'p6', x: 5, y: 4 },
    { id: 'p7', x: 4, y: 6 },
]

function lcg(seed) {
    let s = seed
    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296
        return s / 4294967296
    }
}

describe('convexHull2D', () => {
    it('returns the 5 outer points counter-clockwise', () => {
        assert.deepEqual(convexHull2D(P).map((p) => p.id), ['p1', 'p2', 'p3', 'p4', 'p5'])
    })

    it('drops collinear boundary points and duplicates', () => {
        const pts = [
            { id: 'a', x: 0, y: 0 }, { id: 'b', x: 2, y: 0 }, { id: 'c', x: 4, y: 0 },
            { id: 'd', x: 4, y: 4 }, { id: 'e', x: 4, y: 4 },
        ]
        assert.deepEqual(convexHull2D(pts).map((p) => p.id), ['a', 'c', 'd'])
    })

    it('returns fewer than 3 vertices for collinear input', () => {
        const pts = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 1, y: 1 }, { id: 'c', x: 3, y: 3 }]
        assert.equal(convexHull2D(pts).length, 2)
    })
})

describe('locateInHull and fanWeights', () => {
    const hull = convexHull2D(P)

    it('gives exact weights 25/57, 12/57, 20/57 for q = (5,5)', () => {
        const q = { x: 5, y: 5 }
        assert.equal(locateInHull(hull, q).status, 'inside')
        const w = fanWeights(hull, q)
        assert.deepEqual(w.triangle, [0, 2, 3])
        assert.deepEqual(w.numerators, [25, 12, 20])
        assert.equal(w.denominator, 57)
        assert.equal(formatFraction(12, 57), '4/19')
    })

    it('reports the separating edge for an outside point', () => {
        const r = locateInHull(hull, { x: 10, y: 10 })
        assert.equal(r.status, 'outside')
        assert.ok(r.violated.includes(2)) // p3 -> p4
        assert.equal(fanWeights(hull, { x: 10, y: 10 }), null)
    })

    it('random sets: counter-clockwise hull, all points covered, weights reconstruct q exactly', () => {
        const rnd = lcg(7)
        for (let trial = 0; trial < 200; trial++) {
            const pts = Array.from({ length: 8 }, (_, i) => ({
                id: `p${i}`, x: Math.floor(rnd() * 11), y: Math.floor(rnd() * 11),
            }))
            const h = convexHull2D(pts)
            if (h.length < 3) continue
            for (let i = 0; i < h.length; i++) {
                assert.ok(cross2(h[i], h[(i + 1) % h.length], h[(i + 2) % h.length]) > 0)
            }
            for (const p of pts) assert.notEqual(locateInHull(h, p).status, 'outside')
            const q = { x: Math.floor(rnd() * 11), y: Math.floor(rnd() * 11) }
            const w = fanWeights(h, q)
            if (locateInHull(h, q).status !== 'inside') {
                assert.equal(w, null)
                continue
            }
            const vs = w.triangle.map((k) => h[k])
            const D = w.denominator
            assert.equal(w.numerators.reduce((a, b) => a + b, 0), D)
            assert.equal(w.numerators.reduce((a, n, k) => a + n * vs[k].x, 0), q.x * D)
            assert.equal(w.numerators.reduce((a, n, k) => a + n * vs[k].y, 0), q.y * D)
        }
    })
})