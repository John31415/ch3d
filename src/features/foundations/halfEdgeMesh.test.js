import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { buildMesh, destination, rotate, outgoing, faceCycle } from './halfEdgeMesh.js'
import { cross, dot, subtract } from '../../algorithms/geometry/vector3.js'

const mesh = buildMesh()
const E = mesh.halfEdges

describe('half-edge mesh of the reference hull', () => {
    it('has 16 vertices, 42 edges, 28 faces and satisfies Euler', () => {
        assert.equal(mesh.vertices.size, 16)
        assert.equal(E.length, 84)
        assert.equal(E.length / 2, 42)
        assert.equal(mesh.faces.size, 28)
        assert.equal(mesh.vertices.size - E.length / 2 + mesh.faces.size, 2)
    })

    it('every half-edge has a consistent twin, next and prev', () => {
        for (const e of E) {
            assert.ok(e.twin !== null)
            assert.ok(e.twin.twin === e)
            assert.ok(e.twin !== e)
            assert.ok(e.next.next.next === e)
            assert.ok(e.next.prev === e)
            assert.ok(e.next.face === e.face)
            assert.ok(destination(e) === e.twin.origin)
            assert.ok(e.twin.face !== e.face)
        }
    })

    it('face cycles close after three steps', () => {
        for (const face of mesh.faces.values()) {
            const c = faceCycle(face)
            assert.equal(new Set(c.map((e) => e.id)).size, 3)
            assert.ok(c.every((e) => e.face === face))
        }
    })

    it('reproduces the pointers of f36 seen in the reference run', () => {
        const f = faceCycle(mesh.faces.get('f36'))
        assert.deepEqual(f.map((e) => e.origin.id), ['p3', 'p6', 'p12'])
        assert.deepEqual(f.map((e) => e.twin.id), ['f87:0', 'f37:2', 'f80:0'])
        assert.deepEqual(f.map((e) => e.twin.face.id), ['f87', 'f37', 'f80'])
    })

    it('stars close, start at their vertex, and degrees sum to 2E', () => {
        let sum = 0
        for (const v of mesh.vertices.values()) {
            const star = outgoing(v)
            assert.ok(star.length >= 3)
            assert.ok(star.every((e) => e.origin === v))
            assert.equal(new Set(star.map((e) => e.id)).size, star.length)
            sum += star.length
        }
        assert.equal(sum, E.length)
    })

    it('has the extreme degrees of the reference hull and the star of p4', () => {
        const deg = (id) => outgoing(mesh.vertices.get(id)).length
        assert.equal(deg('p3'), 3)
        assert.equal(deg('p16'), 3)
        assert.equal(deg('p7'), 9)
        assert.equal(deg('p18'), 9)
        assert.deepEqual(
            outgoing(mesh.vertices.get('p4')).map((e) => e.id),
            ['f53:1', 'f82:1', 'f83:0', 'f79:0'],
        )
    })

    it('rotate = twin.next turns clockwise seen from outside, at every vertex', () => {
        const normal = (face) => {
            const [a, b, c] = faceCycle(face).map((e) => e.origin.position)
            return cross(subtract(b, a), subtract(c, a))
        }
        for (const v of mesh.vertices.values()) {
            // Outward direction at v: sum of the normals of the incident faces.
            const n = { x: 0, y: 0, z: 0 }
            for (const e of outgoing(v)) {
                const m = normal(e.face)
                n.x += m.x
                n.y += m.y
                n.z += m.z
            }
            for (const e of outgoing(v)) {
                const u = subtract(destination(e).position, v.position)
                const w = subtract(destination(rotate(e)).position, v.position)
                // Clockwise from outside <=> (u x w) points inwards.
                assert.ok(dot(cross(u, w), n) < 0, `not clockwise at ${v.id}`)
            }
        }
    })
})