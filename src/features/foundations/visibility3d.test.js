import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import {
    buildHull, faceVisibility, horizonEdges, orbitView, qFromSpherical, signedArea, viewFromQ,
} from './visibility3d.js'

const hull = buildHull()
const at = (d, t) => ({
    x: hull.center.x + t * d[0], y: hull.center.y + t * d[1], z: hull.center.z + t * d[2],
})
const count = (q) => faceVisibility(hull, q).filter((f) => f.visible).length

// Measured on the real hull (n = 30, seed 42): [direction, [t = 1.3, 2, 3]] -> visible faces.
const TABLE = [
    [[1, 0, 0], [6, 7, 8]], [[-1, 0, 0], [4, 6, 11]], [[0, 1, 0], [4, 7, 8]],
    [[0, -1, 0], [3, 9, 13]], [[0, 0, 1], [6, 6, 6]], [[0, 0, -1], [5, 6, 10]],
    [[1, 1, 1], [5, 8, 10]], [[-1, 1, -1], [11, 11, 12]],
]

describe('the real hull', () => {
    it('has 16 vertices and 28 triangular faces', () => {
        assert.equal(hull.positions.size, 16)
        assert.equal(hull.faces.length, 28)
        assert.ok(hull.faces.every((f) => f.ids.length === 3))
    })

    it('reproduces the measured number of visible faces for 24 points', () => {
        for (const [d, counts] of TABLE) {
            ;[1.3, 2, 3].forEach((t, i) => {
                assert.equal(count(at(d, t)), counts[i], `dir ${d} t ${t}`)
            })
        }
    })

    it('a point inside sees nothing and has no horizon', () => {
        const vis = faceVisibility(hull, hull.center)
        assert.equal(vis.filter((f) => f.visible).length, 0)
        assert.equal(horizonEdges(hull, vis).length, 0)
    })
})

describe('horizonEdges', () => {
    it('is a single closed cycle: every vertex has exactly one in and one out edge', () => {
        for (const [d] of TABLE) {
            for (const t of [1.3, 2, 3]) {
                const edges = horizonEdges(hull, faceVisibility(hull, at(d, t)))
                assert.ok(edges.length >= 3)
                const out = new Map()
                const inn = new Map()
                for (const e of edges) {
                    out.set(e.from, (out.get(e.from) ?? 0) + 1)
                    inn.set(e.to, (inn.get(e.to) ?? 0) + 1)
                }
                assert.equal(out.size, edges.length)
                assert.equal(inn.size, edges.length)
                assert.ok([...out.keys()].every((v) => inn.has(v)))
            }
        }
    })
})

describe('orbitView', () => {
    it('sorts faces far to near and keeps the visibility flags', () => {
        const vis = faceVisibility(hull, at([1, 0, 0], 2))
        const view = orbitView(hull, vis, 20, 25)
        assert.equal(view.faces.length, 28)
        assert.equal(view.faces.filter((f) => f.visible).length, 7)
        for (let i = 1; i < view.faces.length; i++) {
            assert.ok(view.faces[i - 1].depth <= view.faces[i].depth)
        }
    })
})

describe('viewFromQ', () => {
    it('shows exactly the visible faces, counter-clockwise seen from q', () => {
        const q = at([1, 0, 0], 2)
        const vis = faceVisibility(hull, q)
        const v = viewFromQ(hull, vis, q)
        assert.equal(v.faces.length, 7)
        assert.equal(v.clipped, 0)
        for (const f of v.faces) {
            assert.ok(f.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))
            assert.ok(signedArea(f.points) < 0, `face ${f.id} is not counter-clockwise from q`)
        }
    })

    it('stays finite when q is close to the surface (near-plane clipping)', () => {
        const q = at([0, -1, 0], 1.3)
        const v = viewFromQ(hull, faceVisibility(hull, q), q)
        assert.ok(v.clipped >= 0)
        for (const f of v.faces) {
            assert.ok(f.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))
        }
    })

    it('outline edges come from the horizon', () => {
        const q = at([1, 0, 0], 2)
        const vis = faceVisibility(hull, q)
        const h = horizonEdges(hull, vis)
        assert.equal(viewFromQ(hull, vis, q, h).outline.length, h.length)
    })
})

describe('qFromSpherical', () => {
    it('matches the axis directions', () => {
        assert.deepEqual(qFromSpherical(hull.center, 0, 0, 2), at([1, 0, 0], 2))
        const up = qFromSpherical(hull.center, 0, 90, 2)
        assert.ok(Math.abs(up.z - (hull.center.z + 2)) < 1e-12)
    })
})