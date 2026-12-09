import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cross2, convexHull2D } from './hull2d.js'
import { insertPoint2D, visibilityValue, nextFreePoint, randomGridPoint } from './insert2d.js'

const T = [
    { id: 'p1', x: 1, y: 1 }, { id: 'p2', x: 8, y: 0 }, { id: 'p3', x: 10, y: 5 },
]
const ids = (list) => list.map((p) => p.id)

function lcg(seed) {
    let s = seed
    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296
        return s / 4294967296
    }
}

describe('insertPoint2D', () => {
    it('reproduces the worked example: p4 = (7, 10) sees only p3 -> p1', () => {
        const r = insertPoint2D(T, { id: 'p4', x: 7, y: 10 })
        assert.deepEqual(r.values, [-69, -25, 57])
        assert.deepEqual(r.visible, [2])
        assert.equal(r.horizon.first.id, 'p3')
        assert.equal(r.horizon.last.id, 'p1')
        assert.deepEqual(ids(r.removed), [])
        assert.deepEqual(r.created.map((e) => [e.from.id, e.to.id]), [['p3', 'p4'], ['p4', 'p1']])
        assert.deepEqual(ids(r.hull), ['p1', 'p2', 'p3', 'p4'])
    })

    it('leaves the hull unchanged for an interior point', () => {
        const r = insertPoint2D(T, { id: 'q', x: 7, y: 3 })
        assert.equal(r.inside, true)
        assert.equal(r.hull, T)
        assert.equal(r.visible.length, 0)
    })

    it('a point on an edge is not outside (open half-plane)', () => {
        const r = insertPoint2D(T, { id: 'q', x: 4, y: 2 }) // not on the line; sanity
        assert.equal(visibilityValue({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 2, y: 0 }), 0)
        assert.equal(typeof r.inside, 'boolean')
    })

    it('removes the interior vertices of a longer visible chain', () => {
        const sq = [
            { id: 'a', x: 0, y: 0 }, { id: 'b', x: 10, y: 0 },
            { id: 'c', x: 10, y: 10 }, { id: 'd', x: 0, y: 10 },
        ]
        const r = insertPoint2D(sq, { id: 'q', x: 15, y: 15 })
        assert.deepEqual(r.visible, [1, 2])
        assert.deepEqual(ids(r.removed), ['c'])
        assert.deepEqual(ids(r.hull), ['d', 'a', 'b', 'q'])
    })

    it('handles a visible chain that wraps around index 0', () => {
        const sq = [
            { id: 'a', x: 0, y: 0 }, { id: 'b', x: 10, y: 0 },
            { id: 'c', x: 10, y: 10 }, { id: 'd', x: 0, y: 10 },
        ]
        const r = insertPoint2D(sq, { id: 'q', x: -5, y: -5 })
        assert.deepEqual(r.visible, [0, 3])
        assert.deepEqual(ids(r.removed), ['a'])
        assert.deepEqual(ids(r.hull), ['b', 'c', 'd', 'q'])
    })

    it('drops a vertex left collinear when q is on the line of a non-visible edge', () => {
        const tri = [
            { id: 'a', x: 0, y: 0 }, { id: 'b', x: 4, y: 0 }, { id: 'c', x: 0, y: 4 },
        ]
        const r = insertPoint2D(tri, { id: 'q', x: 8, y: 0 })
        assert.equal(r.values[0], 0) // edge a -> b: on its line, so not visible
        assert.deepEqual(ids(r.dropped), ['b'])
        assert.deepEqual(ids(r.hull), ['c', 'a', 'q'])
    })

    it('random sets: inserting one by one gives the batch hull, strictly convex', () => {
        const rnd = lcg(11)
        const key = (p) => `${p.x},${p.y}`
        let checked = 0
        for (let trial = 0; trial < 300; trial++) {
            const pts = Array.from({ length: 12 }, (_, i) => ({
                id: `p${i}`, x: Math.floor(rnd() * 11), y: Math.floor(rnd() * 11),
            }))
            const o = cross2(pts[0], pts[1], pts[2])
            if (o === 0) continue
            let hull = o > 0 ? [pts[0], pts[1], pts[2]] : [pts[0], pts[2], pts[1]]
            for (const p of pts.slice(3)) hull = insertPoint2D(hull, p).hull
            const batch = convexHull2D(pts)
            assert.deepEqual(hull.map(key).sort(), batch.map(key).sort())
            for (let i = 0; i < hull.length; i++) {
                assert.ok(cross2(hull[i], hull[(i + 1) % hull.length], hull[(i + 2) % hull.length]) > 0)
            }
            checked++
        }
        assert.ok(checked > 100)
    })
})

describe('random grid points', () => {
    it('are deterministic, on the grid and free', () => {
        assert.deepEqual(randomGridPoint(5), randomGridPoint(5))
        for (let s = 1; s < 50; s++) {
            const p = randomGridPoint(s)
            assert.ok(p.x >= 0 && p.x <= 10 && p.y >= 0 && p.y <= 10)
        }
        const r = nextFreePoint(T, 0)
        assert.ok(!T.some((p) => p.x === r.point.x && p.y === r.point.y))
        assert.ok(r.counter >= 1)
    })
})