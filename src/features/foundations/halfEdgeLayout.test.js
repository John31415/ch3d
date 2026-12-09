import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { buildMesh } from './halfEdgeMesh.js'
import { faceLayout, fanLayout, inset } from './halfEdgeLayout.js'

const mesh = buildMesh()
// Counter-clockwise on screen (y down) <=> negative shoelace sum.
const shoelace = (ps) =>
    ps.reduce((s, p, i) => {
        const n = ps[(i + 1) % ps.length]
        return s + p.x * n.y - n.x * p.y
    }, 0)
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

describe('inset', () => {
    it('moves the arrow towards the given point and shortens it', () => {
        const l = inset({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 5 }, 2, 1)
        assert.equal(l.y1, 2)
        assert.equal(l.y2, 2)
        assert.equal(l.x1, 1)
        assert.equal(l.x2, 9)
    })
})

describe('faceLayout', () => {
    for (const id of ['f36', 'f87', 'f53']) {
        const L = faceLayout(mesh, id, 0, 0, 70)

        it(`${id}: triangle and neighbours are counter-clockwise, ids follow the mesh`, () => {
            const f = mesh.faces.get(id)
            assert.ok(shoelace(L.vertices) < 0)
            assert.deepEqual(L.vertices.map((v) => v.id), [f.edge.origin.id, f.edge.next.origin.id, f.edge.prev.origin.id])
            assert.deepEqual(L.edges.map((e) => e.edgeId), [f.edge.id, f.edge.next.id, f.edge.prev.id])
            for (const [i, nb] of L.neighbors.entries()) {
                assert.ok(shoelace(nb.points) < 0)
                assert.equal(nb.twinId, L.edges[i].twinId)
                assert.equal(nb.faceId, mesh.byId.get(L.edges[i].twinId).face.id)
                assert.ok(nb.faceId !== id)
            }
        })

        it(`${id}: each neighbour apex lies across its edge and its twin arrow is outside`, () => {
            for (const [i, nb] of L.neighbors.entries()) {
                const a = L.vertices[i]
                const b = L.vertices[(i + 1) % 3]
                const side = (p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
                assert.ok(side(nb.points[2]) * side(L.vertices[(i + 2) % 3]) < 0)
                const mid = { x: (nb.arrow.x1 + nb.arrow.x2) / 2, y: (nb.arrow.y1 + nb.arrow.y2) / 2 }
                const own = { x: (L.edges[i].arrow.x1 + L.edges[i].arrow.x2) / 2, y: (L.edges[i].arrow.y1 + L.edges[i].arrow.y2) / 2 }
                assert.ok(dist(mid, own) > 10) // the two half-edges of an edge do not overlap
            }
        })
    }
})

describe('fanLayout', () => {
    for (const [id, deg] of [['p3', 3], ['p16', 3], ['p4', 4], ['p7', 9], ['p18', 9]]) {
        const L = fanLayout(mesh, id, 0, 0, 100)

        it(`${id}: degree ${deg}, spokes in rotation order, wedges counter-clockwise`, () => {
            assert.equal(L.degree, deg)
            assert.equal(L.spokes.length, deg)
            assert.equal(L.wedges.length, deg)
            for (const w of L.wedges) assert.ok(shoelace(w.points) < 0)
            for (let k = 0; k < deg; k++) {
                // e_k.twin.next = e_{k+1}, and wedge k is the face shared by e_{k+1} and twin(e_k)
                assert.equal(L.spokes[k].rotatesToId, L.spokes[(k + 1) % deg].edgeId)
                assert.equal(L.wedges[k].faceId, L.spokes[(k + 1) % deg].faceId)
                assert.equal(L.wedges[k].faceId, mesh.byId.get(L.spokes[k].twinId).face.id)
            }
        })

        it(`${id}: neighbours and labels are separated enough to read`, () => {
            for (let k = 0; k < deg; k++) {
                assert.ok(dist(L.spokes[k].to, L.spokes[(k + 1) % deg].to) > 60)
                assert.ok(dist(L.wedges[k].label, L.wedges[(k + 1) % deg].label) > 35)
            }
            assert.equal(new Set(L.wedges.map((w) => w.faceId)).size, deg)
        })
    }

    it('p4 is a horizon vertex of Fig. 5.1: its star is f53, f82, f83, f79', () => {
        const L = fanLayout(mesh, 'p4')
        assert.deepEqual(L.spokes.map((s) => s.edgeId), ['f53:1', 'f82:1', 'f83:0', 'f79:0'])
    })
})